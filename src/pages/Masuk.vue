<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import Renteng from '../components/Renteng.vue'
import { useAuth } from '../composables/useAuth.js'
import { supabase } from '../lib/supabase.js'
import { cover, uncover } from '../motion/curtain.js'
import { gsap, ScrollTrigger, ease, initFill, initReveals, reduced, smoothScroll } from '../motion/index.js'

const router = useRouter()
const { startDemo, signIn, signUp } = useAuth()
const loading = ref('')
const daftar = ref(false)
const shopName = ref('')
const email = ref('')
const password = ref('')
const error = ref('')

// Harga sama dengan data demo (src/lib/demo.js).
const ITEM = {
  kopi: { key: 'kopi', name: 'Kopi sachet', short: 'Kopi', foil: '#3b2416', ink: '#fff', price: 'Rp2.000' },
  teh: { key: 'teh', name: 'Teh celup', short: 'Teh', foil: '#166534', ink: '#fff', price: 'Rp7.000' },
  mie: { key: 'mie', name: 'Mie instan goreng', short: 'Mie', foil: '#facc15', ink: '#1f1a17', price: 'Rp3.500' },
  susu: { key: 'susu', name: 'Susu kotak', short: 'Susu', foil: '#1d4ed8', ink: '#fff', price: 'Rp6.500' },
  gula: { key: 'gula', name: 'Gula 1 kg', short: 'Gula', foil: '#f5f5f4', ink: '#1f1a17', price: 'Rp17.000' },
}
// panjang tiap renteng berbeda; di HP hanya 5 pertama yang tampil
const RAK = [
  ['kopi', 3],
  ['mie', 2],
  ['teh', 4],
  ['susu', 3],
  ['gula', 2],
  ['kopi', 4],
  ['teh', 2],
  ['mie', 3],
  ['susu', 4],
]
const rak = ref([])
const status = ref('')

function terjual(i, left) {
  const [key, awal] = RAK[i]
  const { name } = ITEM[key]
  if (left > 2) status.value = `${name} terjual satu. Sisa ${left}.`
  else if (left > 0) status.value = `${name} tinggal ${left}. Saatnya belanja sebelum habis.`
  else {
    status.value = `${name} habis. Renteng diisi lagi.`
    setTimeout(() => rak.value[i]?.setCount(awal), 900)
  }
}

// Cerita "cara kerja": satu variabel p (0..1) menggerakkan renteng, angka, label, grafik, dan cap.
const STOK_AWAL = 8
const LAKU = 4 // per hari, rata-rata kopi sachet di data demo
const cerita = ref(null)
const besar = ref(null)
const p = ref(reduced() ? 0.7 : 0)
const stok = computed(() => (p.value < 0.6 ? Math.round(STOK_AWAL - 6 * (p.value / 0.6)) : p.value < 0.86 ? 2 : STOK_AWAL))
const bab = computed(() => (p.value < 0.3 ? 0 : p.value < 0.6 ? 1 : 2))
const HARI = [['Sen', 3], ['Sel', 3], ['Rab', 4], ['Kam', 3], ['Jum', 4], ['Sab', 7], ['Min', 5]]

const BEDA = [
  ['Tanpa sinyal', 'Semua data disimpan di HP. Begitu sinyal kembali, data dikirim ke akun warung.'],
  ['Diukur, bukan ditebak', 'Tiap saran diuji ke penjualan 7 hari terakhir. Hasil ketepatannya tampil di halaman Stok.'],
  ['Barang mudah basi', 'Roti dan gorengan diberi batas beli sesuai umur simpannya. Yang terbuang dicatat di Dasbor.'],
  ['Belanja lewat WhatsApp', 'Daftar belanja disusun otomatis, lalu dibagikan lewat WhatsApp dengan satu ketukan.'],
]

async function masukKe(path, kerja) {
  await cover()
  try {
    await kerja()
    await router.push(path)
  } catch (e) {
    uncover()
    throw e
  }
}

async function demo() {
  loading.value = 'demo'
  try {
    await masukKe('/', startDemo)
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
    if (!daftar.value) await masukKe('/', () => signIn(email.value, password.value))
    else if (!(await signUp(shopName.value.trim(), email.value, password.value))) {
      toast.success('Akun dibuat. Cek email untuk konfirmasi, lalu masuk.')
      daftar.value = false
    } else router.push('/')
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = ''
  }
}

const page = ref(null)
let ctx
let offScroll = () => {}
let offFill = () => {}
onMounted(() => {
  document.documentElement.classList.toggle('motion', !reduced())
  offScroll = smoothScroll()
  offFill = initFill(page.value)
  ctx = gsap.context(() => {
    const intro = initReveals(page.value)
    if (!reduced()) {
      intro.add(gsap.from('[data-strip]', { yPercent: -110, duration: 1.3, stagger: 0.07, ease: 'back.out(1.3)', onComplete: () => dispatchEvent(new Event('resize')) }), 0)
      intro.add(gsap.from('[data-tali]', { scaleX: 0, transformOrigin: '0% 50%', duration: 1, ease: ease.out }), 0)
      ScrollTrigger.create({
        trigger: cerita.value,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (s) => {
          p.value = s.progress
          besar.value?.setCount(stok.value)
        },
      })
    } else besar.value?.setCount(stok.value)
    intro.play()
  }, page.value)
})
onBeforeUnmount(() => {
  ctx?.revert()
  offFill()
  offScroll()
})

</script>

<template>
  <div ref="page" class="bg-[var(--c-paper)] text-[var(--c-ink)]">
    <a class="skip-link" href="#main">Lewati ke isi</a>

    <!-- 1. Poster: dinding warung -->
    <header class="relative grid min-h-svh grid-rows-[auto_1fr_auto] overflow-clip bg-[var(--c-field)] px-[var(--gutter)] pb-[var(--gutter)] text-white">
      <nav class="relative z-10 flex items-center justify-between gap-4 py-4" aria-label="Utama">
        <a href="/masuk" class="group flex items-center gap-2 py-1 font-extrabold whitespace-nowrap">
          <img src="/icons/icon.svg" alt="" width="36" height="36" class="size-9 origin-top rounded-lg ring-2 ring-white/40 transition-[rotate] duration-500 ease-[cubic-bezier(0.3,1.8,0.5,1)] group-hover:-rotate-12 group-focus-visible:-rotate-12" /> Warung Pintar
        </a>
        <div class="flex items-center gap-3 text-sm font-semibold whitespace-nowrap sm:gap-5">
          <a href="#cara" class="draw hidden py-1 sm:inline">Cara kerja</a>
          <a href="#akun" class="draw py-1">Masuk</a>
          <button data-fill class="rounded-full bg-white px-4 py-2 text-[var(--c-field)] [--fill:var(--c-ink)]" :disabled="!!loading" @click="demo">
            <span class="fill" aria-hidden="true" />Coba demo
          </button>
        </div>
      </nav>

      <!-- tali dan renteng -->
      <div class="pointer-events-none absolute inset-x-0 top-[4.75rem] sm:top-[5.25rem]" aria-hidden="true">
        <span data-tali class="block h-[3px] bg-[#3b2416]/70 shadow-[0_2px_2px_rgb(0_0_0/0.2)]" />
      </div>
      <ul class="rak relative z-[1] mt-1 flex justify-between gap-2 self-start sm:mt-2 lg:px-[2vw]" aria-label="Renteng contoh, pilih untuk menjual satu">
        <li v-for="([key, n], i) in RAK" :key="i" data-strip :class="{ 'max-sm:hidden': i >= 5, 'max-lg:hidden': i >= 7 }">
          <button class="block cursor-pointer rounded-md" @click="rak[i].tear()">
            <span class="sr-only">Jual satu {{ ITEM[key].name }}</span>
            <Renteng :ref="(el) => (rak[i] = el)" :item="ITEM[key]" :count="n" :phase="i * 1.7" @tear="(left) => terjual(i, left)" />
          </button>
        </li>
      </ul>

      <div id="main" tabindex="-1" class="outline-none"></div>
      <div class="relative z-[2] grid gap-6 lg:grid-cols-12 lg:items-end">
        <div class="lg:col-span-7">
          <h1 class="display text-[length:var(--t-xl)] lg:-ml-[0.05em]" data-split="lines" data-intro>Tahu barang habis sebelum habis.</h1>
          <p class="mt-5 max-w-xl text-lg text-white">
            Kasir HP untuk warung. Tiap jualan tercatat, lalu Warung Pintar memberi tahu barang apa yang perlu dibeli, berapa banyak,
            dan kapan.
          </p>
        </div>
        <div class="flex flex-col gap-3 lg:col-span-5 lg:items-end lg:text-right" data-reveal data-intro data-delay="0.5">
          <button
            data-fill
            class="min-h-14 cursor-pointer rounded-full bg-white px-8 text-xl font-extrabold text-[var(--c-field)] [--fill:var(--c-ink)] active:scale-[0.97]"
            :disabled="!!loading"
            @click="demo"
          >
            <span class="fill" aria-hidden="true" />{{ loading === 'demo' ? 'Membuka…' : 'Coba demo' }}
          </button>
          <p class="text-sm text-white">Tanpa daftar. Coba jual satu sachet di atas dulu.</p>
          <p class="min-h-6 text-sm font-semibold" role="status">{{ status }}</p>
        </div>
      </div>
    </header>

    <main>
      <!-- 2. Cara kerja: panggung lengket, satu variabel menggerakkan semuanya -->
      <section id="cara" ref="cerita" class="relative grid lg:h-[320svh] lg:grid-cols-12" aria-labelledby="cara-judul">
        <h2 id="cara-judul" class="sr-only">Cara kerja</h2>
        <div
          class="sticky top-0 z-[1] flex h-[62svh] items-start justify-center gap-6 bg-[var(--c-paper)] px-[var(--gutter)] pt-6 lg:col-span-7 lg:h-svh lg:items-center lg:pt-0"
        >
          <div class="cerita-renteng shrink-0 self-start pt-2 lg:pt-[4svh]" aria-hidden="true">
            <Renteng ref="besar" :item="ITEM.kopi" :count="STOK_AWAL" size="lg" :phase="0.6" />
          </div>
          <div class="panel flex w-full max-w-sm flex-col gap-3 p-4 lg:p-6" role="img" :aria-label="`Contoh: kopi sachet, stok ${stok}`">
            <p class="text-sm font-semibold text-[var(--c-muted)]">Kopi sachet</p>
            <p class="display tabular text-6xl lg:text-[length:var(--t-xl)]">{{ stok }}</p>
            <span class="badge font-semibold" :class="stok > 4 ? 'badge-success' : 'badge-warning'">{{ stok > 4 ? 'Aman' : 'Segera habis' }}</span>
            <p class="text-sm">Laku ±{{ LAKU }}/hari · habis ±{{ Math.max(0, Math.round(stok / LAKU)) }} hari lagi</p>
            <div class="flex h-16 items-end gap-1.5" :class="{ 'is-on': bab >= 1 }">
              <span v-for="([d, v], i) in HARI" :key="d" class="bar flex flex-1 flex-col items-center gap-1" :style="{ '--v': v / 7, '--i': i }">
                <span class="bar__fill w-full rounded-t" :class="d === 'Sab' ? 'bg-[var(--c-field)]' : 'bg-[var(--c-ink)]/25'" />
                <span class="text-[0.6rem] font-semibold text-[var(--c-muted)]">{{ d }}</span>
              </span>
            </div>
            <p class="cap rounded-lg bg-[var(--c-accent)] p-2 text-center font-extrabold" :class="{ 'is-on': bab >= 2 }">Beli 20 sebelum Sabtu</p>
          </div>
        </div>

        <ol class="relative flex flex-col px-[var(--gutter)] lg:col-span-5">
          <li
            v-for="(b, i) in [
              ['Catat', 'Setiap ketukan di kasir menyobek satu sachet.', 'Jualan tercatat di HP saat itu juga, tanpa buku dan tanpa internet. Stok berkurang sendiri.'],
              ['Hitung', 'Warung Pintar menghitung seberapa cepat barang laku.', 'Rata-rata harian diperbarui setiap hari. Hari ramai seperti Sabtu dihitung tersendiri.'],
              ['Saran', 'Sebelum renteng kosong, kamu sudah tahu harus beli berapa.', 'Sarannya menyebut jumlah dan alasannya. Barang cepat basi diberi batas supaya tidak terbuang.'],
            ]"
            :key="b[0]"
            class="bab flex min-h-[70svh] flex-col justify-center gap-4 py-10 lg:min-h-svh"
            :class="{ 'is-on': bab === i }"
          >
            <p class="text-sm font-bold text-[var(--c-field)] tabular">{{ i + 1 }} / 3 · {{ b[0] }}</p>
            <h3 class="display text-[length:var(--t-l)]">{{ b[1] }}</h3>
            <p class="max-w-md text-lg text-[var(--c-muted)]">{{ b[2] }}</p>
          </li>
        </ol>
      </section>

      <!-- 3. Daftar: kenapa untuk warung -->
      <section class="bg-[var(--c-ink)] px-[var(--gutter)] py-24 text-white lg:py-32" aria-labelledby="beda-judul">
        <h2 id="beda-judul" class="display max-w-4xl text-[length:var(--t-xl)]" data-split="lines">Dibuat untuk warung, bukan untuk kantor.</h2>
        <ul class="mt-14 border-t border-white/20">
          <li v-for="[judul, isiBeda] in BEDA" :key="judul" class="grid gap-2 border-b border-white/20 py-7 lg:grid-cols-12 lg:gap-6" data-reveal>
            <h3 class="text-[length:var(--t-l)] leading-tight font-extrabold tracking-tight lg:col-span-6">{{ judul }}</h3>
            <p class="max-w-xl text-lg text-white/75 lg:col-span-6">{{ isiBeda }}</p>
          </li>
        </ul>
      </section>

      <!-- 4. Penutup -->
      <section id="akun" class="grid gap-12 px-[var(--gutter)] py-24 lg:grid-cols-12 lg:py-32" aria-labelledby="akun-judul">
        <div class="flex flex-col items-start gap-8 lg:col-span-7">
          <h2 id="akun-judul" class="display text-[length:var(--t-mega)]" data-split="lines">Coba dulu, daftar nanti.</h2>
          <button
            data-fill
            class="min-h-20 cursor-pointer rounded-full bg-[var(--c-field)] px-12 text-[length:var(--t-l)] font-extrabold text-white [--fill:var(--c-ink)] active:scale-[0.97]"
            :disabled="!!loading"
            @click="demo"
          >
            <span class="fill" aria-hidden="true" />{{ loading === 'demo' ? 'Membuka…' : 'Coba demo' }}
          </button>
          <p class="text-[var(--c-muted)]">Data contoh 8 minggu, disimpan di browser ini saja.</p>
        </div>

        <div v-if="supabase" class="panel flex flex-col gap-4 self-end p-6 lg:col-span-5">
          <h3 class="text-2xl font-extrabold">{{ daftar ? 'Daftar warung' : 'Masuk ke warungmu' }}</h3>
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
            <button class="btn btn-lg btn-neutral" :disabled="!!loading">
              <span v-if="loading === 'akun'" class="loading loading-spinner" /> {{ daftar ? 'Daftar' : 'Masuk' }}
            </button>
            <button type="button" class="ink-link cursor-pointer self-center py-2" @click="((daftar = !daftar), (error = ''))">
              {{ daftar ? 'Sudah punya akun? Masuk' : 'Belum punya akun? Daftar' }}
            </button>
          </form>
        </div>
        <!-- tanpa Supabase (mode demo saja): renteng penutup di tempat form -->
        <div v-else class="relative hidden min-h-96 justify-center gap-[8%] self-stretch lg:col-span-5 lg:flex" aria-hidden="true">
          <span class="absolute inset-x-0 top-0 h-[3px] bg-[var(--c-ink)]/60" />
          <Renteng v-for="([key, n], i) in [['susu', 3], ['kopi', 4], ['mie', 2]]" :key="i" :item="ITEM[key]" :count="n" :phase="i * 2.3" />
        </div>
      </section>
    </main>

    <footer class="flex flex-col gap-2 border-t border-[var(--c-line)] px-[var(--gutter)] py-8 text-sm text-[var(--c-muted)] sm:flex-row sm:justify-between">
      <p class="font-extrabold text-[var(--c-ink)]">Warung Pintar</p>
      <p>
        Foto produk dari Wikimedia Commons (<a href="/produk/CREDITS.md" class="ink-link inline-block py-1">kredit</a>). Huruf Plus Jakarta Sans.
      </p>
    </footer>
  </div>
</template>

<style scoped>
/* ukuran sachet hero mengikuti layar: renteng terpanjang (4) selalu berakhir di atas judul */
.rak :deep(.renteng) { --w: min(calc(15svh * 0.78), 17vw, 7rem); --h: calc(var(--w) * 1.28); --clip: 1.5rem; }
/* 8 sachet harus muat di panggung lengket */
.cerita-renteng :deep(.renteng) { --h: min(8rem, calc((62svh - 4rem) / 8)); --w: calc(var(--h) * 0.8); }
@media (min-width: 1024px) {
  .cerita-renteng :deep(.renteng) { --h: min(8rem, calc((100svh - 8rem) / 8)); }
}
.bab { opacity: 0.35; transition: opacity 0.5s; }
.bab.is-on { opacity: 1; }
.bar__fill { height: calc(var(--v) * 3rem); scale: 1 0; transform-origin: bottom; transition: scale 0.6s cubic-bezier(0.16, 1, 0.3, 1) calc(var(--i) * 40ms); }
.is-on .bar__fill { scale: 1 1; }
.cap { opacity: 0; scale: 1.6; rotate: -10deg; transition: opacity 0.2s, scale 0.45s cubic-bezier(0.3, 1.8, 0.5, 1), rotate 0.45s; }
.cap.is-on { opacity: 1; scale: 1; rotate: -3deg; }
@media (prefers-reduced-motion: reduce) {
  .bab { opacity: 1; }
}
</style>
