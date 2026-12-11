<script setup>
import { tr } from '../lib/i18n.js'
// Satu sachet = satu hari stok tersisa (maksimal 7), warnanya mengikuti label.
import { computed } from 'vue'

const props = defineProps({ days: { type: Number, required: true }, label: { type: String, required: true } })
const n = computed(() => Math.max(0, Math.min(7, Math.floor(props.days))))
const WARNA = { hijau: 'bg-success', kuning: 'bg-warning', merah: 'bg-error' }
</script>

<template>
  <span class="flex shrink-0 items-start gap-0.5" role="img" :aria-label="tr('Cukup untuk sekitar {n} hari', { n })">
    <span v-for="i in 7" :key="i" class="meter-sachet" :class="i <= n ? WARNA[label] : 'bg-base-300'" />
  </span>
</template>