import { test, expect } from 'vitest'
import { rupiah, uangCepat } from '../src/lib/format.js'
import { dayKey, addDays, monthCells, shiftMonth, pickRange } from '../src/lib/date.js'

test('rupiah', () => expect(rupiah(25000).replace(/\s/g, ' ')).toBe('Rp 25.000'))
test('dayKey waktu lokal', () => expect(dayKey(new Date(2026, 11, 10, 0, 30))).toBe('2026-12-10'))
test('addDays lintas bulan', () => expect(dayKey(addDays(new Date(2026, 11, 31), 1))).toBe('2027-01-01'))

test('kalender mulai hari Minggu: 1 Desember 2026 jatuh hari Selasa', () => {
  const kotak = monthCells('2026-12')
  expect(kotak.slice(0, 3)).toEqual([null, null, '2026-12-01'])
  expect(kotak.at(-1)).toBe('2026-12-31')
  expect(monthCells('2028-02').at(-1)).toBe('2028-02-29')
})

test('pindah bulan melewati tahun', () => {
  expect(shiftMonth('2026-12', 1)).toBe('2027-01')
  expect(shiftMonth('2026-01', -1)).toBe('2025-12')
})

test('pilih rentang tanggal', () => {
  const awal = pickRange({ dari: '', sampai: '' }, '2026-12-07')
  expect(awal).toEqual({ dari: '2026-12-07', sampai: '' })
  expect(pickRange(awal, '2026-12-09')).toEqual({ dari: '2026-12-07', sampai: '2026-12-09' })
  expect(pickRange(awal, '2026-12-05')).toEqual({ dari: '2026-12-05', sampai: '2026-12-07' }) // diklik terbalik
  expect(pickRange({ dari: '2026-12-05', sampai: '2026-12-07' }, '2026-12-01')).toEqual({ dari: '2026-12-01', sampai: '' })
})

test.each([
  [4000, [4000, 5000, 10000, 20000]],
  [9500, [9500, 10000, 20000, 50000]],
  [20000, [20000, 50000, 100000]],
  [171000, [171000, 175000, 180000, 200000]],
])('pilihan uang untuk %i: uang pas, lalu yang biasa disodorkan', (total, pilihan) => expect(uangCepat(total)).toEqual(pilihan))
