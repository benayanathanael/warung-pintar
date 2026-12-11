import { tr } from '../lib/i18n.js'
import { ref } from 'vue'
import { db, onWrite, openShop } from '../lib/db.js'
import { buildDemo } from '../lib/demo.js'
import { dayKey } from '../lib/date.js'
import { supabase } from '../lib/supabase.js'
import { startSync } from '../lib/sync.js'
import { useCart } from './useCart.js'

const KEY = 'wp-user'
const user = ref(JSON.parse(localStorage.getItem(KEY) ?? 'null'))
const needLogin = ref(false) // sesi akun habis: data tidak terkirim sampai masuk lagi
let stopSync = null

async function seedDemo(force = false) {
  const today = new Date()
  const versi = `${dayKey(today)} bayar` // ganti katanya kalau isi data contoh berubah
  // Data contoh dihitung dari hari ini; kalau sudah ganti hari, dibuat ulang supaya tetap terlihat baru.
  if (!force && (await db.meta.get('demoDay'))?.value === versi) return
  const { products, sales, moves } = buildDemo(today)
  await db.transaction('rw', db.products, db.sales, db.stock_moves, db.meta, async () => {
    await Promise.all([db.products.clear(), db.sales.clear(), db.stock_moves.clear()])
    await db.products.bulkAdd(products)
    await db.sales.bulkAdd(sales)
    await db.stock_moves.bulkAdd(moves)
    await db.meta.put({ key: 'demoDay', value: versi })
  })
}

/** Buka data milik toko ini; akun sungguhan juga mulai mengirim ke cloud. */
function openFor(next) {
  stopSync?.()
  stopSync = null
  needLogin.value = false
  openShop(`warung-${next.id}`)
  if (!next.demo && supabase) stopSync = startSync(db, supabase, onWrite, (r) => (needLogin.value = r.reason === 'session'))
}

function enter(next) {
  useCart().clear()
  openFor(next)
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

function pesan(error) {
  if (error.name === 'AuthRetryableFetchError') return tr('Tidak ada internet. Coba lagi saat sinyal ada.')
  const teks = {
    invalid_credentials: tr('Email atau kata sandi salah.'),
    email_not_confirmed: tr('Email belum dikonfirmasi. Cek kotak masuk.'),
    user_already_exists: tr('Email sudah terdaftar. Silakan masuk.'),
    weak_password: tr('Kata sandi minimal 6 karakter.'),
  }
  return teks[error.code] ?? tr('Gagal. Coba lagi sebentar.')
}

const toShop = (account) => ({ id: account.id, shopName: account.user_metadata?.shop_name || 'Warung', demo: false })

async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw new Error(pesan(error))
  enter(toShop(data.user))
}

/** false = akun dibuat tapi email harus dikonfirmasi dulu. */
async function signUp(shopName, email, password) {
  const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { shop_name: shopName } } })
  if (error) throw new Error(pesan(error))
  if (!data.session) return false
  enter(toShop(data.user))
  return true
}

function logout() {
  stopSync?.()
  stopSync = null
  // tidak ditunggu: keluar harus bisa walau tanpa sinyal. Data di HP tidak dihapus.
  if (!user.value?.demo) supabase?.auth.signOut({ scope: 'local' }).catch(console.warn)
  localStorage.removeItem(KEY)
  user.value = null
  useCart().clear()
}

// Buka lagi toko terakhir tanpa menunggu jaringan.
if (user.value) {
  openFor(user.value)
  if (user.value.demo) seedDemo().catch(console.error)
}

export const useAuth = () => ({ user, needLogin, startDemo, resetDemo, signIn, signUp, logout })