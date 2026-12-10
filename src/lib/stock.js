import { addDays, dayKey } from './date.js'

const alive = (rows) => rows.filter((r) => !r.deleted)

/** Stok = semua gerakan stok - semua yang terjual. Tidak disimpan sebagai angka supaya sinkron tidak bentrok. */
export function stockByProduct(moves, sales) {
  const stock = new Map()
  const add = (id, n) => stock.set(id, (stock.get(id) ?? 0) + n)
  for (const m of alive(moves)) add(m.product_id, m.qty)
  for (const s of alive(sales)) for (const i of s.items) add(i.product_id, -i.qty)
  return stock
}

/** Penjualan harian dari catatan pertama produk (maks `max` hari) sampai kemarin; hari kosong = 0. */
export function dailySeries(sales, moves, productId, today, max = 56) {
  const sold = new Map()
  let first = null
  const seen = (key) => {
    if (!first || key < first) first = key
  }
  for (const s of alive(sales)) {
    for (const i of s.items) {
      if (i.product_id !== productId) continue
      const key = dayKey(s.created_at)
      sold.set(key, (sold.get(key) ?? 0) + i.qty)
      seen(key)
    }
  }
  for (const m of alive(moves)) if (m.product_id === productId) seen(dayKey(m.created_at))
  if (!first) return []

  const series = []
  for (let back = max; back >= 1; back--) {
    const date = addDays(today, -back)
    const key = dayKey(date)
    if (key >= first) series.push({ date, qty: sold.get(key) ?? 0 })
  }
  return series
}
