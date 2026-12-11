<script setup>
import { tr } from '../lib/i18n.js'
import { computed, onMounted, onUnmounted, ref } from 'vue'

const props = defineProps({
  variant: { type: String, default: 'red' }        
})
const emit = defineEmits(['done'])

const roofPath = 'M78 22H142Q160 50 182 80H38Q60 50 78 22Z'
const stripes = [0, 2, 4, 6].map(i =>
  `${78 + i * 8},22 ${78 + (i + 1) * 8},22 ${38 + (i + 1) * 18},80 ${38 + i * 18},80`)
const scallops = computed(() => {
  const n = 7, w = 144 / n
  return Array.from({ length: n }, (_, i) => {
    const x = 38 + i * w
    return { x, d: `M${x.toFixed(1)} 80 h${w.toFixed(1)} a${(w / 2).toFixed(1)} ${(w / 2).toFixed(1)} 0 0 1 -${w.toFixed(1)} 0 z` }
  })
})
const NAME = 'StockWise'
const letters = NAME.split('')

const nameEl = ref(null)
const nameW = ref(0)
const nameH = ref(0)
const measure = () => {
  if (!nameEl.value) return
  const r = nameEl.value.getBoundingClientRect()
  nameW.value = Math.ceil(r.width)
  nameH.value = Math.ceil(r.height)
}

const eyes = [{ cx: 90, cy: 118 }, { cx: 130, cy: 118 }]
const eyeEls = ref([])
const gaze = ref([{ x: 0, y: 0 }, { x: 0, y: 0 }])
const onMove = (ev) => {
  gaze.value = eyeEls.value.map((el) => {
    const r = el.getBoundingClientRect()
    const dx = ev.clientX - (r.left + r.width / 2)
    const dy = ev.clientY - (r.top + r.height / 2)
    const d = Math.hypot(dx, dy) || 1
    const k = Math.min(1, d / 180) 
    return { x: (dx / d) * k, y: (dy / d) * k }
  })
}
const onLeave = () => { gaze.value = [{ x: 0, y: 0 }, { x: 0, y: 0 }] }
const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

const HOLD_MS = 600   
const FADE_MS = 700  
const leaving = ref(false)
let doneTimer = null
let finished = false
const startExit = (hold = HOLD_MS) => {
  if (finished) return
  finished = true
  doneTimer = setTimeout(() => {
    leaving.value = true                                  
    doneTimer = setTimeout(() => emit('done'), FADE_MS)   
  }, hold)
}
const onLetterEnd = (ev, i) => {
  if (ev.animationName.includes('bounce') && i === letters.length - 1) startExit()
}

onMounted(() => {
  if (!reduceMotion) {
    window.addEventListener('pointermove', onMove)
    document.addEventListener('pointerleave', onLeave)
  } else {
    startExit(1500)
  }
  measure()
  document.fonts?.ready.then(measure)
  window.addEventListener('resize', measure)
})
onUnmounted(() => {
  clearTimeout(doneTimer)
  window.removeEventListener('pointermove', onMove)
  document.removeEventListener('pointerleave', onLeave)
  window.removeEventListener('resize', measure)
})
</script>

<template>
  <div class="loader" :class="[variant, { leaving }]" role="status" :aria-label="tr('Memuat StockWise')">
    <div class="row">
      <div class="idle">
        <svg class="logo" viewBox="0 0 220 190" aria-hidden="true">
          <g class="part base"><rect x="42" y="156" width="136" height="16" rx="6" fill="var(--dark)" /></g>
          <g class="part posts">
            <rect x="52" y="90" width="10" height="68" fill="var(--wood)" />
            <rect x="158" y="90" width="10" height="68" fill="var(--wood)" />
          </g>
          <g class="part face">
            <rect x="62" y="90" width="96" height="68" fill="var(--skin)" />
            <g class="eyes">
              <g class="eye" v-for="(e, i) in eyes" :key="i" ref="eyeEls">
                <g class="look" :style="{ transform: `translate(${gaze[i].x * 3.2}px, ${gaze[i].y * 4}px)` }">
                  <ellipse :cx="e.cx" :cy="e.cy" rx="7" ry="9" fill="#2A2927" />
                  <circle class="shine" :cx="e.cx + 2.5" :cy="e.cy - 3.5" r="2.6" fill="#fff"
                    :style="{ transform: `translate(${gaze[i].x * 2.2}px, ${gaze[i].y * 2.6}px)` }" />
                </g>
              </g>
            </g>
            <ellipse cx="76" cy="132" rx="7" ry="4.5" fill="var(--blush)" opacity=".6" />
            <ellipse cx="144" cy="132" rx="7" ry="4.5" fill="var(--blush)" opacity=".6" />
            <path d="M97 134Q110 150 123 134Z" fill="#7A2E24" stroke="#2A2927" stroke-width="2.5" stroke-linejoin="round" />
            <path d="M103 140Q110 146 117 140Q110 137 103 140Z" fill="#E98A7B" />
          </g>
          <g class="part awning">
            <rect x="70" y="14" width="80" height="9" rx="4.5" fill="var(--dark)" />
            <path :d="roofPath" fill="var(--roof)" />
            <polygon v-for="s in stripes" :key="s" :points="s" fill="var(--roof2)" />
            <path :d="roofPath" fill="none" stroke="var(--dark)" stroke-width="3" stroke-linejoin="round" />
            <template v-for="(s, i) in scallops" :key="i">
              <path :d="s.d" fill="#fff" stroke="var(--dark)" stroke-width="3" stroke-linejoin="round" />
              <circle v-if="i" :cx="s.x" cy="86" r="4" fill="var(--dark)" />
            </template>
          </g>
        </svg>
      </div>

      <div class="nameBox" :style="{ '--namew': nameW + 'px', '--nameh': nameH + 'px' }">
        <h1 class="name" ref="nameEl" aria-hidden="true">
          <span v-for="(ch, i) in letters" :key="i" :style="{ '--i': i }"
                @animationend="onLetterEnd($event, i)">{{ ch }}</span>
        </h1>
      </div>
    </div>
  </div>
</template>

<style scoped>
.loader {
  --bg: #EFF4F2; --ink: #2A2927; --name: #4B776D;
  --roof: #4B776D; --roof2: #5A7F63; --dark: #5D5A56; --wood: #A67C52; --skin: #F3D7B0; --blush: #D8A164;
  position: fixed; inset: 0; display: grid; place-content: center;
  z-index: 110;
  background: var(--bg); color: var(--ink);
  padding: env(safe-area-inset-top, 0) 20px env(safe-area-inset-bottom, 0);
  --fade: 700ms;
  transition: opacity var(--fade) ease, transform var(--fade) ease;
}

.loader.leaving { opacity: 0; transform: scale(1.04); pointer-events: none; }
.loader.red { --roof: #C8372D; --roof2: #E4574B; --dark: #2F4A8C; --wood: #8A5A3B; --skin: #F6D3A8; --blush: #F08A7A; --name: #C8372D; }
@media (prefers-color-scheme: dark) {
  .loader { --bg: #1C2321; --ink: #EEEBE6; --name: #8FC7B8; }
  .loader.red { --name: #F0776C; }
}

.row { display: flex; align-items: center; justify-content: center; }
.logo { width: clamp(150px, 26vw, 250px); height: auto; overflow: visible; display: block; }
.part { transform-box: fill-box; opacity: 0; animation-timing-function: linear; }

.base   { transform-origin: 50% 100%; animation: popBase .8s .2s both; }
.posts  { transform-origin: 50% 100%; animation: jump .8s 1.0s both; }
.face   { transform-origin: 50% 100%; animation: popFace .8s 1.7s both; }
.awning { transform-origin: 50% 100%; animation: drop .95s 2.9s both; }
.look, .shine { transition: transform .12s ease-out; }
.eyes .eye { transform-box: fill-box; transform-origin: 50% 50%; animation: blink .32s 2.55s 2, blinkLoop 2.6s 4.2s infinite; }

.idle { transform-origin: 50% 100%; animation: tilt .95s 4.3s ease-in-out both, sway 3.2s 5.25s ease-in-out infinite; }

.nameBox {
  position: relative; flex: none; width: 0; height: var(--nameh); margin-left: 0;
  animation: openSlot .85s 4.3s cubic-bezier(.34, 1.25, .5, 1) both;
}

.name {
  position: absolute; left: 0; top: 50%; transform: translateY(-50%); margin: 0; display: flex; white-space: nowrap;
  font: 800 clamp(36px, 7vw, 64px)/1 "Bricolage Grotesque", "Trebuchet MS", sans-serif;
  letter-spacing: -.02em; color: var(--name);
}
.name span {
  display: inline-block; opacity: 0; transform-origin: 50% 100%;
  animation: hop .65s calc(4.9s + var(--i) * .07s) both,
             bounce 1.25s calc(5.9s + var(--i) * .09s) 2 ease-in-out both;
}

@keyframes openSlot { from { width: 0; margin-left: 0; } to { width: var(--namew); margin-left: 28px; } }
@keyframes openSlotV { from { height: 0; margin-top: 0; } to { height: var(--nameh); margin-top: 16px; } }
@keyframes popBase {
  0%   { opacity: 0; transform: scale(0, .2); }
  50%  { opacity: 1; transform: scale(1.14, 1.3); }
  72%  { transform: scale(.95, .82); }
  88%  { transform: scale(1.02, 1.06); }
  100% { opacity: 1; transform: none; }
}
@keyframes jump {
  0%   { opacity: 0; transform: translateY(70px) scaleY(.4); }
  40%  { opacity: 1; transform: translateY(-28px) scaleY(1.15); }
  62%  { transform: translateY(0) scaleY(.86); }
  80%  { transform: translateY(-7px) scaleY(1.04); }
  100% { opacity: 1; transform: none; }
}
@keyframes popFace {
  0%   { opacity: 0; transform: translateY(40px) scale(.2); }
  50%  { opacity: 1; transform: translateY(-20px) scale(1.12, 1.18); }
  70%  { transform: translateY(0) scale(1.06, .88); }
  86%  { transform: translateY(-3px) scale(.99, 1.03); }
  100% { opacity: 1; transform: none; }
}
@keyframes drop {
  0%   { opacity: 0; transform: translateY(-150px) scale(.92, 1.15); }
  45%  { opacity: 1; transform: translateY(12px) scale(1.06, .86); }
  62%  { transform: translateY(-16px) scale(.97, 1.06); }
  80%  { transform: translateY(4px) scale(1.02, .97); }
  100% { opacity: 1; transform: none; }
}
@keyframes blink { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(.08); } }
@keyframes blinkLoop {
  0%, 6%, 12%, 18%, 100% { transform: scaleY(1); }
  3%, 15% { transform: scaleY(.08); }
}
@keyframes tilt {
  0%   { transform: rotate(0); }
  25%  { transform: rotate(-9deg); }
  55%  { transform: rotate(7deg); }
  80%  { transform: rotate(-3deg); }
  100% { transform: rotate(0); }
}
@keyframes sway { 0%, 100% { transform: rotate(0); } 25% { transform: rotate(2.5deg); } 75% { transform: rotate(-2.5deg); } }
@keyframes hop {
  0%   { opacity: 0; transform: translateY(34px) scale(.6); }
  50%  { opacity: 1; transform: translateY(-30px) scale(.95, 1.18); }
  72%  { transform: translateY(0) scale(1.08, .86); }
  100% { opacity: 1; transform: none; }
}
@keyframes bounce {
  0%, 100% { transform: translateY(0) scale(1, 1); }
  30%      { transform: translateY(-24px) scale(.95, 1.12); }
  58%      { transform: translateY(0) scale(1.1, .86); }
  78%      { transform: translateY(-5px) scale(1, 1); }
}

@media (max-width: 560px) {
  .row { flex-direction: column; }
  .nameBox { width: var(--namew); height: 0; animation-name: openSlotV; }
  .name { left: 50%; transform: translate(-50%, -50%); }
}
@media (prefers-reduced-motion: reduce) {
  .part, .name span, .eyes .eye, .idle { animation: none !important; opacity: 1 !important; transform: none !important; }
  .nameBox { animation: none !important; width: var(--namew); margin-left: 28px; }
  @media (max-width: 560px) { .nameBox { width: var(--namew); height: var(--nameh); margin: 16px 0 0; } }
}
</style>