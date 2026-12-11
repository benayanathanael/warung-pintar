import { bahasa } from './lib/i18n.js'
import { tr } from './lib/i18n.js'
import { watch } from 'vue'
import { createRouter, createWebHistory, START_LOCATION } from 'vue-router'
import { useAuth } from './composables/useAuth.js'
import Kasir from './pages/Kasir.vue'
import Stok from './pages/Stok.vue'
import Pengaturan from './pages/Pengaturan.vue'
// halaman depan dimuat langsung: ini layar pertama untuk pengunjung baru
import Masuk from './pages/Masuk.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/masuk', component: Masuk, meta: { public: true } },
    { path: '/', component: Kasir, meta: { title: 'Kasir' } },
    { path: '/stok', component: Stok, meta: { title: 'Stok' } },
    { path: '/transaksi', component: () => import('./pages/Transaksi.vue'), meta: { title: 'Transaksi' } },
    { path: '/dasbor', component: () => import('./pages/Dasbor.vue'), meta: { title: 'Dasbor' } },
    { path: '/pengaturan', component: Pengaturan, meta: { title: 'Atur' } },
    { path: '/:pathMatch(.*)*', component: () => import('./pages/Kosong.vue'), meta: { public: true, title: 'Tidak ditemukan' } },
  ],
})

// Hanya membaca data di HP, tidak menunggu jaringan.
router.beforeEach((to, from) => {
  const user = useAuth().user.value
  if (!to.meta.public && !user) return '/masuk'
  // pengunjung demo yang membuka alamat utama tetap melihat halaman depan; memuat ulang Kasir tidak
  const dibukaBaru = from === START_LOCATION && performance.getEntriesByType('navigation')[0]?.type === 'navigate'
  if (to.path === '/' && user?.demo && dibukaBaru) return '/masuk'
})

const judul = (to) => {
  document.title = to.meta.title ? `${tr(to.meta.title)} · StockWise` : `StockWise · ${tr('Kasir dan saran stok untuk warung')}`
}
router.afterEach(judul)
watch(bahasa, () => judul(router.currentRoute.value))

export default router