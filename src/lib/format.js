const idr = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })

export const rupiah = (n) => idr.format(n)

/** Uang yang biasa disodorkan pembeli: uang pas, lalu pembulatan ke pecahan di atasnya. */
export const uangCepat = (total) =>
  [...new Set([total, ...[5000, 10000, 20000, 50000, 100000].map((p) => Math.ceil(total / p) * p)])].sort((a, b) => a - b).slice(0, 4)

export const CARA_BAYAR = { tunai: 'Tunai', qris: 'QRIS' }
