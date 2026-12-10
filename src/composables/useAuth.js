import { ref } from 'vue'
import { db, openShop } from '../lib/db.js'
import { buildDemo } from '../lib/demo.js'
import { dayKey } from '../lib/date.js'
import { useCart } from './useCart.js'

const KEY = 'wp-user'
const user = ref(JSON.parse(localStorage.getItem(KEY) ?? 'null'))

async function seedDemo(force = false) {
  const today = new Date()
  // Data contoh dihitung dari hari ini; kalau sudah ganti hari, dibuat ulang supaya tetap terlihat baru.
  if (!force && (await db.meta.get('demoDay'))?.value === dayKey(today)) return
  const { products, sales, moves } = buildDemo(today)
  await db.transaction('rw', db.products, db.sales, db.stock_moves, db.meta, async () => {
    await Promise.all([db.products.clear(), db.sales.clear(), db.stock_moves.clear()])
    await db.products.bulkAdd(products)
    await db.sales.bulkAdd(sales)
    await db.stock_moves.bulkAdd(moves)
    await db.meta.put({ key: 'demoDay', value: dayKey(today) })
  })
}

function enter(next) {
  useCart().clear()
  openShop(`warung-${next.id}`)
  localStorage.setItem(KEY, JSON.stringify(next))
  user.value = next
}

async function startDemo() {
  enter({ id: 'demo', shopName: 'Warung Contoh', demo: true })
  await seedDemo()
}

const resetDemo = async () => {
  useCart().clear()
  await seedDemo(true)
}

function logout() {
  localStorage.removeItem(KEY)
  user.value = null
  useCart().clear()
}

// Buka lagi toko terakhir tanpa menunggu jaringan.
if (user.value) {
  openShop(`warung-${user.value.id}`)
  if (user.value.demo) seedDemo().catch(console.error)
}

export const useAuth = () => ({ user, enter, startDemo, resetDemo, logout })
