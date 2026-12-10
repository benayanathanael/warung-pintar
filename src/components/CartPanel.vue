<script setup>
import { Minus, Plus } from '@lucide/vue'
import { useCart } from '../composables/useCart.js'
import { rupiah } from '../lib/format.js'

defineEmits(['checkout'])
const { items, total, busy, add, dec } = useCart()
</script>

<template>
  <div class="flex flex-col gap-3">
    <h2 class="text-xl font-extrabold">Keranjang</h2>
    <p v-if="!items.length" class="text-base-content/70">Ketuk barang untuk menambahkannya.</p>
    <ul v-auto-animate class="flex max-h-[45dvh] flex-col gap-2 overflow-y-auto">
      <li v-for="i in items" :key="i.product_id" class="flex items-center gap-2">
        <span class="min-w-0 flex-1">
          <span class="block truncate font-semibold">{{ i.name }}</span>
          <span class="text-sm text-base-content/70">{{ rupiah(i.price * i.qty) }}</span>
        </span>
        <button class="btn btn-square" :aria-label="`Kurangi ${i.name}`" @click="dec(i.product_id)">
          <Minus class="size-5" />
        </button>
        <span class="w-8 text-center font-bold">{{ i.qty }}</span>
        <button class="btn btn-square" :aria-label="`Tambah ${i.name}`" @click="add({ id: i.product_id, name: i.name, price: i.price })">
          <Plus class="size-5" />
        </button>
      </li>
    </ul>
    <button class="btn btn-primary btn-lg w-full" :disabled="!items.length || busy" @click="$emit('checkout')">
      Selesai · {{ rupiah(total) }}
    </button>
  </div>
</template>
