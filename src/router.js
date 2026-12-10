import { createRouter, createWebHistory } from 'vue-router'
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
    { path: '/dasbor', component: () => import('./pages/Dasbor.vue'), meta: { title: 'Dasbor' } },
    { path: '/pengaturan', component: Pengaturan, meta: { title: 'Atur' } },
    { path: '/:pathMatch(.*)*', component: () => import('./pages/Kosong.vue'), meta: { public: true, title: 'Tidak ditemukan' } },
  ],
})

// Hanya membaca data di HP, tidak menunggu jaringan.
router.beforeEach((to) => {
  if (!to.meta.public && !useAuth().user.value) return '/masuk'
})

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} · Warung Pintar` : 'Warung Pintar · Kasir dan saran stok untuk warung'
})

export default router
