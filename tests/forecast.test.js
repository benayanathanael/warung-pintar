import { test, expect } from 'vitest'
import { forecast, weekdayFactors, adviceText } from '../src/lib/forecast.js'
import { flat, today } from './helpers.js'

const run = (series, stock, perishable = false, shelfLifeDays = null) =>
  forecast({ series, stock, perishable, shelfLifeDays, today })

test('permintaan stabil', () => {
  const f = run(flat(6, 28), 4)
  expect(f).toMatchObject({ level: 6, need: 18, safety: 0, buy: 14, label: 'kuning' })
  expect(adviceText(f)).toEqual({ title: 'Disarankan beli 14 untuk 3 hari ke depan', reason: 'Rata-rata laku 6/hari' })
})

test('mudah basi: horizon dibatasi umur, tanpa cadangan', () => {
  const f = run(flat(10, 28), 0, true, 2)
  expect(f).toMatchObject({ horizonDays: 2, safety: 0, buy: 20, label: 'merah' })
  expect(adviceText(f).title).toBe('Beli maks 20, biasanya habis ±20 dalam 2 hari')
})

test('akhir pekan ramai', () => {
  const series = flat((d) => (d.getDay() === 6 ? 10 : 5), 56)
  expect(weekdayFactors(series)[6]).toBeGreaterThan(1.5)
  const f = run(series, 100) // today Kamis, horizon Jum-Min
  expect(f.busyDay).toBe(6)
  expect(adviceText(f).reason).toContain('Sabtu lebih ramai')
  expect(adviceText(f).title).toBe('Stok cukup, belum perlu beli')
  expect(f.label).toBe('hijau')
})

test('data sedikit', () => {
  const series = flat(4, 3)
  expect(weekdayFactors(series)).toEqual([1, 1, 1, 1, 1, 1, 1])
  expect(adviceText(run(series, 0)).reason).toBe('Perkiraan kasar — data baru 3 hari')
})

test('tanpa data', () => {
  const f = run([], 5)
  expect(f).toMatchObject({ level: 0, buy: 0, daysLeft: null, label: 'hijau' })
  expect(adviceText(f).reason).toBe('Belum ada data penjualan')
})

test('stok negatif tidak membuat daysLeft negatif', () => {
  expect(run(flat(6, 28), -2).daysLeft).toBe(0)
})

test('stok 0 tanpa riwayat penjualan tidak boleh disebut aman', () => {
  const f = run([], 0)
  expect(f.label).toBe('kuning')
  expect(adviceText(f).title).toBe('Stok habis — belum ada data untuk saran')
})
