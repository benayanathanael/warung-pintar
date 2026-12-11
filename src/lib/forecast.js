import { locale } from './i18n.js'
import { tr } from './i18n.js'
/**
 * Prediksi kebutuhan stok: exponential smoothing + pola mingguan.
 * Semua fungsi murni, jadi bisa dihitung di HP tanpa internet.
 */
import { addDays } from './date.js'

const ALPHA = 0.3 // makin besar, hari-hari terakhir makin berpengaruh
const NAMA_HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']

const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0)
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x))

/** Seberapa ramai tiap hari (0 = Minggu) dibanding rata-rata. 1 = biasa saja. */
export function weekdayFactors(series) {
  const all = mean(series.map((d) => d.qty))
  if (series.length < 14 || all === 0) return Array(7).fill(1)
  return Array.from({ length: 7 }, (_, day) => {
    const same = series.filter((d) => d.date.getDay() === day).map((d) => d.qty)
    return same.length ? clamp(mean(same) / all, 0.5, 2) : 1
  })
}

/** Rata-rata laku per hari setelah pengaruh hari dihilangkan. */
export function smoothLevel(series, factors) {
  const xs = series.map((d) => d.qty / factors[d.date.getDay()])
  let level = mean(xs.slice(0, 7))
  for (const x of xs.slice(7)) level = ALPHA * x + (1 - ALPHA) * level
  return Math.round(level * 1e6) / 1e6 // buang sisa pembulatan float (6 jadi 5.999999)
}

export function forecast({ series, stock, perishable, shelfLifeDays, today, horizon = 3 }) {
  const factors = weekdayFactors(series)
  const level = smoothLevel(series, factors)
  const horizonDays = perishable ? Math.min(horizon, shelfLifeDays || horizon) : horizon
  const days = Array.from({ length: horizonDays }, (_, i) => addDays(today, i + 1).getDay())

  const need = days.reduce((sum, day) => sum + level * factors[day], 0)
  // Stok cadangan = seberapa sering tebakan meleset. Barang mudah basi tidak diberi cadangan.
  const miss = Math.sqrt(mean(series.map((d) => (d.qty - level * factors[d.date.getDay()]) ** 2)))
  const safety = perishable ? 0 : miss * Math.sqrt(horizonDays)
  const buy = Math.max(0, Math.ceil(need + safety - stock - 1e-9))
  const daysLeft = level > 0 ? Math.max(stock, 0) / level : null

  const busy = days.reduce((best, day) => (factors[day] > factors[best] ? day : best), days[0])
  let label = 'hijau'
  if (perishable) label = 'merah'
  else if (stock <= 0 || (daysLeft !== null && daysLeft <= horizon)) label = 'kuning'

  return {
    level,
    need,
    safety,
    buy,
    daysLeft,
    horizonDays,
    daysOfData: series.length,
    outOfStock: stock <= 0,
    busyDay: factors[busy] >= 1.2 ? busy : null,
    label,
  }
}

const angka = (n) => n.toLocaleString(locale(), { maximumFractionDigits: 1 })

export function adviceText(f) {
  let title = tr('Stok cukup, belum perlu beli')
  if (f.buy > 0) {
    title =
      f.label === 'merah'
        ? tr('Beli maks {n}, biasanya habis ±{laku} dalam {hari} hari', { n: f.buy, laku: Math.round(f.need), hari: f.horizonDays })
        : tr('Disarankan beli {n} untuk {hari} hari ke depan', { n: f.buy, hari: f.horizonDays })
  }
  else if (f.outOfStock) title = tr('Stok habis — belum ada data untuk saran')
  let reason
  if (f.daysOfData === 0) reason = tr('Belum ada data penjualan')
  else if (f.daysOfData < 7) reason = tr('Perkiraan kasar — data baru {n} hari', { n: f.daysOfData })
  else {
    reason = tr('Rata-rata laku {n}/hari', { n: angka(f.level) })
    if (f.busyDay !== null) reason += ` · ${tr('{hari} lebih ramai', { hari: tr(NAMA_HARI[f.busyDay]) })}`
  }
  return { title, reason }
}

/** Uji tebakan pada hari-hari yang sudah lewat: tiap hari ditebak hanya dari data sebelumnya. */
export function backtest(series, days = 7) {
  const result = { absError: 0, actual: 0, days: 0 }
  for (let i = Math.max(1, series.length - days); i < series.length; i++) {
    const prior = series.slice(0, i)
    const factors = weekdayFactors(prior)
    const guess = smoothLevel(prior, factors) * factors[series[i].date.getDay()]
    result.absError += Math.abs(guess - series[i].qty)
    result.actual += series[i].qty
    result.days++
  }
  return result
}

/** Akurasi gabungan 0..1 (1 - total meleset / total terjual); null jika belum ada penjualan. */
export function overallAccuracy(results) {
  const sold = results.filter((r) => r.actual > 0)
  if (!sold.length) return null
  const error = sold.reduce((s, r) => s + r.absError, 0)
  const actual = sold.reduce((s, r) => s + r.actual, 0)
  return clamp(1 - error / actual, 0, 1)
} 