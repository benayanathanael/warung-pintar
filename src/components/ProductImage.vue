<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({ product: { type: Object, required: true } })
const failed = ref(false)
const src = computed(() => props.product.photo || (props.product.emoji ? `/emoji/${props.product.emoji}.png` : null))
watch(src, () => (failed.value = false))
</script>

<template>
  <img v-if="src && !failed" :src="src" alt="" class="object-contain" @error="failed = true" />
  <span v-else aria-hidden="true" class="flex items-center justify-center rounded-field bg-base-200 text-2xl font-bold">
    {{ product.name?.slice(0, 1).toUpperCase() }}
  </span>
</template>
