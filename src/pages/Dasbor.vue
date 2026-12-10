<script setup>
import { computed } from 'vue'
import { useNow } from '@vueuse/core'
import { Banknote, ReceiptText, Trash2 } from '@lucide/vue'
import ProductImage from '../components/ProductImage.vue'
import SalesChart from '../components/SalesChart.vue'
import { useLive } from '../composables/useLive.js'
import { db } from '../lib/db.js'
import { rupiah } from '../lib/format.js'
import { useRolling } from '../motion/rolling.js'
import { revenueSeries, todaySummary, topProducts, wasteSummary } from '../lib/stats.js'

const data = useLive(() => Promise.all([db.sales.toArray(), db.stock_moves.toArray(), db.products.toArray()]), null)
const now = useNow({ interval: 60_000 })

const view = computed(() => {
  if (!data.value) return null
  const [sales, moves, products] = data.value
  const byName = new Map(products.map((p) => [p.name, p]))
  const top = topProducts(sales, now.value).map((t) => ({ ...t, product: byName.get(t.name) ?? { name: t.name } }))
  return {
    today: todaySummary(sales, now.value),
    top,
    max: top[0]?.qty ?? 1,
    series: revenueSeries(sales, now.value),
    waste: wasteSummary(moves, products, now.value),
  }
})
// angka naik dari nol saat dasbor dibuka
const omzet = useRolling(computed(() => view.value?.today.revenue ?? 0), 0)
const transaksi = useRolling(computed(() => view.value?.today.count ?? 0), 0)
const terbuang = useRolling(computed(() => view.value?.waste.qty ?? 0), 0)
</script>

<template>
  <div v-if="view" class="grid gap-4 lg:grid-cols-3">
    <section data-tour="omzet" class="panel flex items-center gap-4 p-4">
      <span class="flex size-14 shrink-0 items-center justify-center rounded-full bg-orange-100 text-primary">
        <Banknote class="size-7" aria-hidden="true" />
      </span>
      <div>
        <h2 class="text-sm font-semibold text-base-content/70">Omzet hari ini</h2>
        <p class="tabular text-3xl font-extrabold">{{ rupiah(omzet) }}</p>
        <p v-if="view.today.changePct !== null" class="text-sm font-semibold" :class="view.today.changePct >= 0 ? 'text-success' : 'text-error'">
          {{ view.today.changePct >= 0 ? 'naik' : 'turun' }} {{ Math.abs(view.today.changePct) }}% dari kemarin
        </p>
      </div>
    </section>

    <section class="panel flex items-center gap-4 p-4">
      <span class="flex size-14 shrink-0 items-center justify-center rounded-full bg-sky-100 text-info">
        <ReceiptText class="size-7" aria-hidden="true" />
      </span>
      <div>
        <h2 class="text-sm font-semibold text-base-content/70">Transaksi hari ini</h2>
        <p class="tabular text-3xl font-extrabold">{{ transaksi }}</p>
      </div>
    </section>

    <section data-tour="terbuang" class="panel flex items-center gap-4 p-4">
      <span class="flex size-14 shrink-0 items-center justify-center rounded-full bg-red-100 text-error">
        <Trash2 class="size-7" aria-hidden="true" />
      </span>
      <div>
        <h2 class="text-sm font-semibold text-base-content/70">Terbuang 30 hari</h2>
        <p class="tabular text-3xl font-extrabold">{{ terbuang }} barang</p>
        <p class="text-sm">±{{ rupiah(view.waste.value) }} (harga jual)</p>
      </div>
    </section>

    <section class="panel p-4 lg:col-span-2">
      <h2 class="mb-3 font-bold">Omzet 14 hari</h2>
      <SalesChart v-if="view.series.some((d) => d.total)" :series="view.series" />
      <p v-else class="text-base-content/70">Belum ada penjualan.</p>
    </section>

    <section class="panel p-4">
      <h2 class="mb-3 font-bold">Terlaris 7 hari</h2>
      <p v-if="!view.top.length" class="text-base-content/70">Belum ada penjualan.</p>
      <ol class="flex flex-col gap-3">
        <li v-for="p in view.top" :key="p.name" class="flex items-center gap-3">
          <ProductImage :product="p.product" class="size-11 shrink-0 rounded-field" />
          <div class="min-w-0 flex-1">
            <div class="flex justify-between gap-3 text-sm">
              <span class="truncate font-semibold">{{ p.name }}</span><strong>{{ p.qty }}</strong>
            </div>
            <progress class="progress progress-primary w-full" :value="p.qty" :max="view.max" :aria-label="`${p.name} terjual ${p.qty}`" />
          </div>
        </li>
      </ol>
    </section>
  </div>
</template>
