<script setup>
import { tr } from '../lib/i18n.js'
import { computed, nextTick, watch } from 'vue'
import { useIntervalFn, useNow } from '@vueuse/core'
import { Banknote, ReceiptText, Trash2 } from '@lucide/vue'
import Renteng from '../components/Renteng.vue'
import SalesChart from '../components/SalesChart.vue'
import { useLive } from '../composables/useLive.js'
import { db } from '../lib/db.js'
import { rupiah } from '../lib/format.js'
import { gsap, reduced } from '../motion/index.js'
import { useRolling } from '../motion/rolling.js'
import { revenueSeries, todaySummary, topProducts, wasteSummary } from '../lib/stats.js'

const data = useLive(() => Promise.all([db.sales.toArray(), db.stock_moves.toArray(), db.products.toArray()]), null)
const now = useNow({ scheduler: (cb) => useIntervalFn(cb, 60_000) })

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
// terlaris: panjang renteng = banyaknya yang laku, paling panjang 5 sachet
const FOIL = [['var(--c-accent)', '#fff'], ['var(--c-field)', '#fff'], ['var(--c-paper)', 'var(--c-ink)'], ['var(--c-accent)', '#fff'], ['var(--c-daun)', '#fff']]
const terlaris = computed(() =>
  (view.value?.top ?? []).map((t, i) => ({
    ...t,
    panjang: Math.max(1, Math.round((t.qty / view.value.max) * 5)),
    item: { img: t.product.photo, key: t.product.emoji, short: t.name.split(' ')[0], foil: FOIL[i % 5][0], ink: FOIL[i % 5][1], price: `${t.qty}` },
  })),
)
// kartu angka jatuh lalu berayun dari talinya, sekali saat dasbor dibuka
const berhenti = watch(view, async (v) => {
  if (!v) return
  nextTick(() => berhenti())
  await nextTick()
  if (!reduced()) gsap.from('[data-gantung]', { y: -60, rotation: (i) => (i % 2 ? 9 : -9), autoAlpha: 0, transformOrigin: '50% 0%', duration: 1.6, stagger: 0.1, ease: 'elastic.out(1, 0.4)', clearProps: 'all' })
}, { immediate: true })
// angka naik dari nol saat dasbor dibuka
const omzet = useRolling(computed(() => view.value?.today.revenue ?? 0), 0)
const transaksi = useRolling(computed(() => view.value?.today.count ?? 0), 0)
const terbuang = useRolling(computed(() => view.value?.waste.qty ?? 0), 0)
</script>

<template>
  <div v-if="view" class="grid gap-4 lg:grid-cols-3">
    <div class="gantung flex"><span class="renteng__clip" style="--clip: 1rem" aria-hidden="true" />
    <section data-tour="omzet" data-gantung class="kartu-angka gerigi bg-[var(--c-field)] text-[var(--c-paper)]">
      <span class="flex size-14 shrink-0 items-center justify-center rounded-full bg-current/15">
        <Banknote class="size-7" aria-hidden="true" />
      </span>
      <div>
        <h2 class="text-[1.05rem] font-bold">{{ tr('Omzet hari ini') }}</h2>
        <p class="tabular text-4xl font-extrabold">{{ rupiah(omzet) }}</p>
        <p v-if="view.today.changePct !== null" class="text-sm font-semibold">
          {{ tr('{arah} {n}% dari kemarin', { arah: tr(view.today.changePct >= 0 ? 'naik' : 'turun'), n: Math.abs(view.today.changePct) }) }}
        </p>
      </div>
    </section>
    </div>

    <div class="gantung flex"><span class="renteng__clip" style="--clip: 1rem" aria-hidden="true" />
    <section data-gantung class="kartu-angka gerigi bg-[var(--c-accent)] text-white">
      <span class="flex size-14 shrink-0 items-center justify-center rounded-full bg-current/15">
        <ReceiptText class="size-7" aria-hidden="true" />
      </span>
      <div>
        <h2 class="text-[1.05rem] font-bold">{{ tr('Transaksi hari ini') }}</h2>
        <p class="tabular text-4xl font-extrabold">{{ transaksi }}</p>
      </div>
    </section>
    </div>

    <div class="gantung flex"><span class="renteng__clip" style="--clip: 1rem" aria-hidden="true" />
    <section data-tour="terbuang" data-gantung class="kartu-angka gerigi bg-base-100">
      <span class="flex size-14 shrink-0 items-center justify-center rounded-full bg-current/15">
        <Trash2 class="size-7" aria-hidden="true" />
      </span>
      <div>
        <h2 class="text-[1.05rem] font-bold">{{ tr('Terbuang 30 hari') }}</h2>
        <p class="tabular text-4xl font-extrabold">{{ tr('{n} barang', { n: terbuang }) }}</p>
        <p class="text-sm">±{{ rupiah(view.waste.value) }} ({{ tr('harga jual') }})</p>
      </div>
    </section>
    </div>

    <section class="panel p-4 lg:col-span-2">
      <h2 class="mb-3 font-bold">{{ tr('Omzet 14 hari') }}</h2>
      <SalesChart v-if="view.series.some((d) => d.total)" :series="view.series" />
      <p v-else class="text-base-content/80">{{ tr('Belum ada penjualan.') }}</p>
    </section>

    <section class="panel p-4">
      <h2 class="mb-3 font-bold">{{ tr('Terlaris 7 hari') }}</h2>
      <p v-if="!view.top.length" class="text-base-content/80">{{ tr('Belum ada penjualan.') }}</p>
      <ol class="relative flex justify-between pt-2">
        <li v-for="(p, i) in terlaris" :key="p.name" class="flex min-w-0 flex-1 flex-col items-center">
          <span class="sr-only">{{ tr('{nama} terjual {n}', { nama: p.name, n: p.qty }) }}</span>
          <Renteng :key="p.panjang" :item="p.item" :count="p.panjang" size="md" :phase="i * 1.7" aria-hidden="true" />
        </li>
        <span class="absolute -inset-x-4 top-2 h-[3px] bg-[var(--c-ink)]/50" aria-hidden="true" />
      </ol>
    </section>
  </div>
</template>

<style scoped>
.kartu-angka { --z: 0.5rem; display: flex; flex: 1; align-items: center; gap: 1rem; padding: 1.75rem 1.25rem; }
</style>