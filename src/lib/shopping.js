export const shoppingList = (rows) =>
  rows.filter((r) => r.f.buy > 0).map((r) => ({ name: r.product.name, qty: r.f.buy, unit: r.product.unit }))

export function shoppingText(shopName, date, list) {
  const tanggal = date.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' })
  return [`Daftar belanja ${shopName} (${tanggal}):`, ...list.map((i) => `- ${i.name} ${i.qty} ${i.unit}`)].join('\n')
}

export const waUrl = (text) => `https://wa.me/?text=${encodeURIComponent(text)}`
