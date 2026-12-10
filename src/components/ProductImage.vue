<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({ product: { type: Object, required: true } })
const failed = ref(false)
// foto milik pengguna, lalu foto bawaan (field `emoji` = nama file di public/produk), lalu inisial
const src = computed(() => props.product.photo || (props.product.emoji ? `/produk/${props.product.emoji}.jpg` : null))
watch(src, () => (failed.value = false))
</script>

<template>
  <img v-if="src && !failed" :src="src" alt="" class="bg-base-200 object-cover" @error="failed = true" />
  <span v-else aria-hidden="true" class="flex items-center justify-center bg-orange-100 text-2xl font-extrabold text-secondary">
    {{ product.name?.slice(0, 1).toUpperCase() }}
  </span>
</template>
