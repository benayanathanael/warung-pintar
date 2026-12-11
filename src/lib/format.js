const idr = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })

export const rupiah = (n) => idr.format(n)

export const CARA_BAYAR = { tunai: 'Tunai', qris: 'QRIS' }
