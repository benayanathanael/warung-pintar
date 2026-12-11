import 'fake-indexeddb/auto'
import { test, expect, beforeEach } from 'vitest'
import { openShop, db, saveProduct, addSale } from '../src/lib/db.js'
import { shouldApplyRemote, syncOnce, pull } from '../src/lib/sync.js'

let n = 0
beforeEach(() => openShop(`warung-u${++n}`))

/** Pengganti Supabase seadanya: menyimpan yang dikirim, mengembalikan yang disiapkan. */
function fakeClient({ userId = `u${n}`, remote = {}, upsertError = null, duringUpsert } = {}) {
  const sent = []
  return {
    sent,
    auth: { getSession: async () => ({ data: { session: userId ? { user: { id: userId } } : null } }) },
    from(table) {
      const query = {
        async upsert(rows) {
          await duringUpsert?.(table, rows)
          if (!upsertError) sent.push(...rows.map((r) => ({ table, ...r })))
          return { error: upsertError }
        },
        select: () => query,
        gt: () => query,
        order: () => query,
        range: async () => ({ data: remote[table] ?? [], error: null }),
      }
      return query
    },
  }
}

const dirty = () => db.products.where('synced').equals(0).count()

test('aturan merge', () => {
  const lama = '2026-12-10T00:00:00.000Z'
  const baru = '2026-12-11T00:00:00+00:00'
  expect(shouldApplyRemote(undefined, { updated_at: lama })).toBe(true)
  expect(shouldApplyRemote({ synced: 1, updated_at: baru }, { updated_at: lama })).toBe(true)
  expect(shouldApplyRemote({ synced: 0, updated_at: lama }, { updated_at: baru })).toBe(true)
  expect(shouldApplyRemote({ synced: 0, updated_at: baru }, { updated_at: lama })).toBe(false)
})

test('push berhasil: terkirim dengan pemilik, ditandai synced', async () => {
  await saveProduct({ name: 'Roti', price: 5000 })
  const client = fakeClient()
  expect(await syncOnce(db, client)).toEqual({ ok: true })
  expect(client.sent).toMatchObject([{ table: 'products', name: 'Roti', owner_id: `u${n}` }])
  expect(client.sent[0]).not.toHaveProperty('synced')
  expect(await dirty()).toBe(0)
})

test('push gagal: tetap synced=0', async () => {
  await saveProduct({ name: 'Roti', price: 5000 })
  expect(await syncOnce(db, fakeClient({ upsertError: { message: 'offline' } }))).toEqual({ ok: false })
  expect(await dirty()).toBe(1)
})

test.each([null, 'orang-lain'])('sesi %s tidak cocok: tidak ada yang dikirim', async (userId) => {
  await addSale([{ product_id: 'p', name: 'Roti', price: 5000, qty: 1 }], 'tunai')
  const client = fakeClient({ userId })
  expect(await syncOnce(db, client)).toEqual({ ok: false, reason: 'session' })
  expect(client.sent).toEqual([])
})

test('diubah saat dikirim: tetap synced=0', async () => {
  const id = await saveProduct({ name: 'Roti', price: 5000 })
  await syncOnce(
    db,
    fakeClient({
      duringUpsert: () => db.products.update(id, { price: 6000, updated_at: '2099-01-01T00:00:00.000Z' }),
    }),
  )
  expect(await dirty()).toBe(1)
})

test('pull tidak menimpa produk lokal kotor yang lebih baru, tapi memasukkan yang lain', async () => {
  const id = await saveProduct({ name: 'Lokal', price: 5000 })
  const old = { price: 1, updated_at: '2020-01-01T00:00:00+00:00', server_at: '2026-12-11T00:00:00+00:00', owner_id: 'x' }
  const remote = { products: [{ id, name: 'Lama', ...old }, { id: 'baru', name: 'Dari HP lain', ...old }] }
  await pull(db, fakeClient({ remote }))
  expect((await db.products.get(id)).name).toBe('Lokal')
  expect(await db.products.get('baru')).toEqual({
    id: 'baru',
    name: 'Dari HP lain',
    price: 1,
    updated_at: '2020-01-01T00:00:00.000Z',
    synced: 1,
  })
})

test('sinyal putus saat cek sesi bukan berarti harus masuk lagi', async () => {
  const client = { auth: { getSession: async () => ({ data: { session: null }, error: { message: 'fetch failed' } }) } }
  expect(await syncOnce(db, client)).toEqual({ ok: false })
})
