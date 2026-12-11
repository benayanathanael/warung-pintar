<script setup>
import { locale, tr } from '../lib/i18n.js'
import { computed, reactive, ref } from 'vue'
import { ChevronDown, Search, X } from '@lucide/vue'
import PilihTanggal from '../components/PilihTanggal.vue'
import { useLive } from '../composables/useLive.js'
import { dayKey } from '../lib/date.js'
import { db } from '../lib/db.js'
import { CARA_BAYAR, rupiah } from '../lib/format.js'
import { filterSales, salesByDay } from '../lib/stats.js'

// shortcut: seluruh riwayat dibaca sekaligus; batasi per tanggal jika transaksi sudah puluhan ribu.
const sales = useLive(() => db.sales.toArray(), null)
const filter = reactive({ cari: '', dari: '', sampai: '' })
const adaFilter = computed(() => !!(filter.cari.trim() || filter.dari || filter.sampai))
const hapusFilter = () => Object.assign(filter, { cari: '', dari: '', sampai: '' })
const semua = computed(() => salesByDay(filterSales(sales.value ?? [], filter)))
const ketemu = computed(() => ({
  jumlah: semua.value.reduce((n, h) => n + h.sales.length, 0),
  total: semua.value.reduce((n, h) => n + h.total, 0),
}))
const tampil = ref(7) // hari
const hari = computed(() => semua.value.slice(0, tampil.value))

const tanggal = (d) => new Date(d).toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const jam = (d) => new Date(d).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' })
const bayar = (s) => tr(CARA_BAYAR[s.payment] ?? 'Tidak tercatat') // transaksi sebelum ada pilihan bayar
</script>

<template>
  <div v-if="sales" class="flex flex-col gap-6">
    <div v-if="sales.length" class="panel p-4">
      <div class="flex flex-col gap-3 sm:flex-row">
        <label class="input w-full flex-1">
          <Search class="size-5 opacity-60" aria-hidden="true" />
          <input v-model="filter.cari" type="search" class="cari" :placeholder="tr('Cari barang atau cara bayar…')" :aria-label="tr('Cari transaksi')" />
        </label>
        <PilihTanggal v-model:dari="filter.dari" v-model:sampai="filter.sampai" />
      </div>
      <div class="flex items-center justify-between gap-3" :class="{ 'mt-4 border-t border-dashed border-base-300 pt-3': adaFilter }">
        <p class="tabular font-semibold" aria-live="polite">
          <template v-if="adaFilter">{{ tr('{n} transaksi · {total}', { n: ketemu.jumlah, total: rupiah(ketemu.total) }) }}</template>
        </p>
        <button v-if="adaFilter" class="btn btn-ghost -my-1 -mr-2 shrink-0" @click="hapusFilter"><X class="size-5" aria-hidden="true" /> {{ tr('Hapus filter') }}</button>
      </div>
    </div>

    <p v-if="!semua.length && adaFilter" class="panel p-8 text-center">{{ tr('Tidak ada transaksi yang cocok.') }}</p>
    <p v-else-if="!semua.length" class="panel p-8 text-center">
      {{ tr('Belum ada transaksi.') }} <RouterLink to="/" class="link link-primary">{{ tr('Mulai jualan di Kasir') }}</RouterLink>.
    </p>

    <section v-for="h in hari" :key="h.key" :aria-labelledby="`hari-${h.key}`">
      <div class="mb-2 flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 :id="`hari-${h.key}`" class="text-xl font-extrabold">{{ h.key === dayKey(new Date()) ? tr('Hari ini') : tanggal(h.key + 'T00:00') }}</h2>
        <p class="tabular font-semibold">{{ tr('{n} transaksi · {total}', { n: h.sales.length, total: rupiah(h.total) }) }}</p>
      </div>

      <ul class="panel divide-y divide-base-300 overflow-hidden">
        <li v-for="s in h.sales" :key="s.id">
          <details class="transaksi">
            <summary class="flex cursor-pointer items-center gap-3 px-4 py-3 hover:bg-base-200 lg:gap-6">
              <span class="tabular font-bold">{{ jam(s.created_at) }}</span>
              <span class="min-w-0 flex-1 truncate">{{ s.items.map((i) => i.name).join(', ') }}</span>
              <span class="hidden w-28 text-sm sm:block">{{ bayar(s) }}</span>
              <span class="tabular text-right font-extrabold lg:w-32">{{ rupiah(s.total) }}</span>
              <ChevronDown class="panah size-5 shrink-0" aria-hidden="true" />
            </summary>
            <div class="bg-base-200/60 px-4 py-4">
              <table class="tabular w-full max-w-3xl text-sm lg:text-base">
                <thead class="text-left">
                  <tr class="border-b border-base-300">
                    <th scope="col" class="py-2 pr-3">{{ tr('Produk') }}</th>
                    <th scope="col" class="px-2 py-2 text-right">{{ tr('Jumlah') }}</th>
                    <th scope="col" class="px-2 py-2 text-right max-sm:pr-0">{{ tr('Harga') }}</th>
                    <th scope="col" class="py-2 pl-2 text-right max-sm:hidden">{{ tr('Subtotal') }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="i in s.items" :key="i.product_id">
                    <td class="py-1.5 pr-3">{{ i.name }}</td>
                    <td class="px-2 py-1.5 text-right">{{ i.qty }}</td>
                    <td class="px-2 py-1.5 text-right whitespace-nowrap max-sm:pr-0">{{ rupiah(i.price) }}</td>
                    <td class="py-1.5 pl-2 text-right whitespace-nowrap max-sm:hidden">{{ rupiah(i.qty * i.price) }}</td>
                  </tr>
                </tbody>
                <tfoot>
                  <tr class="border-t border-dashed border-base-content/40 text-lg font-extrabold">
                    <th scope="row" colspan="2" class="py-2 text-left">{{ tr('Total') }}</th>
                    <td colspan="2" class="py-2 pl-2 text-right whitespace-nowrap">{{ rupiah(s.total) }}</td>
                  </tr>
                </tfoot>
              </table>
              <dl class="mt-2 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm lg:text-base">
                <dt class="text-base-content/80">{{ tr('Metode pembayaran') }}</dt>
                <dd class="font-bold">{{ bayar(s) }}</dd>
                <dt class="text-base-content/80">{{ tr('Waktu transaksi') }}</dt>
                <dd class="font-bold">{{ tanggal(s.created_at) }}, {{ jam(s.created_at) }}</dd>
              </dl>
            </div>
          </details>
        </li>
      </ul>
    </section>

    <button v-if="semua.length > tampil" class="btn self-center" @click="tampil += 7">{{ tr('Tampilkan lebih lama') }}</button>
  </div>
</template>

<style scoped>
.cari::-webkit-search-cancel-button { display: none; } /* sudah ada Hapus filter */
summary { list-style: none; outline-offset: -3px; /* panel memotong garis fokus di luarnya */ }
summary::-webkit-details-marker { display: none; }
.panah { transition: rotate 0.25s; }
.transaksi[open] .panah { rotate: 180deg; }
</style>