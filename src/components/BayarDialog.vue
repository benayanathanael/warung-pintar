<script setup>
import { tr } from '../lib/i18n.js'
// Langkah terakhir sebelum transaksi disimpan: pembeli membayar dengan apa, dan berapa kembaliannya.
import { computed, nextTick, ref } from 'vue'
import { Banknote, QrCode } from '@lucide/vue'
import { CARA_BAYAR, rupiah, uangCepat } from '../lib/format.js'
import { isTouch } from '../motion/index.js'

const props = defineProps({ total: { type: Number, required: true } })
const emit = defineEmits(['bayar']) // (cara bayar, kembalian)
const dialog = ref(null)
const judul = ref(null)
const kotakUang = ref(null)
const tunai = ref(false) // sedang menghitung kembalian
const uang = ref(0)
const kembalian = computed(() => uang.value - props.total)
defineExpose({
  open() {
    tunai.value = false
    dialog.value.showModal()
  },
})

const PILIHAN = [
  { id: 'tunai', ikon: Banknote, catatan: 'Hitung kembalian' },
  { id: 'qris', ikon: QrCode, catatan: 'Pembayaran sudah masuk' },
]

async function pilih(id) {
  if (id !== 'tunai') return selesai(id, 0)
  uang.value = 0
  tunai.value = true
  await nextTick()
  // di HP keyboard akan menutupi tombol uang cepat, jadi tidak dibuka sendiri
  ;(isTouch() ? judul : kotakUang).value.focus()
}

function ganti() {
  tunai.value = false
  judul.value.focus()
}

function ketik(e) {
  uang.value = Number(e.target.value.replace(/\D/g, '').slice(0, 10))
  e.target.value = uang.value ? uang.value.toLocaleString('id-ID') : ''
}

function selesai(id, kembali) {
  dialog.value.close()
  emit('bayar', id, kembali)
}
</script>

<template>
  <dialog ref="dialog" class="modal modal-bottom sm:modal-middle" aria-labelledby="bayar-judul">
    <div class="modal-box">
      <!-- fokus awal di judul, bukan di tombol: Enter yang tertahan tidak boleh langsung menyimpan -->
      <h2 id="bayar-judul" ref="judul" tabindex="-1" autofocus class="text-xl font-extrabold outline-none">{{ tunai ? tr('Bayar tunai') : tr('Dibayar pakai apa?') }}</h2>
      <p class="tabular mt-1 text-3xl font-extrabold">{{ rupiah(total) }}</p>

      <template v-if="!tunai">
        <div class="mt-4 grid grid-cols-2 gap-3">
          <button v-for="p in PILIHAN" :key="p.id" class="btn btn-primary h-auto flex-col gap-1 py-5" @click="pilih(p.id)">
            <component :is="p.ikon" class="size-9" aria-hidden="true" />
            <span class="text-xl font-extrabold">{{ tr(CARA_BAYAR[p.id]) }}</span>
            <span class="text-sm font-medium">{{ tr(p.catatan) }}</span>
          </button>
        </div>
        <form method="dialog" class="mt-2"><button class="btn btn-ghost w-full">{{ tr('Kembali ke keranjang') }}</button></form>
      </template>

      <form v-else class="mt-4 flex flex-col gap-3" @submit.prevent="selesai('tunai', kembalian)">
        <label for="uang" class="-mb-2 font-semibold">{{ tr('Uang diterima') }}</label>
        <label class="input input-lg tabular w-full text-2xl font-bold">
          Rp
          <input id="uang" ref="kotakUang" :value="uang ? uang.toLocaleString('id-ID') : ''" inputmode="numeric" autocomplete="off" @input="ketik" />
        </label>
        <div class="flex flex-wrap gap-2">
          <button v-for="(n, i) in uangCepat(total)" :key="n" type="button" class="btn tabular flex-1 px-2 whitespace-nowrap" :aria-pressed="uang === n" @click="uang = n">
            {{ i ? rupiah(n) : tr('Uang pas') }}
          </button>
        </div>
        <p class="flex flex-wrap items-center justify-between gap-x-3 rounded-field bg-base-200 px-4 py-3" aria-live="polite">
          <span class="text-lg font-semibold">{{ uang && kembalian < 0 ? tr('Masih kurang') : tr('Kembalian') }}</span>
          <span class="tabular text-2xl font-extrabold sm:text-3xl" :class="{ 'text-error': uang && kembalian < 0 }">{{ uang ? rupiah(Math.abs(kembalian)) : 'Rp –' }}</span>
        </p>
        <button class="btn btn-secondary btn-lg w-full font-extrabold" :disabled="kembalian < 0">{{ tr('Selesai') }}</button>
        <button type="button" class="btn btn-ghost w-full" @click="ganti">{{ tr('Ganti cara bayar') }}</button>
      </form>
    </div>
  </dialog>
</template>