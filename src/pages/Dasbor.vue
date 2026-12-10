<script setup>
import { computed } from 'vue'
import { useNow } from '@vueuse/core'
import SalesChart from '../components/SalesChart.vue'
import { useLive } from '../composables/useLive.js'
import { db } from '../lib/db.js'
import { rupiah } from '../lib/format.js'
import { revenueSeries, todaySummary, topProducts, wasteSummary } from '../lib/stats.js'

const data = useLive(() => Promise.all([db.sales.toArray(), db.stock_moves.toArray(), db.products.toArray()]), null)
const now = useNow({ interval: 60_000 })

const view = computed(() => {
  if (!data.value) return null
  const [sales, moves, products] = data.value
  const top = topProducts(sales, now.value)
  return {
    today: todaySummary(sales, now.value),
    top,
    max: top[0]?.qty ?? 1,
    series: revenueSeries(sales, now.value),
    waste: wasteSummary(moves, products, now.value),
  }
})
</script>

<template>
  <h1 class="mb-3 text-2xl font-extrabold">Dasbor</h1>
  <div v-if="view" class="grid gap-3 lg:grid-cols-2">
    <section data-tour="omzet" class="rounded-box border border-base-300 p-4">
      <h2 class="font-semibold">Omzet hari ini</h2>
      <p class="text-3xl font-extrabold text-primary">{{ rupiah(view.today.revenue) }}</p>
      <p class="text-sm">
        {{ view.today.count }} transaksi
        <template v-if="view.today.changePct !== null">
          · {{ view.today.changePct >= 0 ? 'naik' : 'turun' }} {{ Math.abs(view.today.changePct) }}% dari kemarin
        </template>
      </p>
    </section>

    <section data-tour="terbuang" class="rounded-box border border-base-300 p-4">
      <h2 class="font-semibold">Terbuang 30 hari</h2>
      <p class="text-3xl font-extrabold">{{ view.waste.qty }} barang</p>
      <p class="text-sm">±{{ rupiah(view.waste.value) }} (harga jual)</p>
    </section>

    <section class="rounded-box border border-base-300 p-4">
      <h2 class="mb-2 font-semibold">Terlaris 7 hari</h2>
      <p v-if="!view.top.length" class="text-base-content/70">Belum ada penjualan.</p>
      <ol class="flex flex-col gap-2">
        <li v-for="p in view.top" :key="p.name">
          <div class="flex justify-between gap-3 text-sm">
            <span>{{ p.name }}</span><strong>{{ p.qty }}</strong>
          </div>
          <progress class="progress progress-primary w-full" :value="p.qty" :max="view.max" :aria-label="`${p.name} terjual ${p.qty}`" />
        </li>
      </ol>
    </section>

    <section class="rounded-box border border-base-300 p-4">
      <h2 class="mb-2 font-semibold">Omzet 14 hari</h2>
      <SalesChart v-if="view.series.some((d) => d.total)" :series="view.series" />
      <p v-else class="text-base-content/70">Belum ada penjualan.</p>
    </section>
  </div>
</template>
