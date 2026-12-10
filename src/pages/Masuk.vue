<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import { useAuth } from '../composables/useAuth.js'

const router = useRouter()
const { startDemo } = useAuth()
const loading = ref(false)

async function demo() {
  loading.value = true
  try {
    await startDemo()
    router.push('/')
  } catch (e) {
    console.error(e)
    toast.error('Demo gagal dibuka. Coba muat ulang halaman.')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <main class="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 p-6">
    <header class="text-center">
      <img src="/emoji/toko.png" alt="" class="mx-auto size-28" />
      <h1 class="mt-2 text-3xl font-extrabold">Warung Pintar</h1>
      <p class="mt-1 text-base-content/70">Catat jualan, tahu berapa harus belanja.</p>
    </header>
    <button class="btn btn-primary btn-lg w-full" :disabled="loading" @click="demo">
      <span v-if="loading" class="loading loading-spinner" /> Coba Demo
    </button>
    <p class="text-center text-sm text-base-content/70">Tanpa daftar. Data contoh hanya disimpan di browser ini.</p>
  </main>
</template>
