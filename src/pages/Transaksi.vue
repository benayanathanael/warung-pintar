<script setup>
import { computed, reactive, ref } from 'vue'
import { ChevronDown, Search, X } from '@lucide/vue'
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

const tanggal = (d) => new Date(d).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const jam = (d) => new Date(d).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
const bayar = (s) => CARA_BAYAR[s.payment] ?? 'Tidak tercatat' // transaksi sebelum ada pilihan bayar
</script>

<template>
  <div v-if="sales" class="flex flex-col gap-6">
    <div v-if="sales.length" class="panel p-4">
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_auto_auto]">
        <label class="input w-full sm:col-span-2 lg:col-span-1">
          <Search class="size-5 opacity-60" aria-hidden="true" />
          <input v-model="filter.cari" type="search" placeholder="Cari barang atau cara bayar…" aria-label="Cari transaksi" />
        </label>
        <label class="input w-full"><span class="label text-base-content/80">Dari</span><input v-model="filter.dari" type="date" :max="filter.sampai || dayKey(new Date())" /></label>
        <label class="input w-full"><span class="label text-base-content/80">Sampai</span><input v-model="filter.sampai" type="date" :min="filter.dari" :max="dayKey(new Date())" /></label>
      </div>
      <div class="flex flex-wrap items-center justify-between gap-x-4" :class="{ 'mt-3': adaFilter }">
        <p class="tabular font-semibold" aria-live="polite">{{ adaFilter ? `${ketemu.jumlah} transaksi ditemukan · ${rupiah(ketemu.total)}` : '' }}</p>
        <button v-if="adaFilter" class="btn btn-ghost" @click="hapusFilter"><X class="size-5" aria-hidden="true" /> Hapus filter</button>
      </div>
    </div>

    <p v-if="!semua.length && adaFilter" class="panel p-8 text-center">Tidak ada transaksi yang cocok.</p>
    <p v-else-if="!semua.length" class="panel p-8 text-center">
      Belum ada transaksi. <RouterLink to="/" class="link link-primary">Mulai jualan di Kasir</RouterLink>.
    </p>

    <section v-for="h in hari" :key="h.key" :aria-labelledby="`hari-${h.key}`">
      <div class="mb-2 flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 :id="`hari-${h.key}`" class="text-xl font-extrabold">{{ h.key === dayKey(new Date()) ? 'Hari ini' : tanggal(h.key + 'T00:00') }}</h2>
        <p class="tabular font-semibold">{{ h.sales.length }} transaksi · {{ rupiah(h.total) }}</p>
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
                    <th scope="col" class="py-2 pr-3">Produk</th>
                    <th scope="col" class="px-2 py-2 text-right">Jumlah</th>
                    <th scope="col" class="px-2 py-2 text-right max-sm:pr-0">Harga</th>
                    <th scope="col" class="py-2 pl-2 text-right max-sm:hidden">Subtotal</th>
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
                    <th scope="row" colspan="2" class="py-2 text-left">Total</th>
                    <td colspan="2" class="py-2 pl-2 text-right whitespace-nowrap">{{ rupiah(s.total) }}</td>
                  </tr>
                </tfoot>
              </table>
              <dl class="mt-2 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm lg:text-base">
                <dt class="text-base-content/80">Metode pembayaran</dt>
                <dd class="font-bold">{{ bayar(s) }}</dd>
                <dt class="text-base-content/80">Waktu transaksi</dt>
                <dd class="font-bold">{{ tanggal(s.created_at) }}, {{ jam(s.created_at) }}</dd>
              </dl>
            </div>
          </details>
        </li>
      </ul>
    </section>

    <button v-if="semua.length > tampil" class="btn self-center" @click="tampil += 7">Tampilkan lebih lama</button>
  </div>
</template>

<style scoped>
summary { list-style: none; outline-offset: -3px; /* panel memotong garis fokus di luarnya */ }
summary::-webkit-details-marker { display: none; }
.panah { transition: rotate 0.25s; }
.transaksi[open] .panah { rotate: 180deg; }
</style>
