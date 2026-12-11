import { test, expect } from 'vitest'
import { backtest, overallAccuracy } from '../src/lib/forecast.js'
import { shoppingList, shoppingText, waUrl } from '../src/lib/shopping.js'
import { todaySummary, topProducts, revenueSeries, wasteSummary, salesByDay, filterSales } from '../src/lib/stats.js'
import { salesCsv } from '../src/lib/csv.js'
import { addDays } from '../src/lib/date.js'
import { flat, today } from './helpers.js'

const sale = (items, ago = 0) => ({
  created_at: addDays(today, -ago).toISOString(),
  total: items.reduce((s, i) => s + i.price * i.qty, 0),
  items,
})
const item = (name, price, qty) => ({ product_id: name, name, price, qty })

test('data konstan → akurasi 1', () => {
  expect(overallAccuracy([backtest(flat(5, 21))])).toBe(1)
  expect(backtest(flat(5, 21)).days).toBe(7)
})

test('tanpa penjualan → null', () => expect(overallAccuracy([backtest(flat(0, 21))])).toBeNull())

test('tebakan sangat meleset tidak membuat akurasi negatif', () => {
  expect(overallAccuracy([{ absError: 30, actual: 10, days: 7 }])).toBe(0)
})

test('daftar belanja hanya yang perlu dibeli', () => {
  const rows = [
    { product: { name: 'Roti', unit: 'pcs' }, f: { buy: 20 } },
    { product: { name: 'Gula', unit: 'kg' }, f: { buy: 0 } },
  ]
  expect(shoppingList(rows)).toEqual([{ name: 'Roti', qty: 20, unit: 'pcs' }])
})

test('teks daftar belanja', () =>
  expect(shoppingText('Bu Sri', new Date(2026, 11, 10), [{ name: 'Roti tawar', qty: 20, unit: 'pcs' }])).toBe(
    'Daftar belanja Bu Sri (10/12/2026):\n- Roti tawar 20 pcs',
  ))

test('waUrl', () => expect(waUrl('a b\n')).toBe('https://wa.me/?text=a%20b%0A'))

test('ringkasan hari ini dan persen dari kemarin', () => {
  const sales = [sale([item('a', 1000, 3)]), sale([item('a', 1000, 2)], 1)]
  expect(todaySummary(sales, today)).toEqual({ revenue: 3000, count: 1, changePct: 50 })
  expect(todaySummary([sales[0]], today).changePct).toBeNull()
})

test('terlaris 7 hari, terbanyak dulu', () => {
  const sales = [sale([item('a', 1, 2)]), sale([item('b', 1, 5)], 6), sale([item('c', 1, 99)], 7)]
  expect(topProducts(sales, today)).toEqual([
    { name: 'b', qty: 5 },
    { name: 'a', qty: 2 },
  ])
})

test('omzet 14 hari termasuk hari kosong', () => {
  const s = revenueSeries([sale([item('a', 1000, 1)])], today)
  expect(s).toHaveLength(14)
  expect(s.at(-1).total).toBe(1000)
  expect(s[0].total).toBe(0)
})

test('terbuang = qty buang × harga jual dalam 30 hari', () => {
  const move = (qty, reason, ago = 0) => ({ product_id: 'p', qty, reason, created_at: addDays(today, -ago).toISOString() })
  const moves = [move(-2, 'buang'), move(-9, 'buang', 31), move(-3, 'koreksi')]
  expect(wasteSummary(moves, [{ id: 'p', price: 5000 }], today)).toEqual({ qty: 2, value: 10000 })
})

test('CSV menetralkan formula dan mengutip pemisah', () => {
  const csv = salesCsv([sale([item('=1+1', 1000, 1), item('a;b', 1000, 1)])], today, 7)
  expect(csv.startsWith('﻿')).toBe(true)
  expect(csv).toContain(";'=1+1;")
  expect(csv).toContain('"a;b"')
})

test('transaksi dikelompokkan per hari, terbaru di atas, tanpa yang dihapus', () => {
  const jual = (id, jam, total, deleted = false) => ({ id, created_at: new Date(`2026-12-${jam}`).toISOString(), total, deleted })
  const hari = salesByDay([jual('a', '10T09:00', 1000), jual('c', '11T08:00', 2000), jual('b', '10T23:30', 500), jual('x', '11T09:00', 9000, true)])
  expect(hari.map((h) => [h.key, h.total, h.sales.map((s) => s.id)])).toEqual([
    ['2026-12-11', 2000, ['c']],
    ['2026-12-10', 1500, ['b', 'a']],
  ])
})

test('transaksi disaring menurut tanggal dan pencarian', () => {
  const jual = (id, hari, payment, ...nama) => ({ id, created_at: new Date(`2026-12-${hari}`).toISOString(), payment, items: nama.map((name) => ({ name })) })
  const sales = [jual('a', '09T00:00', 'tunai', 'Roti tawar'), jual('b', '10T12:00', 'qris', 'Kopi sachet', 'Telur'), jual('c', '11T23:59', undefined, 'Roti manis')]
  const cari = (f) => filterSales(sales, f).map((s) => s.id)
  expect(cari({})).toEqual(['a', 'b', 'c'])
  expect(cari({ dari: '2026-12-10' })).toEqual(['b', 'c'])
  expect(cari({ sampai: '2026-12-10' })).toEqual(['a', 'b'])
  expect(cari({ dari: '2026-12-09', sampai: '2026-12-09' })).toEqual(['a'])
  expect(cari({ cari: '  ROTI ' })).toEqual(['a', 'c'])
  expect(cari({ cari: 'qris' })).toEqual(['b'])
  expect(cari({ cari: 'roti', dari: '2026-12-10' })).toEqual(['c'])
  expect(cari({ cari: 'sabun' })).toEqual([])
})
