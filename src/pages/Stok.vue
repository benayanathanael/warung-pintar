<script setup>
import { computed, ref } from 'vue'
import { PackagePlus, Pencil, ShoppingCart, Target } from '@lucide/vue'
import ProductImage from '../components/ProductImage.vue'
import RentengMeter from '../components/RentengMeter.vue'
import ShoppingSheet from '../components/ShoppingSheet.vue'
import StockDialog from '../components/StockDialog.vue'
import { useAuth } from '../composables/useAuth.js'
import { useStockRows } from '../composables/useStockRows.js'
import { overallAccuracy } from '../lib/forecast.js'
import { shoppingList } from '../lib/shopping.js'

const rows = useStockRows()
const { user } = useAuth()
const dialog = ref(null)
const sheet = ref(null)

const accuracy = computed(() => overallAccuracy(rows.value.map((r) => r.bt)))
const list = computed(() => shoppingList(rows.value))

const LABEL = {
  kuning: { teks: 'Segera habis', badge: 'badge-warning', garis: 'border-warning', angka: 'text-amber-600' },
  merah: { teks: 'Mudah basi', badge: 'badge-error', garis: 'border-error', angka: 'text-error' },
  hijau: { teks: 'Aman', badge: 'badge-success', garis: 'border-success', angka: 'text-success' },
}
const jumlah = computed(() => Object.fromEntries(Object.keys(LABEL).map((k) => [k, rows.value.filter((r) => r.f.label === k).length])))

function habis({ stock, f }) {
  if (stock <= 0) return 'Stok habis'
  if (f.daysLeft === null) return null
  return f.daysLeft < 1 ? 'Habis hari ini' : `Habis ±${Math.round(f.daysLeft)} hari lagi`
}

const meleset = ({ bt }) =>
  bt.actual > 0 ? `Meleset rata-rata ±${(bt.absError / bt.days).toLocaleString('id-ID', { maximumFractionDigits: 1 })}/hari` : null
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="grid grid-cols-3 gap-3 xl:grid-cols-4">
      <div v-for="(l, key) in LABEL" :key="key" class="panel border-b-4 p-3" :class="l.garis">
        <p class="text-3xl font-extrabold" :class="l.angka">{{ jumlah[key] }}</p>
        <p class="text-sm font-semibold">{{ l.teks }}</p>
      </div>
      <div v-if="accuracy !== null" class="panel col-span-3 flex items-center gap-3 p-3 xl:col-span-1">
        <Target class="size-8 shrink-0 text-primary" aria-hidden="true" />
        <p class="text-sm leading-tight">
          Prediksi 7 hari terakhir tepat
          <strong class="block text-3xl text-primary">{{ Math.round(accuracy * 100) }}%</strong>
        </p>
      </div>
    </div>

    <button class="btn btn-primary btn-lg shadow-md" data-tour="belanja" @click="sheet.open()">
      <ShoppingCart class="size-5" aria-hidden="true" /> Daftar Belanja
      <span v-if="list.length" class="badge">{{ list.length }}</span>
    </button>

    <p v-if="!rows.length" class="panel p-8 text-center">
      Belum ada barang. <RouterLink to="/pengaturan" class="link link-primary">Tambah di menu Atur</RouterLink>.
    </p>

    <ul v-auto-animate class="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
      <li
        v-for="(r, i) in rows"
        :key="r.product.id"
        :data-tour="i === 0 ? 'saran' : null"
        class="panel flex flex-col gap-3 border-t-4 p-4"
        :class="LABEL[r.f.label].garis"
      >
        <div class="flex items-center gap-3">
          <ProductImage :product="r.product" class="size-16 shrink-0 rounded-field" />
          <div class="min-w-0 flex-1">
            <h2 class="leading-tight font-bold">{{ r.product.name }}</h2>
            <p class="text-sm text-base-content/70">Stok <strong class="text-base-content">{{ r.stock }}</strong> {{ r.product.unit }}</p>
          </div>
          <span class="badge font-semibold" :class="LABEL[r.f.label].badge">{{ LABEL[r.f.label].teks }}</span>
        </div>
        <div class="rounded-field bg-base-200 p-3">
          <p class="text-lg leading-snug font-extrabold">{{ r.advice.title }}</p>
          <p class="text-sm text-base-content/70">{{ r.advice.reason }}</p>
        </div>
        <div class="flex items-center gap-3">
          <RentengMeter v-if="r.f.daysLeft !== null" :days="r.f.daysLeft" :label="r.f.label" />
          <p class="text-sm text-base-content/70">{{ [habis(r), meleset(r)].filter(Boolean).join(' · ') }}</p>
        </div>
        <div class="mt-auto flex gap-2">
          <button class="btn flex-1" @click="dialog.open(r, 'masuk')">
            <PackagePlus class="size-5" aria-hidden="true" /> Barang masuk
          </button>
          <button class="btn btn-outline border-base-300" @click="dialog.open(r, 'hitung')">
            <Pencil class="size-4" aria-hidden="true" /> Koreksi
          </button>
        </div>
      </li>
    </ul>

    <StockDialog ref="dialog" />
    <ShoppingSheet ref="sheet" :list="list" :shop-name="user?.shopName ?? 'Warung'" />
  </div>
</template>
