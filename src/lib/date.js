const pad = (n) => String(n).padStart(2, '0')

/** Tanggal lokal 'YYYY-MM-DD' (bukan UTC, supaya jualan tengah malam tidak pindah hari). */
export function dayKey(d) {
  const x = new Date(d)
  return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`
}

export function addDays(d, n) {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}

/** Kotak kalender satu bulan ('YYYY-MM') mulai hari Minggu; null = kotak kosong sebelum tanggal 1. */
export function monthCells(month) {
  const [y, m] = month.split('-').map(Number)
  const kosong = new Date(y, m - 1, 1).getDay()
  const jumlah = new Date(y, m, 0).getDate()
  return [...Array(kosong).fill(null), ...Array.from({ length: jumlah }, (_, i) => `${month}-${pad(i + 1)}`)]
}

export function shiftMonth(month, n) {
  const [y, m] = month.split('-').map(Number)
  return dayKey(new Date(y, m - 1 + n, 1)).slice(0, 7)
}

/** Klik pertama = awal, klik kedua = akhir (boleh terbalik), klik ketiga mulai lagi. */
export function pickRange({ dari, sampai }, key) {
  if (!dari || sampai) return { dari: key, sampai: '' }
  return key < dari ? { dari: key, sampai: dari } : { dari, sampai: key }
}
