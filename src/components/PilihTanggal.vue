<script setup>
import { locale, tr } from '../lib/i18n.js'
// Kalender sendiri: kalender bawaan browser kecil dan ukurannya tidak bisa diatur.
import { computed, ref } from 'vue'
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from '@lucide/vue'
import { addDays, dayKey, monthCells, pickRange, shiftMonth } from '../lib/date.js'

const dari = defineModel('dari', { type: String, required: true })
const sampai = defineModel('sampai', { type: String, required: true })

const dialog = ref(null)
const draf = ref({ dari: '', sampai: '' })
const hariIni = ref(dayKey(new Date()))
const bulan = ref(hariIni.value.slice(0, 7))

const lokal = (key) => new Date(`${key}T00:00`)
const pendek = new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short', year: 'numeric' })
const lengkap = new Intl.DateTimeFormat(locale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const namaBulan = new Intl.DateTimeFormat(locale(), { month: 'long', year: 'numeric' })
const rentang = (a, b) => (b && a !== b ? pendek.formatRange(lokal(a), lokal(b)) : pendek.format(lokal(a)))
const label = computed(() => (dari.value ? rentang(dari.value, sampai.value) : tr('Semua tanggal')))

function buka() {
  hariIni.value = dayKey(new Date())
  draf.value = { dari: dari.value, sampai: sampai.value }
  bulan.value = (sampai.value || hariIni.value).slice(0, 7)
  dialog.value.showModal()
}

function pakai(a, b) {
  dari.value = a
  sampai.value = b || a
  dialog.value.close()
}
const terakhir = (n) => pakai(dayKey(addDays(new Date(), 1 - n)), hariIni.value)

function warna(key) {
  const { dari: a, sampai: b } = draf.value
  if (key === a || key === b) return 'bg-primary font-extrabold text-primary-content'
  if (b && key > a && key < b) return 'bg-[#f9d9cf]'
  // hari Minggu merah, seperti kalender dinding
  return lokal(key).getDay() ? 'enabled:hover:bg-base-200' : 'text-error enabled:hover:bg-base-200'
}
</script>

<template>
  <button class="btn w-full justify-start sm:w-auto sm:min-w-72" :class="{ 'btn-primary': dari }" :aria-label="tr('Tanggal: {isi}', { isi: label })" @click="buka">
    <CalendarDays class="size-5" aria-hidden="true" />
    <span class="flex-1 text-left">{{ label }}</span>
    <ChevronDown class="size-5" aria-hidden="true" />
  </button>

  <dialog ref="dialog" class="modal modal-bottom sm:modal-middle" aria-labelledby="tanggal-judul">
    <div class="modal-box grid gap-4 sm:w-11/12 sm:max-w-2xl sm:grid-cols-[10rem_1fr] sm:gap-6">
      <div>
        <h2 id="tanggal-judul" class="text-xl font-extrabold">{{ tr('Pilih tanggal') }}</h2>
        <div class="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-1">
          <button class="btn px-1 sm:justify-start sm:px-4" @click="pakai('', '')">{{ tr('Semua') }}</button>
          <button class="btn px-1 sm:justify-start sm:px-4" @click="terakhir(1)">{{ tr('Hari ini') }}</button>
          <button class="btn px-1 sm:justify-start sm:px-4" @click="terakhir(7)">{{ tr('7 hari') }}</button>
          <button class="btn px-1 sm:justify-start sm:px-4" @click="terakhir(30)">{{ tr('30 hari') }}</button>
        </div>
      </div>

      <div>
        <div class="flex items-center justify-between">
          <button class="btn btn-ghost btn-square" :aria-label="tr('Bulan sebelumnya')" @click="bulan = shiftMonth(bulan, -1)"><ChevronLeft class="size-6" /></button>
          <p class="text-xl font-extrabold" aria-live="polite">{{ namaBulan.format(lokal(`${bulan}-01`)) }}</p>
          <button class="btn btn-ghost btn-square" :aria-label="tr('Bulan berikutnya')" :disabled="bulan >= hariIni.slice(0, 7)" @click="bulan = shiftMonth(bulan, 1)"><ChevronRight class="size-6" /></button>
        </div>
        <div class="mt-1 grid grid-cols-7 text-center text-sm font-bold" aria-hidden="true">
          <span v-for="(n, i) in ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']" :key="n" :class="{ 'text-error': i === 0 }">{{ tr(n) }}</span>
        </div>
        <!-- selalu enam baris, supaya tombol bulan tidak bergeser -->
        <div class="mt-1 grid grid-cols-7 grid-rows-[repeat(6,2.75rem)] gap-1">
          <template v-for="(key, i) in monthCells(bulan)" :key="key ?? i">
            <span v-if="!key" />
            <button
              v-else
              class="tabular cursor-pointer rounded-field text-lg font-semibold disabled:cursor-default disabled:opacity-35"
              :class="[warna(key), { 'ring-2 ring-primary ring-inset': key === hariIni }]"
              :disabled="key > hariIni"
              :aria-label="lengkap.format(lokal(key))"
              :aria-pressed="!!draf.dari && key >= draf.dari && key <= (draf.sampai || draf.dari)"
              @click="draf = pickRange(draf, key)"
            >
              {{ Number(key.slice(8)) }}
            </button>
          </template>
        </div>
        <div class="mt-3 flex gap-2">
          <button class="btn btn-ghost" @click="dialog.close()">{{ tr('Batal') }}</button>
          <button class="btn btn-primary flex-1" :disabled="!draf.dari" @click="pakai(draf.dari, draf.sampai)">
            {{ draf.dari ? tr('Pakai {isi}', { isi: rentang(draf.dari, draf.sampai) }) : tr('Klik tanggal awal dan akhir') }}
          </button>
        </div>
      </div>
    </div>
    <form method="dialog" class="modal-backdrop"><button :aria-label="tr('Tutup kalender')" tabindex="-1" /></form>
  </dialog>
</template>