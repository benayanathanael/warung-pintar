<script setup>
import { nextTick, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useElementSize } from '@vueuse/core'
import { Toaster, toast } from 'vue-sonner'
import { RotateCcw } from '@lucide/vue'
import AppNav from './components/AppNav.vue'
import SyncStatus from './components/SyncStatus.vue'
import { useAuth } from './composables/useAuth.js'
import { uncover } from './motion/curtain.js'
import { gsap, reduced } from './motion/index.js'

const route = useRoute()
// tirai dari halaman depan terangkat setelah halaman baru terpasang
useRouter().afterEach(() => nextTick(uncover))

// isi halaman baru terurai dari atas, seperti renteng yang dibuka gulungannya.
// clip-path, bukan transform, supaya bar bawah (fixed) dan keranjang (sticky) tidak ikut bergeser.
function masuk(el, done) {
  if (reduced()) return done()
  gsap.fromTo(el, { clipPath: 'inset(0% 0% 100% 0%)', autoAlpha: 0.4 }, { clipPath: 'inset(0% 0% 0% 0%)', autoAlpha: 1, duration: 0.45, ease: 'power3.out', clearProps: 'clipPath,opacity,visibility', onComplete: done })
}
const { user, resetDemo } = useAuth()
const header = ref(null)
// tinggi header berubah-ubah (status offline, kotak cari); dipakai untuk posisi keranjang
const { height } = useElementSize(header, undefined, { box: 'border-box' })

async function reset() {
  await resetDemo()
  toast.success('Data demo dikembalikan seperti semula')
}
</script>

<template>
  <Toaster position="top-center" rich-colors />
  <div id="curtain" aria-hidden="true"><span v-for="i in 7" :key="i" class="curtain__strip" /></div>
  <RouterView v-if="route.meta.public" />
  <div v-else-if="route.matched.length" class="min-h-dvh pb-20 lg:pb-0 lg:pl-60" :style="{ '--header': `${height}px` }">
    <a class="skip-link" href="#main">Lewati ke isi</a>
    <AppNav />
    <header ref="header" class="sobek-bawah sticky top-0 z-20 bg-primary text-primary-content" style="--sobek: var(--c-field)">
      <div class="flex items-center justify-between gap-3 px-4 pt-3 pb-2">
        <div class="min-w-0">
          <p class="truncate text-sm opacity-90">{{ user?.shopName }}</p>
          <h1 class="text-2xl leading-tight font-extrabold">{{ route.meta.title }}</h1>
        </div>
        <button v-if="user?.demo" class="btn shrink-0 border-white/40 bg-white/15 text-sm text-white" @click="reset">
          <RotateCcw class="size-4" aria-hidden="true" /> Reset demo
        </button>
      </div>
      <p v-if="user?.demo" class="px-4 pb-2 text-sm opacity-90">Mode demo: data hanya di browser ini</p>
      <div id="header-tools" />
      <SyncStatus :key="user?.id" />
    </header>
    <main id="main" tabindex="-1" class="p-4 pt-8 outline-none lg:p-6 lg:pt-9">
      <RouterView v-slot="{ Component, route: r }">
        <Transition :css="false" @enter="masuk" @leave="(el, done) => done()">
          <div :key="r.path"><component :is="Component" /></div>
        </Transition>
      </RouterView>
    </main>
  </div>
</template>
