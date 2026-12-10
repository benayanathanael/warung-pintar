import { addDays } from '../src/lib/date.js'

export const today = new Date(2026, 11, 10, 12) // Kamis

/** n hari berurutan sebelum `today`, qty tetap atau fungsi dari tanggal */
export const flat = (q, n) =>
  Array.from({ length: n }, (_, i) => {
    const date = addDays(today, i - n)
    return { date, qty: typeof q === 'function' ? q(date) : q }
  })
