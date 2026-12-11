/** Data contoh 8 minggu untuk mode demo. Angka acaknya ber-seed, jadi hasilnya selalu sama. */
import { addDays, dayKey } from './date.js'
import { buildRows } from './rows.js'

// [emoji, nama, harga, satuan, rata-rata laku/hari, umur simpan (null = awet), keadaan stok akhir]
const KATALOG = [
  ['mie', 'Mie instan goreng', 3500, 'bungkus', 14, null, 'aman'],
  ['roti-tawar', 'Roti tawar', 12000, 'bungkus', 7, 3, 'cerita'],
  ['roti-manis', 'Roti manis', 3000, 'pcs', 10, 2, 'basi'],
  ['gorengan', 'Gorengan', 1500, 'pcs', 24, 1, 'basi'],
  ['telur', 'Telur', 2200, 'butir', 18, null, 'menipis'],
  ['gula', 'Gula 1 kg', 17000, 'kg', 3, null, 'aman'],
  ['kopi', 'Kopi sachet', 2000, 'sachet', 20, null, 'menipis'],
  ['teh', 'Teh celup', 7000, 'kotak', 3, null, 'aman'],
  ['air', 'Air mineral 600 ml', 4000, 'botol', 16, null, 'aman'],
  ['minyak', 'Minyak goreng 1 L', 19000, 'botol', 4, null, 'aman'],
  ['beras', 'Beras 5 kg', 75000, 'karung', 2, null, 'aman'],
  ['susu', 'Susu kotak', 6500, 'kotak', 6, null, 'aman'],
]

// jenis barang, berapa hari lalu, jumlah
const DIBUANG = [
  ['roti-tawar', 3, 2],
  ['roti-tawar', 17, 3],
  ['roti-manis', 7, 4],
  ['gorengan', 1, 5],
  ['gorengan', 5, 4],
  ['roti-manis', 24, 3],
]

function random(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function buildDemo(today) {
  const rand = random(2026)
  const start = addDays(today, -56)
  start.setHours(5, 0, 0, 0)
  const awalHari = new Date(today)
  awalHari.setHours(0, 0, 0, 0)

  const products = KATALOG.map(([emoji, name, price, unit, , shelf]) => ({
    id: `demo-p-${emoji}`,
    name,
    price,
    unit,
    perishable: shelf !== null,
    shelf_life_days: shelf,
    photo: null,
    emoji,
    updated_at: start.toISOString(),
    deleted: false,
    synced: 1,
  }))

  const moves = []
  const move = (emoji, qty, reason, at) => {
    const iso = at.toISOString()
    moves.push({
      id: `demo-m-${moves.length + 1}`,
      product_id: `demo-p-${emoji}`,
      qty,
      reason,
      created_at: iso,
      updated_at: iso,
      deleted: false,
      synced: 1,
    })
  }
  for (const [emoji, , , , rate] of KATALOG) {
    move(emoji, rate * 10, 'awal', start)
    for (let back = 49; back > 0; back -= 7) move(emoji, rate * 8, 'masuk', addDays(start, 56 - back))
  }
  for (const [emoji, ago, qty] of DIBUANG) move(emoji, -qty, 'buang', addDays(start, 56 - ago))

  const sales = []
  for (let back = 56; back >= 0; back--) {
    const date = addDays(today, -back)
    const weekend = date.getDay() === 0 || date.getDay() === 6
    const baskets = Array.from({ length: 5 + Math.floor(rand() * 6) }, () => new Map())
    KATALOG.forEach(([, , , , rate], i) => {
      const noise = 0.75 + rand() * 0.5
      // hari ini baru berjalan sebagian
      let left = Math.round(rate * (weekend ? 1.4 : 1) * noise * (back === 0 ? 0.3 : 1))
      while (left > 0) {
        const qty = Math.min(left, 1 + Math.floor(rand() * 3))
        const basket = baskets[Math.floor(rand() * baskets.length)]
        basket.set(i, (basket.get(i) ?? 0) + qty)
        left -= qty
      }
    })
    baskets.forEach((basket, k) => {
      if (!basket.size) return
      let at = new Date(date)
      if (back === 0) at = new Date(Math.max(awalHari.getTime(), today.getTime() - (baskets.length - k) * 600000))
      else at.setHours(6 + Math.floor((k * 14) / baskets.length), Math.floor(rand() * 60), 0, 0)
      const items = [...basket].map(([i, qty]) => ({
        product_id: products[i].id,
        name: products[i].name,
        price: products[i].price,
        qty,
      }))
      sales.push({
        id: `demo-s-${dayKey(date)}-${k}`,
        created_at: at.toISOString(),
        total: items.reduce((sum, it) => sum + it.price * it.qty, 0),
        items,
        payment: k % 3 ? 'tunai' : 'qris',
        updated_at: at.toISOString(),
        deleted: false,
        synced: 1,
      })
    })
  }

  // Satu koreksi per produk supaya stok akhir menunjukkan merah, kuning, dan hijau.
  const target = Object.fromEntries(KATALOG.map((k) => [`demo-p-${k[0]}`, k[6]]))
  const now = new Date(today)
  for (const { product, stock, f } of buildRows(products, sales, moves, today)) {
    const want = {
      cerita: Math.max(0, Math.ceil(f.need) - 20), // "beli 20, jangan 40"
      basi: Math.ceil(f.need / 3),
      menipis: Math.floor(f.level * 1.5),
      aman: Math.ceil(f.level * 9),
    }[target[product.id]]
    if (want !== stock) move(product.emoji, want - stock, 'koreksi', now)
  }

  return { products, sales, moves }
}
