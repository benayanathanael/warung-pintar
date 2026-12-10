import { ref, watch } from 'vue'
import { gsap, reduced } from './index.js'

/** Angka yang bergulir ke nilai baru. `from` diisi untuk animasi pertama (mis. 0 di Dasbor). */
export function useRolling(src, from) {
  const shown = ref(from ?? src.value)
  const o = { v: shown.value }
  watch(
    src,
    (v) => {
      if (reduced()) return (shown.value = o.v = v)
      gsap.to(o, { v, duration: 0.6, ease: 'power3.out', overwrite: true, onUpdate: () => (shown.value = Math.round(o.v)) })
    },
    { immediate: from !== undefined },
  )
  return shown
}
