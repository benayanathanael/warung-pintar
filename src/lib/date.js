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
