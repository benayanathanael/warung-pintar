<script setup>
import { tr } from '../lib/i18n.js'
import { computed, ref } from 'vue'
import { toast } from 'vue-sonner'
import { addMove } from '../lib/db.js'

const dialog = ref(null)
const row = ref(null)
const mode = ref('masuk') // 'masuk' | 'hitung' | 'buang'
const qty = ref('')
const saving = ref(false)

defineExpose({
  open(nextRow, nextMode) {
    row.value = nextRow
    mode.value = nextMode
    qty.value = ''
    dialog.value.showModal()
  },
})

const teks = computed(
  () =>
    ({
      masuk: { judul: tr('Barang masuk'), label: tr('Jumlah yang baru dibeli') },
      hitung: { judul: tr('Koreksi stok'), label: tr('Jumlah barang yang ada sekarang') },
      buang: { judul: tr('Buang barang'), label: tr('Jumlah yang dibuang') },
    })[mode.value],
)
const valid = computed(() => Number.isInteger(qty.value) && qty.value >= (mode.value === 'hitung' ? 0 : 1))

async function simpan() {
  if (!valid.value || saving.value) return
  saving.value = true
  try {
    const { product, stock } = row.value
    if (mode.value === 'masuk') await addMove(product.id, qty.value, 'masuk')
    else if (mode.value === 'buang') await addMove(product.id, -qty.value, 'buang')
    else if (qty.value !== stock) await addMove(product.id, qty.value - stock, 'koreksi')
    dialog.value.close()
    toast.success(tr('Stok diperbarui'))
  } catch (e) {
    console.error(e)
    toast.error(tr('Gagal menyimpan stok'))
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <dialog ref="dialog" class="modal modal-bottom sm:modal-middle" aria-labelledby="stok-judul">
    <div class="modal-box">
      <h2 id="stok-judul" class="text-xl font-extrabold">{{ teks.judul }}</h2>
      <p class="text-base-content/80">{{ row?.product.name }} · {{ tr('stok') }} {{ row?.stock }}</p>

      <div v-if="mode !== 'masuk'" role="group" :aria-label="tr('Jenis koreksi')" class="join mt-3 w-full">
        <button type="button" class="btn join-item flex-1" :class="{ 'btn-primary': mode === 'hitung' }" :aria-pressed="mode === 'hitung'" @click="mode = 'hitung'">
          {{ tr('Hitung ulang') }}
        </button>
        <button type="button" class="btn join-item flex-1" :class="{ 'btn-primary': mode === 'buang' }" :aria-pressed="mode === 'buang'" @click="mode = 'buang'">
          {{ tr('Buang (basi/rusak)') }}
        </button>
      </div>

      <form class="mt-3 flex flex-col gap-3" @submit.prevent="simpan">
        <label class="flex flex-col gap-1">
          <span class="font-semibold">{{ teks.label }}</span>
          <input v-model.number="qty" type="number" inputmode="numeric" step="1" min="0" class="input input-lg w-full" autofocus />
        </label>
        <button class="btn btn-primary btn-lg" :disabled="!valid || saving">{{ tr('Simpan') }}</button>
        <button type="button" class="btn btn-ghost" @click="dialog.close()">{{ tr('Batal') }}</button>
      </form>
    </div>
  </dialog>
</template>