import { createRouter, createWebHistory } from 'vue-router'
import { useAuth } from './composables/useAuth.js'
import Kasir from './pages/Kasir.vue'
import Stok from './pages/Stok.vue'
import Dasbor from './pages/Dasbor.vue'
import Pengaturan from './pages/Pengaturan.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/masuk', component: () => import('./pages/Masuk.vue'), meta: { public: true } },
    { path: '/', component: Kasir },
    { path: '/stok', component: Stok },
    { path: '/dasbor', component: Dasbor },
    { path: '/pengaturan', component: Pengaturan },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

// Hanya membaca data di HP, tidak menunggu jaringan.
router.beforeEach((to) => {
  if (!to.meta.public && !useAuth().user.value) return '/masuk'
})

export default router
