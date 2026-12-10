/**
 * Salin data HP ke cloud dan sebaliknya, di belakang layar.
 * Data di HP adalah yang utama; kalau gagal, dicoba lagi nanti.
 */
const TABLES = ['products', 'sales', 'stock_moves']
const BATCH = 500
const PAGE = 1000
const OVERLAP_MS = 60_000

/** Data cloud menimpa data HP, kecuali HP punya perubahan yang lebih baru dan belum terkirim. */
export const shouldApplyRemote = (local, remote) =>
  !local || local.synced === 1 || Date.parse(remote.updated_at) > Date.parse(local.updated_at)

function fromRemote(row) {
  const { owner_id, server_at, ...local } = row
  // samakan format waktu dengan buatan HP (…Z)
  for (const k of ['created_at', 'updated_at']) if (local[k]) local[k] = new Date(local[k]).toISOString()
  return { ...local, synced: 1 }
}

async function push(db, client, table, userId) {
  const dirty = await db.table(table).where('synced').equals(0).toArray()
  for (let i = 0; i < dirty.length; i += BATCH) {
    const batch = dirty.slice(i, i + BATCH)
    const { error } = await client.from(table).upsert(batch.map(({ synced, ...row }) => ({ ...row, owner_id: userId })))
    if (error) throw error
    await db.transaction('rw', db.table(table), async () => {
      for (const sent of batch) {
        const now = await db.table(table).get(sent.id)
        // kalau diubah lagi selagi dikirim, biarkan tetap "belum terkirim"
        if (now && now.updated_at === sent.updated_at) await db.table(table).update(sent.id, { synced: 1 })
      }
    })
  }
}

async function pullTable(db, client, table) {
  const key = `cursor:${table}`
  let cursor = (await db.meta.get(key))?.value
  // server_at = waktu data sampai di server, jadi transaksi offline yang telat dikirim tidak terlewat
  const from = new Date(cursor ? Date.parse(cursor) - OVERLAP_MS : 0).toISOString()
  for (let start = 0; ; start += PAGE) {
    const { data, error } = await client
      .from(table)
      .select('*')
      .gt('server_at', from)
      .order('server_at')
      .order('id')
      .range(start, start + PAGE - 1)
    if (error) throw error
    await db.transaction('rw', db.table(table), db.meta, async () => {
      for (const remote of data) {
        const local = await db.table(table).get(remote.id)
        if (shouldApplyRemote(local, remote)) await db.table(table).put(fromRemote(remote))
        if (!cursor || Date.parse(remote.server_at) > Date.parse(cursor)) cursor = remote.server_at
      }
      if (cursor) await db.meta.put({ key, value: cursor })
    })
    if (data.length < PAGE) return
  }
}

export async function pull(db, client) {
  for (const table of TABLES) await pullTable(db, client, table)
}

export async function syncOnce(db, client) {
  try {
    const { data, error } = await client.auth.getSession()
    // gagal karena sinyal: coba lagi nanti
    if (error) return { ok: false }
    const userId = data.session?.user.id
    // jangan pernah mengirim data warung A memakai akun B
    if (!userId || db.name !== `warung-${userId}`) return { ok: false, reason: 'session' }
    for (const table of TABLES) await push(db, client, table, userId)
    await pull(db, client)
    return { ok: true }
  } catch (error) {
    console.warn('Belum bisa mengirim data, dicoba lagi nanti', error)
    return { ok: false }
  }
}

/** Jalankan sinkron saat mulai, saat online lagi, setelah ada perubahan, dan tiap 30 detik. */
export function startSync(db, client, onWrite, onResult) {
  let running = false
  let again = false
  let stopped = false
  let timer = null

  async function run() {
    if (stopped || !navigator.onLine) return
    if (running) {
      again = true
      return
    }
    running = true
    const result = await syncOnce(db, client)
    if (!stopped) onResult?.(result)
    running = false
    if (again) {
      again = false
      run()
    }
  }

  const off = onWrite(() => {
    clearTimeout(timer)
    timer = setTimeout(run, 2000)
  })
  const interval = setInterval(run, 30_000)
  window.addEventListener('online', run)
  run()

  return () => {
    stopped = true
    off()
    clearTimeout(timer)
    clearInterval(interval)
    window.removeEventListener('online', run)
  }
}
