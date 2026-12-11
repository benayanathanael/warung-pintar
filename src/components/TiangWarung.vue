<script setup>
// Tiang kayu warung dengan renteng yang digantung. Hanya hiasan, tapi sachetnya bisa disobek.
import { computed, ref } from 'vue'
import Renteng from './Renteng.vue'
import { tr } from '../lib/i18n.js'

const props = defineProps({ sisi: { type: String, required: true } }) // 'kiri' | 'kanan'

// panjang renteng mengikuti tinggi layar
const jumlah = Math.max(3, Math.min(8, Math.floor((window.innerHeight - 230) / 68)))
const item = computed(() =>
  props.sisi === 'kiri'
    ? { key: 'kopi', short: tr('Kopi'), foil: 'var(--c-pasir)', ink: 'var(--c-ink)', price: 'Rp2.000' }
    : { key: 'mie', short: tr('Mie'), foil: 'var(--c-accent)', ink: '#fff', price: 'Rp3.500' },
)
const renteng = ref(null)
function sobek() {
  renteng.value.tear()
  // habis disobek semua? isi lagi
  if (renteng.value.left === 0) setTimeout(() => renteng.value?.setCount(jumlah), 900)
}
</script>

<template>
  <div class="tiang" :class="`tiang--${sisi}`" aria-hidden="true">
    <span class="kayu" />
    <span class="palang" />
    <span class="gantungan" @click="sobek">
      <Renteng ref="renteng" :item="item" :count="jumlah" size="xs" :phase="sisi === 'kiri' ? 0.4 : 2.1" />
    </span>
  </div>
</template>

<style scoped>
.tiang { display: none; }
@media (min-width: 1280px) {
  .tiang { display: block; position: absolute; bottom: 0; width: 4rem; pointer-events: none; }
  .tiang--kiri { left: 0; --cermin: 1; }
  .tiang--kanan { right: 0; --cermin: -1; }
  .kayu, .palang {
    position: absolute;
    background:
      repeating-linear-gradient(var(--arah), transparent 0 13px, rgb(60 30 10 / 0.25) 13px 15px, transparent 15px 31px),
      linear-gradient(var(--arah), #7a4b2a, #b57c4c 45%, #8a5a3b);
    box-shadow: 0 2px 6px rgb(0 0 0 / 0.35);
  }
  /* tiang tegak dengan umpak batu di bawahnya */
  .kayu { --arah: 90deg; top: 0; bottom: 0; width: 0.8rem; }
  .kayu::after { content: ''; position: absolute; bottom: 0; left: -0.2rem; right: -0.2rem; height: 1.2rem; border-radius: 0.3rem 0.3rem 0 0; background: #c9bfa8; }
  .tiang--kiri .kayu { left: 0.15rem; }
  .tiang--kanan .kayu { right: 0.15rem; }
  /* palang tempat renteng dijepit */
  .palang { --arah: 180deg; top: 1.9rem; width: 3.7rem; height: 0.45rem; border-radius: 0.2rem; }
  .tiang--kiri .palang { left: 0.15rem; }
  .tiang--kanan .palang { right: 0.15rem; }
  .gantungan { position: absolute; top: 2.2rem; cursor: pointer; pointer-events: auto; }
  .tiang--kiri .gantungan { left: 1.1rem; }
  .tiang--kanan .gantungan { right: 1.1rem; }
}
</style>