import { createRouter, createWebHistory } from 'vue-router'
import { useAuth } from './composables/useAuth.js'
import Kasir from './pages/Kasir.vue'
import Stok from './pages/Stok.vue'
import Pengaturan from './pages/Pengaturan.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/masuk', component: () => import('./pages/Masuk.vue'), meta: { public: true } },
    { path: '/', component: Kasir, meta: { title: 'Kasir' } },
    { path: '/stok', component: Stok, meta: { title: 'Stok' } },
    { path: '/dasbor', component: () => import('./pages/Dasbor.vue'), meta: { title: 'Dasbor' } },
    { path: '/pengaturan', component: Pengaturan, meta: { title: 'Atur' } },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

// Hanya membaca data di HP, tidak menunggu jaringan.
router.beforeEach((to) => {
  if (!to.meta.public && !useAuth().user.value) return '/masuk'
})

export default router
