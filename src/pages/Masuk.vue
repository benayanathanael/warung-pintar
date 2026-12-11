<script setup>
import { tr } from '../lib/i18n.js'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import PilihBahasa from '../components/PilihBahasa.vue'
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
  kopi: { key: 'kopi', name: tr('Kopi sachet'), short: tr('Kopi'), foil: 'var(--c-accent)', ink: '#fff', price: 'Rp2.000' },
  teh: { key: 'teh', name: tr('Teh celup'), short: tr('Teh'), foil: 'var(--c-daun)', ink: '#fff', price: 'Rp7.000' },
  mie: { key: 'mie', name: tr('Mie instan goreng'), short: tr('Mie'), foil: 'var(--c-paper)', ink: 'var(--c-ink)', price: 'Rp3.500' },
  susu: { key: 'susu', name: tr('Susu kotak'), short: tr('Susu'), foil: 'var(--c-accent)', ink: '#fff', price: 'Rp6.500' },
  roti: { key: 'roti-manis', name: tr('Roti manis'), short: tr('Roti'), foil: 'var(--c-paper)', ink: 'var(--c-ink)', price: 'Rp3.000' },
}
// 5 pertama (yang tampil di HP) paling panjang 3 karena judul ada di bawahnya; sisanya boleh lebih
const RAK = [
  ['kopi', 2],
  ['mie', 3],
  ['teh', 2],
  ['susu', 3],
  ['roti', 1],
  ['kopi', 4],
  ['teh', 3],
  ['mie', 2],
  ['susu', 3],
]
const rak = ref([])
const status = ref('')
// label merah di ujung renteng: ajakan awal, lalu sisa stok setelah disobek
const tanda = ref({ i: 4, left: 1, teks: tr('Sobek aku!') })

function terjual(i, left) {
  const [key, awal] = RAK[i]
  const { name } = ITEM[key]
  tanda.value = { i, left, teks: left ? tr('Sisa {n}', { n: left }) : tr('Habis!') }
  if (left > 2) status.value = tr('{nama} terjual satu. Sisa {n}.', { nama: name, n: left })
  else if (left > 0) status.value = tr('{nama} tinggal {n}. Saatnya belanja sebelum habis.', { nama: name, n: left })
  else {
    status.value = tr('{nama} habis. Renteng diisi lagi.', { nama: name })
    setTimeout(() => {
      rak.value[i]?.setCount(awal)
      if (tanda.value.i === i) tanda.value = { i: -1 }
    }, 1200)
  }
}

// Cerita "cara kerja": satu variabel p (0..1) menggerakkan renteng, angka, label, grafik, dan cap.
// Urutannya: 8 turun ke 2, saran "Beli 6" muncul, lalu belanja dan stok kembali 8.
const STOK_AWAL = 8
const LAKU = 4 // per hari, rata-rata kopi sachet di data demo
const cerita = ref(null)
const besar = ref(null)
const p = ref(reduced() ? 0.7 : 0)
const stok = computed(() => (p.value < 0.6 ? Math.round(STOK_AWAL - 6 * (p.value / 0.6)) : p.value < 0.9 ? 2 : STOK_AWAL))
const belanja = computed(() => p.value >= 0.9)
const bab = computed(() => (p.value < 0.3 ? 0 : p.value < 0.6 ? 1 : 2))
const HARI = [['Sen', 3], ['Sel', 3], ['Rab', 4], ['Kam', 3], ['Jum', 4], ['Sab', 7], ['Min', 5]]

const BEDA = [
  // tiap baris menggantung satu bungkus di garisnya
  [{ key: 'kopi', short: tr('Offline'), foil: 'var(--c-accent)', ink: '#fff', price: tr('Tetap jalan') }, tr('Tanpa sinyal'), tr('Semua data disimpan di perangkat ini dulu. Begitu sinyal kembali, data dikirim ke akun warung.')],
  [{ key: 'teh', short: tr('Akurat'), foil: 'var(--c-paper)', ink: 'var(--c-ink)', price: tr('7 hari') }, tr('Diukur, bukan ditebak'), tr('Tiap saran diuji ke penjualan 7 hari terakhir. Hasil ketepatannya tampil di halaman Stok.')],
  [{ key: 'roti-tawar', short: tr('Segar'), foil: 'var(--c-daun)', ink: '#fff', price: tr('Maks 3 hari') }, tr('Barang mudah basi'), tr('Roti dan gorengan diberi batas beli sesuai umur simpannya. Yang terbuang dicatat di Dasbor.')],
  [{ key: 'telur', short: tr('Belanja'), foil: 'var(--c-accent)', ink: '#fff', price: 'WhatsApp' }, tr('Belanja lewat WhatsApp'), tr('Daftar belanja disusun otomatis, lalu dibagikan lewat WhatsApp dengan satu ketukan.')],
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
    toast.error(tr('Demo gagal dibuka. Coba muat ulang halaman.'))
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
      toast.success(tr('Akun dibuat. Cek email untuk konfirmasi, lalu masuk.'))
      daftar.value = false
    } else router.push('/')
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = ''
  }
}

const page = ref(null)
const hero = ref(null)
const penutup = ref(null)
const ikut = ref(false)
let io
let ctx
let offScroll = () => {}
let offFill = () => {}
onMounted(() => {
  document.documentElement.classList.toggle('motion', !reduced())
  offScroll = smoothScroll()
  offFill = initFill(page.value)
  const tampak = new Map()
  io = new IntersectionObserver((es) => {
    es.forEach((e) => tampak.set(e.target, e.isIntersecting))
    ikut.value = ![...tampak.values()].some(Boolean)
  })
  io.observe(hero.value)
  io.observe(penutup.value)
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
  io?.disconnect()
  ctx?.revert()
  offFill()
  offScroll()
})

</script>

<template>
  <div ref="page" class="bg-[var(--c-paper)] text-[var(--c-ink)]">
    <a class="skip-link" href="#main">{{ tr('Lewati ke isi') }}</a>

    <!-- 1. Poster: dinding warung -->
    <header ref="hero" class="relative grid min-h-svh grid-rows-[auto_1fr_auto] overflow-clip bg-[var(--c-field)] px-[var(--gutter)] pb-[var(--gutter)] text-[var(--c-paper)]">
      <nav class="relative z-10 flex items-center justify-between gap-4 py-4" :aria-label="tr('Utama')">
        <a href="/masuk" class="group flex items-center gap-2 py-1 font-extrabold whitespace-nowrap">
          <img src="/icons/icon.svg" alt="" width="36" height="36" class="size-9 origin-top transition-[rotate] duration-500 ease-[cubic-bezier(0.3,1.8,0.5,1)] group-hover:-rotate-6 group-focus-visible:-rotate-6" /> StockWise
        </a>
        <div class="flex items-center gap-3 text-sm font-semibold whitespace-nowrap sm:gap-5">
          <PilihBahasa />
          <a href="#cara" class="draw hidden py-1 sm:inline">{{ tr('Cara kerja') }}</a>
          <a v-if="supabase" href="#masuk" class="draw py-1">{{ tr('Masuk') }}</a>
          <button data-fill class="rounded-full bg-[var(--c-paper)] px-4 max-sm:hidden py-2 text-[1.05rem] font-extrabold text-[var(--c-field)] [--fill:var(--c-accent)]" :disabled="!!loading" @click="demo">
            <span class="fill" aria-hidden="true" />{{ tr('Coba demo') }}
          </button>
        </div>
      </nav>

      <!-- tali dan renteng -->
      <div class="pointer-events-none absolute inset-x-0 top-[4.75rem] sm:top-[5.25rem]" aria-hidden="true">
        <span data-tali class="block h-[3px] bg-[var(--c-paper)]/45 shadow-[0_2px_2px_rgb(0_0_0/0.2)]" />
      </div>
      <ul class="rak relative z-[1] mt-1 flex justify-between gap-2 self-start sm:mt-2 lg:px-[2vw]" :aria-label="tr('Renteng contoh, pilih untuk menjual satu')">
        <li v-for="([key, n], i) in RAK" :key="i" data-strip class="relative" :class="{ 'z-[2]': tanda.i === i, 'max-sm:hidden': i >= 5, 'max-lg:hidden': i >= 7 }">
          <button class="block cursor-pointer rounded-md" @click="rak[i].tear()">
            <span class="sr-only">{{ tr('Jual satu {nama} dari renteng {n}', { nama: ITEM[key].name, n: i + 1 }) }}</span>
            <Renteng :ref="(el) => (rak[i] = el)" :item="ITEM[key]" :count="n" :phase="i * 1.7" @tear="(left) => terjual(i, left)" />
          </button>
          <span v-if="tanda.i === i" :key="tanda.teks" class="tanda" :style="{ '--sisa': tanda.left }" aria-hidden="true">{{ tanda.teks }}</span>
        </li>
      </ul>

      <div id="main" tabindex="-1" class="outline-none"></div>
      <div class="relative z-[2] grid gap-6 lg:grid-cols-12 lg:items-end">
        <div class="lg:col-span-7">
          <h1 class="display text-[length:var(--t-xl)] lg:-ml-[0.05em]" data-split="lines" data-intro>{{ tr('Tahu barang habis sebelum habis.') }}</h1>
          <p class="mt-5 max-w-2xl text-lg">
            {{ tr('Kasir web untuk warung. Tiap jualan tercatat, lalu StockWise memberi tahu barang apa yang perlu dibeli, berapa banyak, dan kapan.') }}
          </p>
        </div>
        <div class="flex flex-col gap-3 lg:col-span-5 lg:items-end lg:text-right" data-reveal data-intro data-delay="0.5">
          <button
            data-fill
            class="min-h-14 cursor-pointer rounded-full bg-[var(--c-accent)] px-8 text-xl font-extrabold text-white [--fill:var(--c-paper)] [--fill-ink:var(--c-ink)] active:scale-[0.97]"
            :disabled="!!loading"
            @click="demo"
          >
            <span class="fill" aria-hidden="true" />{{ loading === 'demo' ? tr('Membuka…') : tr('Coba demo') }}
          </button>
          <p class="text-sm">{{ tr('Tanpa daftar. Coba jual satu sachet di atas dulu.') }}</p>
          <p class="min-h-6 text-sm font-semibold" role="status">{{ status }}</p>
        </div>
      </div>
    </header>

    <main class="relative">
      <!-- 2. Cara kerja: panggung lengket, satu variabel menggerakkan semuanya -->
      <section id="cara" ref="cerita" class="cerita sobek-hero relative lg:grid lg:grid-cols-12" aria-labelledby="cara-judul">
        <h2 id="cara-judul" class="sr-only">{{ tr('Cara kerja') }}</h2>
        <div
          class="sticky top-0 z-[1] stage flex h-[56svh] items-start overflow-x-clip justify-center gap-6 bg-[var(--c-paper)] px-[var(--gutter)] pt-6 lg:col-span-7 lg:h-svh lg:items-center lg:pt-0"
        >
          <div class="cerita-renteng ml-3 shrink-0 self-start pt-2 lg:ml-0 lg:pt-[4svh]" aria-hidden="true">
            <Renteng ref="besar" :item="ITEM.kopi" :count="STOK_AWAL" size="lg" :phase="0.6" />
          </div>
          <div class="flex w-full max-w-md flex-col gap-3 lg:gap-6" role="img" :aria-label="tr('Contoh: kopi sachet, stok {n}', { n: stok })">
            <!-- angka stok sebagai poster: memerah saat hampir habis, membal tiap berubah -->
            <p :key="stok" class="angka display tabular" :class="{ 'is-kritis': stok <= 4 }">{{ stok }}</p>
            <div class="panel flex flex-col gap-3 p-4 lg:p-6">
            <p class="text-sm font-semibold text-[var(--c-muted)]">{{ tr('Kopi sachet') }}</p>
            <span class="badge font-semibold" :class="stok > 4 ? 'badge-success' : 'badge-warning'">{{ stok > 4 ? tr('Aman') : tr('Segera habis') }}</span>
            <p class="text-sm">{{ tr('Laku ±{n}/hari · habis ±{hari} hari lagi', { n: LAKU, hari: Math.max(1, Math.round(stok / LAKU)) }) }}</p>
            <div class="flex h-[5.4rem] items-end gap-1" :class="{ 'is-on': bab >= 1 }">
              <!-- satu sachet kecil = satu terjual; samar sampai bab Hitung -->
              <span v-for="([d, v], i) in HARI" :key="d" class="flex flex-1 flex-col items-center gap-1" :style="{ '--i': i }">
                <span class="flex w-full flex-col items-center">
                  <span v-for="n in v" :key="n" class="laku" :class="d === 'Sab' ? 'bg-[var(--c-accent)]' : 'bg-[var(--c-field)]'" :style="{ '--n': v - n }" />
                </span>
                <span class="text-[0.6rem] font-semibold text-[var(--c-muted)]">{{ tr(d) }}</span>
              </span>
            </div>
            <div class="grid text-center *:col-start-1 *:row-start-1">
              <p class="rounded-lg border-2 border-dashed border-[var(--c-line)] p-2 text-[var(--c-muted)]">{{ stok > 4 ? tr('Belum perlu belanja') : tr('Menghitung saran…') }}</p>
              <p class="cap rounded-lg p-2 text-[1.05rem] font-extrabold text-white" :class="[{ 'is-on': bab >= 2 }, belanja ? 'bg-success' : 'bg-[var(--c-accent)]']">
                {{ belanja ? tr('Sudah belanja, stok +6') : tr('Beli 6 sebelum Sabtu') }}
              </p>
            </div>
            </div>
          </div>
        </div>

        <ol class="langkah relative px-[var(--gutter)] lg:col-span-5">
          <li
            v-for="(b, i) in [
              [tr('Catat'), tr('Setiap ketukan di kasir menyobek satu sachet.'), tr('Jualan tercatat saat itu juga, tanpa buku dan tanpa internet. Stok berkurang sendiri.')],
              [tr('Hitung'), tr('StockWise menghitung seberapa cepat barang laku.'), tr('Rata-rata harian diperbarui setiap hari. Hari ramai seperti Sabtu dihitung tersendiri.')],
              [tr('Saran'), tr('Sebelum renteng kosong, kamu sudah tahu harus beli berapa.'), tr('Sarannya menyebut jumlah dan alasannya. Barang cepat basi diberi batas supaya tidak terbuang.')],
            ]"
            :key="b[0]"
            class="bab flex flex-col gap-4 py-6 lg:justify-center"
            :class="{ 'is-on': bab === i }"
          >
            <p class="text-sm font-bold text-[var(--c-field)] tabular">{{ i + 1 }} / 3 · {{ b[0] }}</p>
            <h3 class="display text-[length:var(--t-l)] lg:text-[3.6vw]">{{ b[1] }}</h3>
            <p class="max-w-md text-lg text-[var(--c-muted)]">{{ b[2] }}</p>
          </li>
        </ol>
      </section>

      <!-- 3. Daftar: kenapa untuk warung -->
      <section class="sobek-atas sobek-bawah relative z-[3] bg-[var(--c-ink)] px-[var(--gutter)] py-24 text-[var(--c-paper)] lg:py-32" aria-labelledby="beda-judul">
        <h2 id="beda-judul" class="display max-w-4xl text-[length:var(--t-xl)]" data-split="lines">{{ tr('Dibuat untuk warung, bukan untuk kantor.') }}</h2>
        <ul class="mt-14 border-t border-white/20">
          <li v-for="([bungkus, judul, isiBeda], i) in BEDA" :key="judul" class="grid grid-cols-[auto_1fr] gap-x-6 border-b border-white/20 lg:grid-cols-12" data-reveal>
            <span class="row-span-2 pb-5 lg:col-span-2 lg:row-span-1 lg:justify-self-center" aria-hidden="true"><Renteng :item="bungkus" :count="1" size="lg" :phase="i * 1.9" /></span>
            <h3 class="pt-7 text-[length:var(--t-l)] leading-tight font-extrabold tracking-tight lg:col-span-5 lg:self-center lg:py-7">{{ judul }}</h3>
            <p class="max-w-xl pt-2 pb-7 text-lg opacity-80 lg:col-span-5 lg:self-center lg:py-7">{{ isiBeda }}</p>
          </li>
        </ul>
      </section>

      <!-- 4. Penutup -->
      <section id="akun" ref="penutup" class="grid gap-12 overflow-x-clip px-[var(--gutter)] py-24 lg:grid-cols-12 lg:py-32" aria-labelledby="akun-judul">
        <div class="flex flex-col items-start gap-8 lg:col-span-5 lg:self-center">
          <h2 id="akun-judul" class="display text-[length:var(--t-mega)] lg:text-[6vw]" data-split="hang">{{ tr('Coba dulu, daftar nanti.') }}</h2>
          <button
            data-fill
            class="min-h-20 cursor-pointer rounded-full bg-[var(--c-accent)] px-12 text-[length:var(--t-l)] font-extrabold text-white [--fill:var(--c-ink)] active:scale-[0.97]"
            :disabled="!!loading"
            @click="demo"
          >
            <span class="fill" aria-hidden="true" />{{ loading === 'demo' ? tr('Membuka…') : tr('Coba demo') }}
          </button>
          <p class="text-[var(--c-muted)]">{{ tr('Data contoh 8 minggu, disimpan di browser ini saja.') }}</p>
        </div>

        <!-- tali penutup: layar Stok sungguhan dari mode demo -->
        <div class="relative lg:col-span-7">
          <span class="absolute top-0 -left-[var(--gutter)] h-[3px] w-screen bg-[var(--c-ink)]/60" aria-hidden="true" />
          <div class="hp relative pt-6">
            <span class="renteng__clip left-[18%]!" style="--clip: 1.6rem" aria-hidden="true" />
            <span class="renteng__clip left-[82%]!" style="--clip: 1.6rem" aria-hidden="true" />
            <img src="/layar-stok.jpg" width="1440" height="900" loading="lazy" :alt="tr('Halaman Stok: rak renteng menunjukkan sisa hari tiap barang, di bawahnya saran jumlah yang perlu dibeli.')" class="h-auto w-full rounded-2xl border-[0.4rem] border-[var(--c-ink)] bg-white shadow-xl" />
          </div>
        </div>

        <div v-if="supabase" id="masuk" class="panel flex flex-col gap-4 p-6 lg:col-span-6">
          <h3 class="text-2xl font-extrabold">{{ daftar ? tr('Daftar warung') : tr('Masuk ke warungmu') }}</h3>
          <form class="flex flex-col gap-3" @submit.prevent="kirim">
            <label v-if="daftar" class="flex flex-col gap-1">
              <span class="font-semibold">{{ tr('Nama warung') }}</span>
              <input v-model="shopName" class="input w-full" required maxlength="60" autocomplete="organization" />
            </label>
            <label class="flex flex-col gap-1">
              <span class="font-semibold">{{ tr('Email') }}</span>
              <input v-model="email" type="email" class="input w-full" required autocomplete="email" />
            </label>
            <label class="flex flex-col gap-1">
              <span class="font-semibold">{{ tr('Kata sandi') }}</span>
              <input v-model="password" type="password" class="input w-full" required minlength="6" :autocomplete="daftar ? 'new-password' : 'current-password'" />
            </label>
            <p v-if="error" role="alert" class="text-error">{{ error }}</p>
            <button class="btn btn-lg btn-neutral" :disabled="!!loading">
              <span v-if="loading === 'akun'" class="loading loading-spinner" /> {{ daftar ? tr('Daftar') : tr('Masuk') }}
            </button>
            <button type="button" class="ink-link cursor-pointer self-center py-2" @click="((daftar = !daftar), (error = ''))">
              {{ daftar ? tr('Sudah punya akun? Masuk') : tr('Belum punya akun? Daftar') }}
            </button>
          </form>
        </div>
      </section>
    </main>

    <!-- tombol demo ikut selama hero dan penutup tidak terlihat -->
    <div class="fixed right-[var(--gutter)] bottom-[var(--gutter)] z-20 transition-[translate,visibility] duration-500 ease-[cubic-bezier(0.3,1.4,0.5,1)]" :class="ikut ? '' : 'invisible translate-y-[200%]'">
      <button data-fill class="cursor-pointer rounded-full bg-[var(--c-accent)] px-6 py-3 text-lg font-extrabold text-white shadow-xl ring-2 ring-white/80 [--fill:var(--c-ink)]" :disabled="!!loading" @click="demo">
        <span class="fill" aria-hidden="true" />{{ tr('Coba demo') }}
      </button>
    </div>

    <footer class="flex flex-col gap-2 border-t border-[var(--c-line)] px-[var(--gutter)] py-8 text-sm text-[var(--c-muted)] sm:flex-row sm:justify-between">
      <p class="font-extrabold text-[var(--c-ink)]">StockWise</p>
      <p>
        {{ tr('Foto produk dari Wikimedia Commons') }} (<a href="/produk/CREDITS.md" class="ink-link inline-block py-1">{{ tr('kredit') }}</a>). {{ tr('Huruf') }} Plus Jakarta Sans.
      </p>
    </footer>
  </div>
</template>

<style scoped>
/* ukuran sachet hero mengikuti layar: tiga sachet selalu berakhir di atas judul, jadi tombol demo tidak terpotong */
.rak { --h: clamp(3.2rem, calc((100svh - 29rem) / 3), min(15.5vw * 1.28, 9rem)); height: calc(1.5rem + 3 * var(--h)); }
.rak :deep(.renteng) { --h: inherit; --w: calc(var(--h) / 1.28); --clip: 1.5rem; }
@media (min-width: 1024px) {
  .rak { --h: clamp(3.2rem, calc((100svh - 22.75rem) / 3), 9rem); }
}
/* 8 sachet harus muat di panggung lengket */
.cerita-renteng :deep(.renteng) { --h: min(8rem, calc((56svh - 4rem) / 8)); --w: calc(var(--h) * 0.8); }
@media (min-width: 1024px) {
  .cerita-renteng :deep(.renteng) { --h: min(8rem, calc((100svh - 8rem) / 8)); }
}
.sobek-hero::before {
  --z: 0.9rem;
  content: ''; position: absolute; inset: -1px 0 auto; height: var(--z); clip-path: inset(0 0 1px); z-index: 2; pointer-events: none;
  background: conic-gradient(from -45deg at bottom, #0000, var(--c-field) 1deg 89deg, #0000 90deg) bottom / calc(2 * var(--z)) 100% repeat-x;
}
.angka { font-size: 4.5rem; line-height: 0.75; transform-origin: 0 0; animation: membal 0.5s cubic-bezier(0.3, 1.8, 0.5, 1); }
.angka.is-kritis { color: var(--c-accent); }
@keyframes membal { from { rotate: -8deg; scale: 1 0.8; } }
@media (min-width: 1024px) {
  .angka { font-size: min(44svh, 24vw); }
}
@media (max-width: 1023px) { .cerita-renteng :deep(.sachet__price) { display: none; } }
/* sachet masuk dari balik tali, tidak menutupi menu */
.rak { clip-path: inset(-0.6rem -100vw -100vh -100vw); }
.hp { transform-origin: 50% 0; animation: goyang 5s ease-in-out infinite alternate; }
@keyframes goyang { from { rotate: -1.3deg; } to { rotate: 1.3deg; } }
/* panggung dan teks sama-sama menempel; tiga langkah bergantian di tempat yang sama */
@media (prefers-reduced-motion: no-preference) {
  .cerita { height: 340svh; }
  .langkah { position: sticky; top: 56svh; height: 44svh; display: grid; }
  .bab { grid-area: 1 / 1; opacity: 0; translate: 0 -1.5rem; transition: opacity 0.35s, translate 0.6s cubic-bezier(0.16, 1, 0.3, 1); }
  .bab.is-on { opacity: 1; translate: none; }
  .bab.is-on ~ .bab { translate: 0 1.5rem; }
}
@media (prefers-reduced-motion: no-preference) and (min-width: 1024px) { .langkah { top: 0; height: 100svh; } }
/* label di ujung renteng hero */
.tanda {
  position: absolute; left: 50%; top: calc(1.5rem + var(--sisa) * var(--h) + 0.5rem); z-index: 3; translate: -50% 0; rotate: -5deg;
  padding: 0.3rem 0.6rem; border-radius: 0.4rem; background: var(--c-accent); color: #fff;
  font-size: 1.05rem; font-weight: 800; white-space: nowrap; pointer-events: none; box-shadow: 0 3px 8px rgb(0 0 0 / 0.25);
  animation: muncul 0.5s cubic-bezier(0.3, 1.8, 0.5, 1);
}
@keyframes muncul { from { scale: 0.3; rotate: 12deg; } }
.laku {
  --z: 0.12rem;
  width: 85%; max-width: 1.4rem; height: 0.55rem; opacity: 0.12; transition: opacity 0.2s calc((var(--i) * 3 + var(--n)) * 30ms);
  clip-path: polygon(0% var(--z), 16.67% 0, 33.33% var(--z), 50% 0, 66.67% var(--z), 83.33% 0, 100% var(--z), 100% calc(100% - var(--z)), 83.33% 100%, 66.67% calc(100% - var(--z)), 50% 100%, 33.33% calc(100% - var(--z)), 16.67% 100%, 0% calc(100% - var(--z)));
}
.is-on .laku { opacity: 1; }
.cap { opacity: 0; scale: 1.6; rotate: -10deg; transition: opacity 0.2s, scale 0.45s cubic-bezier(0.3, 1.8, 0.5, 1), rotate 0.45s; }
.cap.is-on { opacity: 1; scale: 1; rotate: -3deg; }
</style>