<script setup>
import { tr } from '../lib/i18n.js'
// Struk keluar dari bawah layar, lalu sobek dan jatuh. Hiasan saja: pesan resminya tetap toast.
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { gsap } from '../motion/index.js'
import { CARA_BAYAR, rupiah } from '../lib/format.js'

defineProps({ items: { type: Array, required: true }, total: { type: Number, required: true }, payment: { type: String, required: true }, kembalian: { type: Number, default: 0 } })
const emit = defineEmits(['done'])
const el = ref(null)
let tl
onMounted(() => {
  tl = gsap.timeline({ onComplete: () => emit('done') })
    // tercetak tersendat seperti printer kasir
    .fromTo(el.value, { yPercent: 110 }, { yPercent: 0, duration: 0.7, ease: 'steps(9)' })
    .to(el.value, { rotation: -5, duration: 0.12, ease: 'power1.out' }, '+=0.65')
    .to(el.value, { y: -60, rotation: 9, duration: 0.25, ease: 'power2.out' })
    .to(el.value, { y: () => innerHeight, x: 120, rotation: 70, duration: 0.75, ease: 'power2.in' })
})
onBeforeUnmount(() => tl?.kill())
</script>

<template>
  <Teleport to="body">
    <div class="pointer-events-none fixed inset-x-0 bottom-32 z-50 flex justify-center overflow-visible lg:right-6 lg:bottom-0 lg:left-auto" aria-hidden="true">
      <div class="drop-shadow-xl">
        <div ref="el" class="struk">
          <p class="text-center font-extrabold">{{ tr('Lunas') }} · {{ tr(CARA_BAYAR[payment]) }}</p>
          <ul class="my-3 border-y border-dashed border-[var(--c-line)] py-3 text-sm">
            <li v-for="i in items.slice(0, 5)" :key="i.product_id" class="flex justify-between gap-3">
              <span class="truncate">{{ i.qty }} × {{ i.name }}</span><span>{{ rupiah(i.qty * i.price) }}</span>
            </li>
            <li v-if="items.length > 5">{{ tr('dan {n} barang lain', { n: items.length - 5 }) }}</li>
          </ul>
          <p class="flex justify-between text-lg font-extrabold"><span>{{ tr('Total') }}</span><span>{{ rupiah(total) }}</span></p>
          <p v-if="kembalian" class="flex justify-between text-sm font-semibold"><span>{{ tr('Kembali') }}</span><span>{{ rupiah(kembalian) }}</span></p>
        </div>
      </div>
    </div>
  </Teleport>
</template>