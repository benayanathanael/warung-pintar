import { tr } from './i18n.js'
import { dayKey } from './date.js'
import { recent } from './stats.js'

// Teks berawalan = + - @ dijalankan Excel sebagai rumus, jadi diberi tanda petik.
function cell(value) {
  let s = String(value)
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`
  return /[;"\r\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s
}

const line = (cells) => cells.map(cell).join(';')

/** CSV untuk Excel berbahasa Indonesia (pemisah ';', diawali BOM supaya UTF-8 terbaca). */
export function salesCsv(sales, today, days) {
  const rows = recent(sales, today, days).sort((a, b) => a.created_at.localeCompare(b.created_at))
  const lines = [line(['Tanggal', 'Jam', 'Produk', 'Jumlah', 'Harga', 'Subtotal'].map((k) => tr(k)))]
  const perProduct = new Map()
  for (const s of rows) {
    const jam = new Date(s.created_at).toTimeString().slice(0, 5)
    for (const i of s.items) {
      lines.push(line([dayKey(s.created_at), jam, i.name, i.qty, i.price, i.qty * i.price]))
      const sum = perProduct.get(i.product_id) ?? { name: i.name, qty: 0, total: 0 }
      sum.qty += i.qty
      sum.total += i.qty * i.price
      perProduct.set(i.product_id, sum)
    }
  }
  lines.push('', line(['Ringkasan produk', 'Jumlah', 'Total'].map((k) => tr(k))))
  for (const p of perProduct.values()) lines.push(line([p.name, p.qty, p.total]))
  return `﻿${lines.join('\r\n')}`
}