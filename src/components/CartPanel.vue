<script setup>
import { Minus, Plus, ShoppingCart } from '@lucide/vue'
import ProductImage from './ProductImage.vue'
import { useCart } from '../composables/useCart.js'
import { rupiah } from '../lib/format.js'
import { useRolling } from '../motion/rolling.js'

defineProps({ products: { type: Map, required: true } })
defineEmits(['checkout'])
const { items, total, count, busy, add, dec } = useCart()
const totalBergulir = useRolling(total)
</script>

<template>
  <div class="flex flex-col gap-3">
    <h2 class="flex items-center justify-between text-xl font-extrabold">
      Keranjang <span data-cart-target class="badge badge-neutral">{{ count }}</span>
    </h2>
    <div v-if="!items.length" class="flex flex-1 flex-col items-center justify-center gap-2 py-6 text-center text-base-content/80">
      <ShoppingCart class="size-12 opacity-40" aria-hidden="true" />
      <p>Pilih barang untuk menambahkannya.</p>
    </div>
    <ul v-auto-animate class="flex max-h-[45dvh] min-h-0 flex-col gap-3 overflow-y-auto lg:max-h-none" :class="{ 'flex-1': items.length }">
      <li v-for="i in items" :key="i.product_id" class="flex items-center gap-2">
        <ProductImage :product="products.get(i.product_id) ?? i" class="size-12 shrink-0 rounded-field" />
        <span class="min-w-0 flex-1">
          <span class="block truncate font-semibold">{{ i.name }}</span>
          <span class="text-sm font-bold text-primary">{{ rupiah(i.price * i.qty) }}</span>
        </span>
        <button class="btn btn-square" :aria-label="`Kurangi ${i.name}`" @click="dec(i.product_id)">
          <Minus class="size-5" />
        </button>
        <span class="w-7 text-center font-bold">{{ i.qty }}</span>
        <button class="btn btn-square" :aria-label="`Tambah ${i.name}`" @click="add({ id: i.product_id, name: i.name, price: i.price })">
          <Plus class="size-5" />
        </button>
      </li>
    </ul>
    <div class="flex items-center justify-between border-t border-dashed border-base-300 pt-3">
      <span class="font-semibold">Total</span>
      <span class="tabular text-2xl font-extrabold">{{ rupiah(totalBergulir) }}</span>
    </div>
    <button class="btn btn-secondary btn-lg w-full font-extrabold" aria-keyshortcuts="Control+Enter" :disabled="!items.length || busy" @click="$emit('checkout')">
      Selesai <kbd class="kbd kbd-sm hidden border-white/40 bg-white/15 lg:inline-flex" aria-hidden="true">Ctrl Enter</kbd>
    </button>
  </div>
</template>
