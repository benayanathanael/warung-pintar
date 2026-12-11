import { computed } from 'vue'
import { useIntervalFn, useNow } from '@vueuse/core'
import { db } from '../lib/db.js'
import { buildRows } from '../lib/rows.js'
import { useLive } from './useLive.js'

export function useStockRows() {
  // shortcut: seluruh riwayat dibaca ulang tiap perubahan; batasi per tanggal jika transaksi sudah puluhan ribu.
  const data = useLive(() => Promise.all([db.products.toArray(), db.sales.toArray(), db.stock_moves.toArray()]), null)
  const now = useNow({ scheduler: (cb) => useIntervalFn(cb, 60_000) }) // supaya "hari ini" berganti walau aplikasi dibiarkan terbuka
  return computed(() => (data.value ? buildRows(...data.value, now.value) : []))
}
