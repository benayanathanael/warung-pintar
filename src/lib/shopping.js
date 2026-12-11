import { locale } from './i18n.js'
import { tr } from './i18n.js'
export const shoppingList = (rows) =>
  rows.filter((r) => r.f.buy > 0).map((r) => ({ name: r.product.name, qty: r.f.buy, unit: r.product.unit }))

export function shoppingText(shopName, date, list) {
  const tanggal = date.toLocaleDateString(locale(), { day: '2-digit', month: '2-digit', year: 'numeric' })
  return [tr('Daftar belanja {toko} ({tanggal}):', { toko: shopName, tanggal }), ...list.map((i) => `- ${i.name} ${i.qty} ${i.unit}`)].join('\n')
}

export const waUrl = (text) => `https://wa.me/?text=${encodeURIComponent(text)}`