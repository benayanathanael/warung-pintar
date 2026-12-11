<script setup>
import { tr } from '../lib/i18n.js'
import { computed, ref } from 'vue'
import { useClipboard } from '@vueuse/core'
import { toast } from 'vue-sonner'
import { Copy, Send } from '@lucide/vue'
import { shoppingText, waUrl } from '../lib/shopping.js'

const props = defineProps({
  list: { type: Array, required: true },
  shopName: { type: String, required: true },
})

const dialog = ref(null)
const text = computed(() => shoppingText(props.shopName, new Date(), props.list))
const { copy } = useClipboard({ legacy: true })

defineExpose({ open: () => dialog.value.showModal() })

async function salin() {
  try {
    await copy(text.value)
    toast.success(tr('Daftar disalin'))
  } catch (e) {
    console.error(e)
    toast.error(tr('Tidak bisa menyalin'))
  }
}
</script>

<template>
  <dialog ref="dialog" class="modal modal-bottom sm:modal-middle" aria-labelledby="belanja-judul">
    <div class="modal-box">
      <h2 id="belanja-judul" class="text-xl font-extrabold">{{ tr('Daftar Belanja') }}</h2>
      <p v-if="!list.length" class="py-4">{{ tr('Stok masih cukup. Belum perlu belanja.') }}</p>
      <template v-else>
        <ul class="my-3 divide-y divide-base-300">
          <li v-for="i in list" :key="i.name" class="flex justify-between gap-3 py-2">
            <span>{{ i.name }}</span>
            <strong class="whitespace-nowrap">{{ i.qty }} {{ i.unit }}</strong>
          </li>
        </ul>
        <div class="flex flex-col gap-2">
          <a class="btn btn-primary btn-lg" :href="waUrl(text)" target="_blank" rel="noopener noreferrer">
            <Send class="size-5" aria-hidden="true" /> {{ tr('Kirim ke WhatsApp') }}
          </a>
          <button class="btn" @click="salin"><Copy class="size-5" aria-hidden="true" /> {{ tr('Salin') }}</button>
        </div>
      </template>
      <form method="dialog" class="mt-2"><button class="btn btn-ghost w-full">{{ tr('Tutup') }}</button></form>
    </div>
  </dialog>
</template>