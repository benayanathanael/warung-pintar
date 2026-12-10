<script setup>
// Satu sachet = satu hari stok tersisa (maksimal 7), warnanya mengikuti label.
import { computed, onMounted, ref } from 'vue'
import { gsap, reduced } from '../motion/index.js'

const props = defineProps({ days: { type: Number, required: true }, label: { type: String, required: true } })
const n = computed(() => Math.max(0, Math.min(7, Math.floor(props.days))))
const WARNA = { hijau: 'bg-success', kuning: 'bg-warning', merah: 'bg-error' }
const root = ref(null)
onMounted(() => {
  if (!reduced()) gsap.from(root.value.children, { yPercent: -70, autoAlpha: 0, duration: 0.5, stagger: 0.04, ease: 'back.out(2)' })
})
</script>

<template>
  <span ref="root" class="flex shrink-0 items-start gap-0.5" role="img" :aria-label="`Cukup untuk sekitar ${n} hari`">
    <span v-for="i in 7" :key="i" class="meter-sachet" :class="i <= n ? WARNA[label] : 'bg-base-300'" />
  </span>
</template>
