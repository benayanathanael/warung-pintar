<script setup>
// Langkah terakhir sebelum transaksi disimpan: pembeli membayar dengan apa.
import { ref } from 'vue'
import { Banknote, QrCode } from '@lucide/vue'
import { CARA_BAYAR, rupiah } from '../lib/format.js'

defineProps({ total: { type: Number, required: true } })
const emit = defineEmits(['bayar'])
const dialog = ref(null)
defineExpose({ open: () => dialog.value.showModal() })

const PILIHAN = [
  { id: 'tunai', ikon: Banknote, catatan: 'Uang sudah diterima' },
  { id: 'qris', ikon: QrCode, catatan: 'Pembayaran sudah masuk' },
]

function pilih(id) {
  dialog.value.close()
  emit('bayar', id)
}
</script>

<template>
  <dialog ref="dialog" class="modal modal-bottom sm:modal-middle" aria-labelledby="bayar-judul">
    <div class="modal-box">
      <!-- fokus awal di judul, bukan di tombol: Enter yang tertahan tidak boleh langsung menyimpan -->
      <h2 id="bayar-judul" tabindex="-1" autofocus class="text-xl font-extrabold outline-none">Dibayar pakai apa?</h2>
      <p class="tabular mt-1 text-3xl font-extrabold">{{ rupiah(total) }}</p>
      <div class="mt-4 grid grid-cols-2 gap-3">
        <button v-for="p in PILIHAN" :key="p.id" class="btn btn-primary h-auto flex-col gap-1 py-5" @click="pilih(p.id)">
          <component :is="p.ikon" class="size-9" aria-hidden="true" />
          <span class="text-xl font-extrabold">{{ CARA_BAYAR[p.id] }}</span>
          <span class="text-sm font-medium">{{ p.catatan }}</span>
        </button>
      </div>
      <form method="dialog" class="mt-2"><button class="btn btn-ghost w-full">Kembali ke keranjang</button></form>
    </div>
  </dialog>
</template>
