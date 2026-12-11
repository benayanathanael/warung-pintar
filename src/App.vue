<script setup>
import { bahasa, tr } from './lib/i18n.js'
import { nextTick, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useElementSize } from '@vueuse/core'
import { Toaster, toast } from 'vue-sonner'
import { RotateCcw } from '@lucide/vue'
import PilihBahasa from './components/PilihBahasa.vue'
import AppNav from './components/AppNav.vue'
import TiangWarung from './components/TiangWarung.vue'
import LoadingScreen from './components/LoadingScreen.vue'
import SyncStatus from './components/SyncStatus.vue'
import { useAuth } from './composables/useAuth.js'
import { uncover } from './motion/curtain.js'
import { reduced } from './motion/index.js'

const route = useRoute()
const booting = ref(true)
// tirai dari halaman depan terangkat setelah halaman baru terpasang
useRouter().afterEach(() => nextTick(uncover))

// isi halaman baru muncul perlahan. Opacity lewat WAAPI: berjalan di compositor, jadi tetap mulus saat halaman
// baru sedang dipasang, dan tidak menggeser bar bawah (fixed) atau keranjang (sticky).
function masuk(el, done) {
  if (reduced()) return done()
  el.animate({ opacity: [0, 1] }, { duration: 260, easing: 'ease-out' }).onfinish = done
}
const { user, resetDemo } = useAuth()
const header = ref(null)
// tinggi header berubah-ubah (status offline, kotak cari); dipakai untuk posisi keranjang
const { height } = useElementSize(header, undefined, { box: 'border-box' })

async function reset() {
  await resetDemo()
  toast.success(tr('Data demo dikembalikan seperti semula'))
}
</script>

<template>
  <Toaster position="top-center" rich-colors />
  <LoadingScreen v-if="booting" @done="booting = false" />
  <div id="curtain" aria-hidden="true"><span v-for="i in 7" :key="i" class="curtain__strip" /></div>
  <!-- ganti bahasa memasang ulang halaman, supaya semua teks (termasuk yang dipecah animasi) ikut -->
  <RouterView v-if="route.meta.public" :key="bahasa" />
  <div v-else-if="route.matched.length" class="min-h-dvh pb-20 lg:pb-0 lg:pl-60 xl:pr-24 xl:pl-72" :style="{ '--header': `${height}px` }">
    <a class="skip-link" href="#main">{{ tr('Lewati ke isi') }}</a>
    <AppNav />
    <!-- sisi kanan warung: atap dan tiang, pasangan menu di kiri -->
    <aside class="sisi-kanan fixed inset-y-0 right-0 z-30 hidden w-24 bg-[var(--c-field)] xl:block" aria-hidden="true">
      <span class="atap-kanan" />
      <TiangWarung sisi="kanan" class="top-28!" />
    </aside>
    <header ref="header" class="sobek-bawah sticky top-0 z-20 bg-primary text-primary-content" style="--sobek: var(--c-field)">
      <div class="flex items-center justify-between gap-3 px-4 pt-3 pb-2">
        <div class="min-w-0">
          <p class="truncate text-sm opacity-90">{{ user?.demo ? tr(user.shopName) : user?.shopName }}</p>
          <h1 class="text-2xl leading-tight font-extrabold">{{ tr(route.meta.title) }}</h1>
        </div>
        <div class="flex shrink-0 items-center gap-3">
        <PilihBahasa />
        <button v-if="user?.demo" class="btn shrink-0 border-white/40 bg-white/15 text-sm text-white" @click="reset">
          <RotateCcw class="size-4" aria-hidden="true" /> <span class="max-sm:sr-only">{{ tr('Reset demo') }}</span>
        </button>
        </div>
      </div>
      <p v-if="user?.demo" class="px-4 pb-2 text-sm opacity-90">{{ tr('Mode demo: data hanya di browser ini') }}</p>
      <div id="header-tools" />
      <SyncStatus :key="user?.id" />
    </header>
    <main id="main" tabindex="-1" class="p-4 pt-8 outline-none lg:p-6 lg:pt-9">
      <RouterView v-slot="{ Component, route: r }">
        <Transition :css="false" @enter="masuk" @leave="(el, done) => done()">
          <div :key="`${r.path}-${bahasa}`"><component :is="Component" /></div>
        </Transition>
      </RouterView>
    </main>
  </div>
</template>

<style scoped>
/* atap bergaris, sejajar dengan atap di menu */
.atap-kanan {
  position: absolute; inset-inline: 0; top: 5rem; height: 0.7rem;
  background: repeating-linear-gradient(90deg, var(--c-accent) 0 1.5rem, #fff4e4 0 3rem);
}
.atap-kanan::after {
  content: ''; position: absolute; top: 100%; inset-inline: 0; height: 0.75rem;
  background:
    radial-gradient(circle at 50% 0, var(--c-accent) 0.72rem, #0000 0.75rem) 0 0 / 3rem 100%,
    radial-gradient(circle at 50% 0, #fff4e4 0.72rem, #0000 0.75rem) 1.5rem 0 / 3rem 100%;
}
</style>