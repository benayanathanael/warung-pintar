<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import { ShoppingBasket, Sparkles, WifiOff } from '@lucide/vue'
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

const MANFAAT = [
  { icon: ShoppingBasket, teks: 'Kasir sekali ketuk, langsung dari HP' },
  { icon: Sparkles, teks: 'Saran belanja: beli berapa, supaya tidak mubazir' },
  { icon: WifiOff, teks: 'Tetap jalan walau sinyal putus' },
]
const FOTO = ['roti-tawar', 'telur', 'mie', 'kopi', 'beras', 'gorengan']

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
  <main class="min-h-dvh lg:grid lg:grid-cols-2">
    <AuroraBackground class="bg-primary text-primary-content">
      <div class="mx-auto flex h-full max-w-lg flex-col justify-center gap-6 p-6 lg:p-10">
        <p class="flex items-center gap-3 text-xl font-extrabold">
          <img src="/icons/icon.svg" alt="" class="size-12 rounded-xl ring-2 ring-white/40" /> Warung Pintar
        </p>
        <h1 class="text-3xl leading-tight font-extrabold lg:text-5xl">Catat jualan, tahu berapa harus belanja.</h1>
        <ul class="hidden flex-col gap-3 sm:flex">
          <li v-for="m in MANFAAT" :key="m.teks" class="flex items-center gap-3 font-semibold">
            <span class="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/15">
              <component :is="m.icon" class="size-5" aria-hidden="true" />
            </span>
            {{ m.teks }}
          </li>
        </ul>
        <div class="hidden grid-cols-3 gap-3 lg:grid" aria-hidden="true">
          <img v-for="f in FOTO" :key="f" :src="`/produk/${f}.jpg`" alt="" class="aspect-square rounded-box object-cover shadow-lg" />
        </div>
      </div>
    </AuroraBackground>

    <div class="flex flex-col justify-center p-6">
      <div class="panel mx-auto flex w-full max-w-md flex-col gap-4 p-6">
        <h2 class="text-2xl font-extrabold">{{ daftar ? 'Daftar warung' : 'Mulai sekarang' }}</h2>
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
      </div>
    </div>
  </main>
</template>
