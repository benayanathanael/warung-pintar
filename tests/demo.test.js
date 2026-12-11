import { test, expect } from 'vitest'
import { buildDemo } from '../src/lib/demo.js'
import { buildRows } from '../src/lib/rows.js'
import { overallAccuracy } from '../src/lib/forecast.js'
import { wasteSummary } from '../src/lib/stats.js'
import { addDays } from '../src/lib/date.js'
import { today } from './helpers.js'

const week = Array.from({ length: 7 }, (_, i) => addDays(today, i))

test.each(week)('demo bercerita sama di hari apa pun: %s', (now) => {
  const { products, sales, moves } = buildDemo(now)
  const rows = buildRows(products, sales, moves, now)
  const roti = rows.find((r) => r.product.name === 'Roti tawar')

  expect(rows).toHaveLength(12)
  expect(rows.filter((r) => r.f.label === 'kuning').length).toBeGreaterThanOrEqual(2)
  expect(rows.filter((r) => r.f.label === 'hijau').length).toBeGreaterThanOrEqual(4)
  expect(roti.f.label).toBe('merah')
  expect(roti.f.buy).toBeGreaterThanOrEqual(18)
  expect(roti.f.buy).toBeLessThanOrEqual(22)
  const accuracy = overallAccuracy(rows.map((r) => r.bt))
  expect(accuracy).toBeGreaterThanOrEqual(0.7)
  expect(accuracy).toBeLessThanOrEqual(0.95)
  expect(wasteSummary(moves, products, now).qty).toBeGreaterThan(0)
  expect(rows.every((r) => r.stock >= 0)).toBe(true)
  expect(sales.every((s) => new Date(s.created_at) <= now)).toBe(true)
  expect(new Set(sales.map((s) => s.payment))).toEqual(new Set(['tunai', 'qris']))
})

test('demo deterministik', () => expect(buildDemo(today)).toEqual(buildDemo(today)))

test('baris diurutkan merah, kuning, hijau', () => {
  const { products, sales, moves } = buildDemo(today)
  const order = ['merah', 'kuning', 'hijau']
  const got = buildRows(products, sales, moves, today).map((r) => order.indexOf(r.f.label))
  expect(got).toEqual([...got].sort())
})
