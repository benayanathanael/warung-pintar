<script setup>
import { computed, ref } from 'vue'
import { ShoppingCart, PackagePlus, Pencil } from '@lucide/vue'
import ProductImage from '../components/ProductImage.vue'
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
  merah: { teks: 'Mudah basi', kelas: 'badge-error' },
  kuning: { teks: 'Segera habis', kelas: 'badge-warning' },
  hijau: { teks: 'Aman', kelas: 'badge-success' },
}

function habis({ stock, f }) {
  if (stock <= 0) return 'Stok habis'
  if (f.daysLeft === null) return null
  return f.daysLeft < 1 ? 'Habis hari ini' : `Habis ±${Math.round(f.daysLeft)} hari lagi`
}

const meleset = ({ bt }) =>
  bt.actual > 0 ? `Meleset rata-rata ±${(bt.absError / bt.days).toLocaleString('id-ID', { maximumFractionDigits: 1 })}/hari` : null
</script>

<template>
  <div class="flex flex-col gap-3">
    <h1 class="text-2xl font-extrabold">Stok</h1>

    <p v-if="accuracy !== null" class="rounded-box bg-base-200 p-3">
      Prediksi 7 hari terakhir tepat <strong class="text-xl text-primary">{{ Math.round(accuracy * 100) }}%</strong>
    </p>

    <button class="btn btn-primary btn-lg" data-tour="belanja" @click="sheet.open()">
      <ShoppingCart class="size-5" aria-hidden="true" /> Daftar Belanja
      <span v-if="list.length" class="badge">{{ list.length }}</span>
    </button>

    <p v-if="!rows.length" class="py-10 text-center text-base-content/70">
      Belum ada barang. <RouterLink to="/pengaturan" class="link link-primary">Tambah di menu Atur</RouterLink>.
    </p>

    <ul v-auto-animate class="grid gap-3 lg:grid-cols-2">
      <li v-for="(r, i) in rows" :key="r.product.id" :data-tour="i === 0 ? 'saran' : null" class="flex flex-col gap-2 rounded-box border border-base-300 p-3">
        <div class="flex items-center gap-3">
          <ProductImage :product="r.product" class="size-12 shrink-0" />
          <div class="min-w-0 flex-1">
            <h2 class="font-bold">{{ r.product.name }}</h2>
            <p class="text-sm">Stok <strong>{{ r.stock }}</strong> {{ r.product.unit }}</p>
          </div>
          <span class="badge font-semibold" :class="LABEL[r.f.label].kelas">{{ LABEL[r.f.label].teks }}</span>
        </div>
        <div>
          <p class="text-lg leading-snug font-extrabold">{{ r.advice.title }}</p>
          <p class="text-sm text-base-content/70">{{ r.advice.reason }}</p>
          <p class="text-sm text-base-content/70">{{ [habis(r), meleset(r)].filter(Boolean).join(' · ') }}</p>
        </div>
        <div class="mt-auto flex gap-2">
          <button class="btn flex-1" @click="dialog.open(r, 'masuk')">
            <PackagePlus class="size-5" aria-hidden="true" /> Barang masuk
          </button>
          <button class="btn btn-outline" @click="dialog.open(r, 'hitung')">
            <Pencil class="size-4" aria-hidden="true" /> Koreksi
          </button>
        </div>
      </li>
    </ul>

    <StockDialog ref="dialog" />
    <ShoppingSheet ref="sheet" :list="list" :shop-name="user?.shopName ?? 'Warung'" />
  </div>
</template>
