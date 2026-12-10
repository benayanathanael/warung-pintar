import { createRouter, createWebHistory } from 'vue-router'
import Kasir from './pages/Kasir.vue'
import Stok from './pages/Stok.vue'
import Dasbor from './pages/Dasbor.vue'
import Pengaturan from './pages/Pengaturan.vue'

export default createRouter({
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
