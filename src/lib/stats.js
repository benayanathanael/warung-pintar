import { tr } from './i18n.js'
import { addDays, dayKey } from './date.js'
import { CARA_BAYAR } from './format.js'

/** Baris yang belum dihapus dalam `days` hari terakhir, termasuk hari ini. */
export function recent(rows, today, days) {
  const from = dayKey(addDays(today, 1 - days))
  const to = dayKey(today)
  return rows.filter((r) => {
    const key = dayKey(r.created_at)
    return !r.deleted && key >= from && key <= to
  })
}

export function revenueSeries(sales, today, days = 14) {
  const totals = new Map()
  for (const s of recent(sales, today, days)) {
    const key = dayKey(s.created_at)
    totals.set(key, (totals.get(key) ?? 0) + s.total)
  }
  return Array.from({ length: days }, (_, i) => {
    const date = addDays(today, i + 1 - days)
    return { date, total: totals.get(dayKey(date)) ?? 0 }
  })
}

/** Saring transaksi: `cari` nama barang atau cara bayar, `dari`/`sampai` 'YYYY-MM-DD'. Yang kosong diabaikan. */
export function filterSales(sales, { cari = '', dari, sampai }) {
  const kata = cari.trim().toLowerCase()
  return sales.filter((s) => {
    const key = dayKey(s.created_at)
    if ((dari && key < dari) || (sampai && key > sampai)) return false
    return [...s.items.map((i) => i.name), CARA_BAYAR[s.payment] ?? '', tr(CARA_BAYAR[s.payment] ?? '')].some((t) => t.toLowerCase().includes(kata))
  })
}

/** Transaksi per hari, yang terbaru di atas. */
export function salesByDay(sales) {
  const days = new Map()
  const sorted = sales.filter((s) => !s.deleted).sort((a, b) => b.created_at.localeCompare(a.created_at))
  for (const s of sorted) {
    const key = dayKey(s.created_at)
    const day = days.get(key) ?? { key, total: 0, sales: [] }
    day.total += s.total
    day.sales.push(s)
    days.set(key, day)
  }
  return [...days.values()]
}

export function todaySummary(sales, today) {
  const [yesterday, now] = revenueSeries(sales, today, 2)
  return {
    revenue: now.total,
    count: recent(sales, today, 1).length,
    changePct: yesterday.total ? Math.round(((now.total - yesterday.total) / yesterday.total) * 100) : null,
  }
}

export function topProducts(sales, today, days = 7, n = 5) {
  const byId = new Map()
  for (const s of recent(sales, today, days)) {
    for (const i of s.items) {
      const row = byId.get(i.product_id) ?? { name: i.name, qty: 0 }
      row.qty += i.qty
      byId.set(i.product_id, row)
    }
  }
  return [...byId.values()].sort((a, b) => b.qty - a.qty).slice(0, n)
}

export function wasteSummary(moves, products, today, days = 30) {
  const price = new Map(products.map((p) => [p.id, p.price]))
  const waste = { qty: 0, value: 0 }
  for (const m of recent(moves, today, days)) {
    if (m.reason !== 'buang') continue
    waste.qty += -m.qty
    waste.value += -m.qty * (price.get(m.product_id) ?? 0)
  }
  return waste
}