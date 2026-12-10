import { test, expect } from 'vitest'
import { rupiah } from '../src/lib/format.js'
import { dayKey, addDays } from '../src/lib/date.js'

test('rupiah', () => expect(rupiah(25000).replace(/\s/g, ' ')).toBe('Rp 25.000'))
test('dayKey waktu lokal', () => expect(dayKey(new Date(2026, 11, 10, 0, 30))).toBe('2026-12-10'))
test('addDays lintas bulan', () => expect(dayKey(addDays(new Date(2026, 11, 31), 1))).toBe('2027-01-01'))
