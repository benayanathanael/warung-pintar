<script setup>
// Untaian sachet tergantung pada jepitan. Berayun seperti pegas teredam (angin diam + pointer),
// sachet paling bawah sobek dan jatuh. Posisi diam ada di CSS, ticker hanya menambah ayunan,
// jadi tanpa JS atau dengan reduced motion renteng tetap tampil lurus.
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { gsap, reduced, wind, useWind } from '../motion/index.js'

const props = defineProps({
  item: { type: Object, required: true }, // { key | img, short, foil, ink, price }
  count: { type: Number, required: true },
  size: { type: String, default: 'sm' },
  phase: { type: Number, default: 0 },
})
const emit = defineEmits(['tear'])

// sachet terlalu banyak digeser = ditarik, bukan diketuk
const TARIK = 8

let uid = 0
const slots = ref(Array.from({ length: props.count }, () => ({ id: uid++, gone: false, fresh: false })))
const left = computed(() => slots.value.filter((s) => !s.gone).length)
const root = ref(null)
const els = new Map()
const setEl = (id) => (el) => {
  if (!el) return els.delete(id)
  els.set(id, el)
  const s = slots.value.find((x) => x.id === id)
  if (s?.fresh && !reduced()) {
    s.fresh = false
    gsap.from(el.firstElementChild, { scaleY: 0, autoAlpha: 0, transformOrigin: '50% 0%', duration: 0.55, ease: 'back.out(2)' })
  }
}

function tear() {
  const s = slots.value.findLast((x) => !x.gone)
  if (!s) return
  s.gone = true
  emit('tear', left.value)
  const el = els.get(s.id)
  const drop = () => (slots.value = slots.value.filter((x) => x !== s))
  if (reduced() || !el) return drop()
  const r = gsap.utils.random
  gsap.set(el, last.get(s.id) ?? {}) // samakan cache GSAP dengan transform yang ditulis ticker
  gsap.timeline({ onComplete: drop })
    .to(el, { rotation: `+=${r(-14, 14)}`, duration: 0.09, ease: 'power1.out' })
    .to(el, { y: `+=${innerHeight * 0.9}`, x: `+=${r(-80, 80)}`, rotation: `+=${r(-120, 120)}`, duration: 1.05, ease: 'power2.in' })
    .to(el, { autoAlpha: 0, duration: 0.25 }, '-=0.25')
}

function add(n) {
  for (let i = 0; i < n; i++) slots.value.push({ id: uid++, gone: false, fresh: true })
}

/** Ubah jumlah sachet: sobek dari bawah atau tambah ke bawah. */
function setCount(n) {
  while (left.value > n) tear()
  if (left.value < n) add(n - left.value)
}
defineExpose({ tear, setCount, left })

// Fisika: sudut theta (derajat) dan kecepatan sudut omega.
let theta = 0
let omega = 0
let h = 0
let visible = false
const box = { left: 0, top: 0, w: 0, h: 0 }
const last = new Map()
let io
let offWind = () => {}
const clip = ref(null)

function step(t) {
  if (!visible || !root.value) return
  const dt = Math.min(gsap.ticker.deltaRatio(60), 3) / 60
  // angin diam: sekitar ±2 derajat
  const idle = Math.sin(t * 0.8 + props.phase) * 38 + Math.sin(t * 1.9 + props.phase * 2) * 14
  const dx = Math.abs(wind.x - (box.left + box.w / 2))
  const top = box.top - scrollY
  const push = dx < 140 && wind.y > top && wind.y < top + box.h ? gsap.utils.clamp(-500, 500, wind.vx * 9) * (1 - dx / 140) : 0
  // scroll cepat ikut menggoyang, arah tiap renteng berbeda
  const guncang = gsap.utils.clamp(-300, 300, wind.scroll * 6) * Math.sin(props.phase + 1)
  if (tarik) {
    // ditarik: ujung bawah mengikuti jari; kecepatannya terbawa saat dilepas
    const sudut = gsap.utils.clamp(-40, 40, (-Math.atan2(tarik.dx, box.h * 0.6) * 180) / Math.PI)
    const geser = (sudut - theta) * Math.min(1, dt * 14)
    omega = geser / Math.max(dt, 0.004)
    theta += geser
  } else {
    // sudut positif membawa ujung bawah ke kiri, jadi dorongan pointer dibalik
    omega += (-22 * theta - 2.4 * omega + idle - push + guncang) * dt
    theta = gsap.utils.clamp(-40, 40, theta + omega * dt)
  }

  gsap.set(clip.value, { rotation: theta * 0.4 })
  let x = 0
  let y = 0
  let a = theta
  // j = urutan di array (posisi CSS diam), rantai hanya melewati sachet yang belum jatuh
  slots.value.forEach((s, j) => {
    if (s.gone) return
    const el = els.get(s.id)
    if (el) {
      const v = { x, y: y - j * h, rotation: a }
      last.set(s.id, v)
      el.style.transform = `translate(${v.x}px, ${v.y}px) rotate(${v.rotation}deg)`
    }
    const rad = (a * Math.PI) / 180
    x -= Math.sin(rad) * h
    y += Math.cos(rad) * h
    a += theta * 0.22 * Math.min(1, 4 / slots.value.length) // renteng panjang melengkung lebih halus
  })
}

let tarik = null
let habisTarik = false
function pegang(e) {
  habisTarik = false
  if (reduced()) return
  const x0 = e.clientX
  tarik = { dx: 0 }
  root.value.classList.add('is-tarik')
  const geser = (ev) => {
    tarik.dx = ev.clientX - x0
    if (Math.abs(tarik.dx) > TARIK) habisTarik = true
  }
  const lepas = () => {
    tarik = null
    root.value?.classList.remove('is-tarik')
    removeEventListener('pointermove', geser)
    removeEventListener('pointerup', lepas)
    removeEventListener('pointercancel', lepas)
  }
  addEventListener('pointermove', geser)
  addEventListener('pointerup', lepas)
  addEventListener('pointercancel', lepas)
}
// klik setelah menarik tidak menyobek
function saring(e) {
  if (!habisTarik) return
  habisTarik = false
  e.stopPropagation()
}

function measure() {
  h = els.values().next().value?.offsetHeight ?? 0
  const r = root.value?.getBoundingClientRect()
  if (r) Object.assign(box, { left: r.left + scrollX, top: r.top + scrollY, w: r.width, h: r.height })
}

onMounted(() => {
  measure()
  addEventListener('resize', measure)
  if (reduced()) return
  offWind = useWind()
  // diukur ulang saat masuk layar: posisi bisa bergeser karena animasi masuk atau isi di atasnya
  io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    root.value?.classList.toggle('is-hidup', visible)
    if (visible) measure()
  })
  io.observe(root.value)
  gsap.ticker.add(step)
})
onBeforeUnmount(() => {
  removeEventListener('resize', measure)
  gsap.ticker.remove(step)
  io?.disconnect()
  offWind()
})
</script>

<template>
  <span ref="root" class="renteng" :class="`renteng--${size}`" :style="{ '--n': slots.length }" @pointerdown="pegang" @click.capture="saring" @dragstart.prevent>
    <span ref="clip" class="renteng__clip" aria-hidden="true" />
    <span
      v-for="(s, i) in slots"
      :key="s.id"
      :ref="setEl(s.id)"
      class="sachet"
      :style="{ '--i': i, '--foil': item.foil, '--ink': item.ink }"
      aria-hidden="true"
    >
      <span class="sachet__body">
        <span class="sachet__name">{{ item.short }}</span>
        <img v-if="item.img || item.key" :src="item.img || `/produk/${item.key}.jpg`" alt="" class="sachet__img" loading="lazy" decoding="async" />
        <span class="sachet__price">{{ item.price }}</span>
      </span>
    </span>
  </span>
</template>
