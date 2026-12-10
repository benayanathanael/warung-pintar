<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import { useElementSize } from '@vueuse/core'
import { Toaster, toast } from 'vue-sonner'
import { RotateCcw } from '@lucide/vue'
import AppNav from './components/AppNav.vue'
import SyncStatus from './components/SyncStatus.vue'
import { useAuth } from './composables/useAuth.js'

const route = useRoute()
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
  <RouterView v-if="route.meta.public" />
  <div v-else class="min-h-dvh pb-20 lg:pb-0 lg:pl-60" :style="{ '--header': `${height}px` }">
    <AppNav />
    <header ref="header" class="sticky top-0 z-20 bg-primary text-primary-content shadow-md">
      <div class="flex items-center justify-between gap-3 px-4 pt-3 pb-2">
        <div class="min-w-0">
          <p class="truncate text-sm opacity-90">{{ user?.shopName }}</p>
          <h1 class="text-2xl leading-tight font-extrabold">{{ route.meta.title }}</h1>
        </div>
        <button v-if="user?.demo" class="btn shrink-0 border-white/40 bg-white/15 text-sm text-white" @click="reset">
          <RotateCcw class="size-4" aria-hidden="true" /> Reset demo
        </button>
      </div>
      <p v-if="user?.demo" class="px-4 pb-2 text-sm opacity-90">Mode Demo — data hanya di browser ini</p>
      <div id="header-tools" />
      <SyncStatus :key="user?.id" />
    </header>
    <main class="p-4 lg:p-6">
      <RouterView />
    </main>
  </div>
</template>
