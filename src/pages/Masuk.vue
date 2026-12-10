<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import AuroraBackground from '../components/AuroraBackground.vue'
import { useAuth } from '../composables/useAuth.js'
import { supabase } from '../lib/supabase.js'

const router = useRouter()
const { startDemo, signIn, signUp } = useAuth()
const loading = ref('')
const daftar = ref(false)
const shopName = ref('')
const email = ref('')
const password = ref('')
const error = ref('')

async function demo() {
  loading.value = 'demo'
  try {
    await startDemo()
    await router.push('/')
    if (!localStorage.getItem('wp-tour')) (await import('../lib/tour.js')).startTour(router)
  } catch (e) {
    console.error(e)
    toast.error('Demo gagal dibuka. Coba muat ulang halaman.')
  } finally {
    loading.value = ''
  }
}

async function kirim() {
  loading.value = 'akun'
  error.value = ''
  try {
    if (!daftar.value) await signIn(email.value, password.value)
    else if (!(await signUp(shopName.value.trim(), email.value, password.value))) {
      toast.success('Akun dibuat. Cek email untuk konfirmasi, lalu masuk.')
      daftar.value = false
      return
    }
    router.push('/')
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = ''
  }
}
</script>

<template>
  <AuroraBackground>
  <main class="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-5 p-6">
    <header class="text-center">
      <img src="/emoji/toko.png" alt="" class="mx-auto size-24" />
      <h1 class="mt-2 text-3xl font-extrabold">Warung Pintar</h1>
      <p class="mt-1 text-base-content/70">Catat jualan, tahu berapa harus belanja.</p>
    </header>

    <button class="btn btn-primary btn-lg w-full" :disabled="!!loading" @click="demo">
      <span v-if="loading === 'demo'" class="loading loading-spinner" /> Coba Demo
    </button>
    <p class="text-center text-sm text-base-content/70">Tanpa daftar. Data contoh hanya disimpan di browser ini.</p>

    <template v-if="supabase">
      <div class="divider my-0">atau</div>
      <form class="flex flex-col gap-3" @submit.prevent="kirim">
        <label v-if="daftar" class="flex flex-col gap-1">
          <span class="font-semibold">Nama warung</span>
          <input v-model="shopName" class="input w-full" required maxlength="60" autocomplete="organization" />
        </label>
        <label class="flex flex-col gap-1">
          <span class="font-semibold">Email</span>
          <input v-model="email" type="email" class="input w-full" required autocomplete="email" />
        </label>
        <label class="flex flex-col gap-1">
          <span class="font-semibold">Kata sandi</span>
          <input v-model="password" type="password" class="input w-full" required minlength="6" :autocomplete="daftar ? 'new-password' : 'current-password'" />
        </label>
        <p v-if="error" role="alert" class="text-error">{{ error }}</p>
        <button class="btn btn-lg" :disabled="!!loading">
          <span v-if="loading === 'akun'" class="loading loading-spinner" /> {{ daftar ? 'Daftar' : 'Masuk' }}
        </button>
        <button type="button" class="btn btn-link" @click="((daftar = !daftar), (error = ''))">
          {{ daftar ? 'Sudah punya akun? Masuk' : 'Belum punya akun? Daftar' }}
        </button>
      </form>
    </template>
  </main>
  </AuroraBackground>
</template>
