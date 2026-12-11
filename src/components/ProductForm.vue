<script setup>
import { tr } from '../lib/i18n.js'
import { computed, reactive, ref } from 'vue'
import { toast } from 'vue-sonner'
import ProductImage from './ProductImage.vue'
import { saveProduct } from '../lib/db.js'
import { compressPhoto } from '../lib/photo.js'

const GAMBAR = ['mie', 'roti-tawar', 'roti-manis', 'gorengan', 'telur', 'gula', 'kopi', 'teh', 'air', 'minyak', 'beras', 'susu']

const dialog = ref(null)
const form = reactive({})
const saving = ref(false)
const isNew = computed(() => !form.id)

defineExpose({
  open(product) {
    Object.assign(form, {
      id: product?.id,
      name: product?.name ?? '',
      price: product?.price ?? '',
      unit: product?.unit ?? 'pcs',
      emoji: product?.emoji ?? null,
      photo: product?.photo ?? null,
      perishable: product?.perishable ?? false,
      shelf_life_days: product?.shelf_life_days ?? 2,
      stock: 0,
    })
    dialog.value.showModal()
  },
})

async function pilihFoto(event) {
  const file = event.target.files[0]
  event.target.value = ''
  if (!file) return
  try {
    form.photo = await compressPhoto(file)
  } catch (e) {
    toast.error(e.message)
  }
}

async function simpan() {
  if (saving.value) return
  saving.value = true
  try {
    // stok awal boleh dikosongkan (= 0)
    await saveProduct({ ...form }, isNew.value ? (form.stock === '' ? 0 : form.stock) : 0)
    dialog.value.close()
    toast.success(tr('Barang disimpan'))
  } catch (e) {
    toast.error(e.message)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <dialog ref="dialog" class="modal modal-bottom sm:modal-middle" aria-labelledby="barang-judul">
    <div class="modal-box">
      <h2 id="barang-judul" class="text-xl font-extrabold">{{ isNew ? tr('Tambah barang') : tr('Ubah barang') }}</h2>
      <form class="mt-3 flex flex-col gap-3" @submit.prevent="simpan">
        <label class="flex flex-col gap-1">
          <span class="font-semibold">{{ tr('Nama barang') }}</span>
          <input v-model="form.name" class="input w-full" required maxlength="60" />
        </label>
        <div class="grid grid-cols-2 gap-3">
          <label class="flex flex-col gap-1">
            <span class="font-semibold">{{ tr('Harga jual (Rp)') }}</span>
            <input v-model.number="form.price" type="number" inputmode="numeric" min="0" step="1" class="input w-full" required />
          </label>
          <label class="flex flex-col gap-1">
            <span class="font-semibold">{{ tr('Satuan') }}</span>
            <input v-model="form.unit" class="input w-full" maxlength="12" />
          </label>
        </div>
        <label v-if="isNew" class="flex flex-col gap-1">
          <span class="font-semibold">{{ tr('Stok sekarang') }}</span>
          <input v-model.number="form.stock" type="number" inputmode="numeric" min="0" step="1" class="input w-full" />
        </label>

        <fieldset class="flex flex-col gap-2">
          <legend class="font-semibold">{{ tr('Gambar') }}</legend>
          <div class="flex flex-wrap gap-1">
            <button
              v-for="g in GAMBAR"
              :key="g"
              type="button"
              class="size-14 cursor-pointer overflow-hidden rounded-field border-3"
              :class="!form.photo && form.emoji === g ? 'border-primary' : 'border-transparent'"
              :aria-label="tr('Gambar {nama}', { nama: g })"
              :aria-pressed="!form.photo && form.emoji === g"
              @click="((form.emoji = g), (form.photo = null))"
            >
              <img :src="`/produk/${g}.jpg`" alt="" class="size-full object-cover" />
            </button>
          </div>
          <div class="flex items-center gap-3">
            <ProductImage v-if="form.photo" :product="form" class="size-16 rounded-field" />
            <label class="flex flex-1 flex-col gap-1 text-sm">
              <span>{{ tr('Atau pakai foto') }}</span>
              <input type="file" accept="image/*" class="file-input w-full" @change="pilihFoto" />
            </label>
          </div>
        </fieldset>

        <label class="flex min-h-12 items-center gap-3">
          <input v-model="form.perishable" type="checkbox" class="toggle toggle-primary" />
          <span class="font-semibold">{{ tr('Mudah basi') }}</span>
        </label>
        <label v-if="form.perishable" class="flex flex-col gap-1">
          <span class="font-semibold">{{ tr('Tahan berapa hari?') }}</span>
          <input v-model.number="form.shelf_life_days" type="number" inputmode="numeric" min="1" step="1" class="input w-full" required />
        </label>

        <button class="btn btn-primary btn-lg" :disabled="saving">{{ tr('Simpan') }}</button>
        <button type="button" class="btn btn-ghost" @click="dialog.close()">{{ tr('Batal') }}</button>
      </form>
    </div>
  </dialog>
</template>