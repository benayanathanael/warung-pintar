import { test, expect } from 'vitest'
import { stockByProduct, dailySeries } from '../src/lib/stock.js'
import { addDays } from '../src/lib/date.js'
import { today } from './helpers.js'

const sale = (ago, qty, extra = {}) => ({
  created_at: addDays(today, -ago).toISOString(),
  items: [{ product_id: 'p', qty }],
  ...extra,
})
const move = (ago, qty, extra = {}) => ({ product_id: 'p', qty, created_at: addDays(today, -ago).toISOString(), ...extra })

test('stok = gerakan - terjual, abaikan deleted', () => {
  const s = stockByProduct([move(5, 10), move(1, -2)], [sale(2, 3), sale(2, 5, { deleted: true })])
  expect(s.get('p')).toBe(5)
})

test('series mengisi hari kosong dan tidak memuat hari ini', () => {
  const s = dailySeries([sale(3, 4), sale(0, 9)], [], 'p', today)
  expect(s.map((d) => d.qty)).toEqual([4, 0, 0])
})

test('series mulai dari catatan pertama produk, paling jauh 56 hari', () => {
  expect(dailySeries([], [move(5, 10)], 'p', today)).toHaveLength(5)
  expect(dailySeries([sale(100, 1)], [], 'p', today)).toHaveLength(56)
  expect(dailySeries([], [], 'p', today)).toEqual([])
})
