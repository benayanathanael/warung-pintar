<script setup>
import { locale, tr } from '../lib/i18n.js'
import { computed, ref } from 'vue'
import { PackagePlus, Pencil, ShoppingCart, Target } from '@lucide/vue'
import ProductImage from '../components/ProductImage.vue'
import Renteng from '../components/Renteng.vue'
import RentengMeter from '../components/RentengMeter.vue'
import ShoppingSheet from '../components/ShoppingSheet.vue'
import StockDialog from '../components/StockDialog.vue'
import { useAuth } from '../composables/useAuth.js'
import { useStockRows } from '../composables/useStockRows.js'
import { overallAccuracy } from '../lib/forecast.js'
import { shoppingList } from '../lib/shopping.js'
import { reduced, swing } from '../motion/index.js'

const rows = useStockRows()
const { user } = useAuth()
const dialog = ref(null)
const sheet = ref(null)

const accuracy = computed(() => overallAccuracy(rows.value.map((r) => r.bt)))
const list = computed(() => shoppingList(rows.value))

const LABEL = {
  kuning: { teks: 'Segera habis', badge: 'badge-warning', garis: 'border-warning', angka: '' },
  merah: { teks: 'Mudah basi', badge: 'badge-error', garis: 'border-secondary', angka: 'text-secondary' },
  hijau: { teks: 'Aman', badge: 'badge-success', garis: 'border-success', angka: 'text-success' },
}
const jumlah = computed(() => Object.fromEntries(Object.keys(LABEL).map((k) => [k, rows.value.filter((r) => r.f.label === k).length])))

function habis({ stock, f }) {
  if (stock <= 0) return tr('Stok habis')
  if (f.daysLeft === null) return null
  return f.daysLeft < 1 ? tr('Habis hari ini') : tr('Habis ±{n} hari lagi', { n: Math.round(f.daysLeft) })
}

// rak (laptop): satu renteng per barang, satu sachet = satu hari stok, paling banyak 4
const FOIL = { merah: ['var(--c-accent)', '#fff'], kuning: ['var(--c-pasir)', 'var(--c-ink)'], hijau: ['var(--c-field)', '#fff'] }
const rak = computed(() =>
  rows.value.map((r) => {
    const [foil, ink] = FOIL[r.f.label]
    const hari = r.stock <= 0 ? 0 : Math.max(1, Math.min(4, Math.ceil(r.f.daysLeft ?? 4)))
    return { r, hari, item: { img: r.product.photo, key: r.product.emoji, short: r.product.name.split(' ')[0], foil, ink, price: tr('Sisa {n}', { n: r.stock }) } }
  }),
)
function keKartu(id) {
  const el = document.getElementById(`barang-${id}`)
  el?.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' })
  swing(el)
}

const meleset = ({ bt }) =>
  bt.actual > 0 ? tr('Meleset rata-rata ±{n}/hari', { n: (bt.absError / bt.days).toLocaleString(locale(), { maximumFractionDigits: 1 }) }) : null
</script>

<template>
  <div class="flex flex-col gap-4">
    <section v-if="rows.length" class="relative -mx-6 hidden h-[22.5rem] overflow-x-auto overflow-y-hidden px-6 lg:block" :aria-label="tr('Rak: sisa hari tiap barang')">
      <span class="absolute top-2 left-0 h-[3px] w-full bg-[var(--c-ink)]/50" aria-hidden="true" />
      <p class="display pointer-events-none absolute bottom-6 left-6 max-w-[30rem] text-3xl">{{ tr('Satu sachet, satu hari stok.') }}<br />{{ tr('Yang pendek, belanja dulu.') }}</p>
      <ul class="flex min-w-max justify-between gap-3 pt-2">
        <li v-for="({ r, hari, item }, i) in rak" :key="r.product.id">
          <button class="flex h-[21rem] cursor-pointer items-start" @click="keKartu(r.product.id)">
            <span class="sr-only">{{ tr('{nama}, {label}, {habis}. Lihat saran', { nama: r.product.name, label: tr(LABEL[r.f.label].teks), habis: habis(r) ?? tr('belum ada penjualan') }) }}</span>
            <Renteng :key="hari" :item="item" :count="hari" size="md" :phase="i * 1.3" aria-hidden="true" />
          </button>
        </li>
      </ul>
    </section>

    <div class="grid grid-cols-3 gap-3 xl:grid-cols-4">
      <div v-for="(l, key) in LABEL" :key="key" class="panel border-b-4 p-3" :class="l.garis">
        <p class="text-3xl font-extrabold" :class="l.angka">{{ jumlah[key] }}</p>
        <p class="text-sm font-semibold">{{ tr(l.teks) }}</p>
      </div>
      <div v-if="accuracy !== null" class="panel col-span-3 flex items-center gap-3 p-3 xl:col-span-1">
        <Target class="size-8 shrink-0 text-primary" aria-hidden="true" />
        <p class="text-sm leading-tight">
          {{ tr('Prediksi 7 hari terakhir tepat') }}
          <strong class="block text-3xl text-primary">{{ Math.round(accuracy * 100) }}%</strong>
        </p>
      </div>
    </div>

    <button class="btn btn-primary btn-lg shadow-md" data-tour="belanja" @click="sheet.open()">
      <ShoppingCart class="size-5" aria-hidden="true" /> {{ tr('Daftar Belanja') }}
      <span v-if="list.length" class="badge">{{ list.length }}</span>
    </button>

    <p v-if="!rows.length" class="panel p-8 text-center">
      {{ tr('Belum ada barang.') }} <RouterLink to="/pengaturan" class="link link-primary">{{ tr('Tambah di menu Atur') }}</RouterLink>.
    </p>

    <ul v-auto-animate class="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
      <li
        v-for="(r, i) in rows"
        :key="r.product.id"
        :id="`barang-${r.product.id}`"
        :data-tour="i === 0 ? 'saran' : null"
        class="panel flex flex-col gap-3 border-t-4 p-4"
        :class="LABEL[r.f.label].garis"
      >
        <div class="flex items-center gap-3">
          <ProductImage :product="r.product" class="size-16 shrink-0 rounded-field" />
          <div class="min-w-0 flex-1">
            <h2 class="leading-tight font-bold">{{ r.product.name }}</h2>
            <p class="text-sm text-base-content/80">{{ tr('Stok') }} <strong class="text-base-content">{{ r.stock }}</strong> {{ r.product.unit }}</p>
          </div>
          <span class="badge font-semibold" :class="LABEL[r.f.label].badge">{{ tr(LABEL[r.f.label].teks) }}</span>
        </div>
        <div class="rounded-field bg-base-200 p-3">
          <p class="text-lg leading-snug font-extrabold">{{ r.advice.title }}</p>
          <p class="text-sm text-base-content/80">{{ r.advice.reason }}</p>
        </div>
        <div class="flex items-center gap-3">
          <RentengMeter v-if="r.f.daysLeft !== null" :days="r.f.daysLeft" :label="r.f.label" />
          <p class="text-sm text-base-content/80">{{ [habis(r), meleset(r)].filter(Boolean).join(' · ') }}</p>
        </div>
        <div class="mt-auto flex gap-2">
          <button class="btn flex-1" @click="dialog.open(r, 'masuk')">
            <PackagePlus class="size-5" aria-hidden="true" /> {{ tr('Barang masuk') }}
          </button>
          <button class="btn btn-outline border-base-300" @click="dialog.open(r, 'hitung')">
            <Pencil class="size-4" aria-hidden="true" /> {{ tr('Koreksi') }}
          </button>
        </div>
      </li>
    </ul>

    <StockDialog ref="dialog" />
    <ShoppingSheet ref="sheet" :list="list" :shop-name="user?.demo ? tr(user.shopName) : (user?.shopName ?? tr('Warung'))" />
  </div>
</template>