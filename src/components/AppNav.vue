<script setup>
import { nextTick, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ShoppingBasket, Package, ReceiptText, ChartColumn, Settings } from '@lucide/vue'
import { reduced } from '../motion/index.js'

const menu = [
  { to: '/', label: 'Kasir', icon: ShoppingBasket },
  { to: '/stok', label: 'Stok', icon: Package },
  { to: '/transaksi', label: 'Transaksi', icon: ReceiptText },
  { to: '/dasbor', label: 'Dasbor', icon: ChartColumn },
  { to: '/pengaturan', label: 'Atur', icon: Settings },
]

// di laptop, menu adalah satu renteng: tiap pindah halaman semuanya berayun dari jepitan.
// WAAPI, bukan GSAP: berjalan di compositor, jadi tidak tersendat selagi halaman baru dipasang.
const REDAM = Array.from({ length: 31 }, (_, k) => (k === 30 ? 0 : Math.exp(-k / 7) * Math.cos((k / 30) * Math.PI * 6)))
const route = useRoute()
const strip = ref(null)
function ayun() {
  if (reduced() || !matchMedia('(min-width: 1024px)').matches) return
  strip.value.querySelectorAll('a').forEach((a, i) =>
    a.animate({ transform: REDAM.map((s) => `translateX(${5 * i * s}px) rotate(${(-5 - i) * s}deg)`) }, { duration: 1600, delay: 40 * i }),
  )
}
onMounted(ayun)
watch(() => route.path, () => nextTick(ayun))
</script>

<template>
  <nav
    aria-label="Menu utama"
    class="fixed inset-x-0 bottom-0 z-30 flex bg-base-100 shadow-[0_-2px_12px_rgb(28_59_45/0.12)] lg:inset-y-0 lg:right-auto lg:w-60 lg:flex-col lg:bg-[var(--c-field)] lg:shadow-none"
  >
    <p class="hidden items-center gap-3 px-4 pt-4 pb-5 text-lg font-extrabold text-[var(--c-paper)] lg:flex">
      <img src="/icons/icon.svg" alt="" class="size-11 rounded-xl ring-2 ring-white/40" /> Warung Pintar
    </p>
    <span class="hidden h-[3px] bg-[var(--c-paper)]/45 lg:block" aria-hidden="true" />
    <div ref="strip" class="contents lg:relative lg:mx-auto lg:block lg:w-40 lg:pt-6">
      <span class="renteng__clip hidden lg:block" style="--clip: 1.5rem" aria-hidden="true" />
      <RouterLink
        v-for="m in menu"
        :key="m.to"
        :to="m.to"
        class="sachet-menu flex min-h-16 flex-1 text-xs font-semibold sm:text-sm text-base-content/80"
        exact-active-class="is-aktif !text-primary lg:!text-white"
      >
        <span class="sachet-menu__isi flex flex-1 flex-col items-center justify-center gap-1">
          <component :is="m.icon" class="size-6 lg:size-[min(2.25rem,4.5svh)]" aria-hidden="true" />
          {{ m.label }}
        </span>
      </RouterLink>
    </div>
  </nav>
</template>

<style scoped>
@media (min-width: 1024px) {
  .sachet-menu { height: min(7.5rem, calc((100svh - 9.5rem) / 5)); will-change: transform; color: var(--c-ink); }
  .sachet-menu__isi {
    --z: 0.45rem;
    position: relative; --kilau: 0.5; font-size: 1.05rem; font-weight: 800; letter-spacing: 0.03em; text-transform: uppercase;
    --warna: var(--c-paper);
    background:
      conic-gradient(from -45deg at bottom, #0000, var(--warna) 1deg 89deg, #0000 90deg) bottom / calc(2 * var(--z)) var(--z) repeat-x,
      conic-gradient(from 135deg at top, #0000, var(--warna) 1deg 89deg, #0000 90deg) top / calc(2 * var(--z)) var(--z) repeat-x,
      linear-gradient(100deg, transparent 25%, rgb(255 255 255 / var(--kilau)) 42%, transparent 58%) 0 calc(var(--z) - 0.5px) / 100% calc(100% - 2 * var(--z) + 1px) no-repeat,
      linear-gradient(var(--warna) 0 0) 0 calc(var(--z) - 0.5px) / 100% calc(100% - 2 * var(--z) + 1px) no-repeat;
  }
  .sachet-menu__isi::before, .sachet-menu__isi::after { content: ''; position: absolute; inset-inline: 0; height: 0.4rem; background: repeating-linear-gradient(90deg, rgb(0 0 0 / 0.14) 0 1px, transparent 1px 4px); }
  .sachet-menu__isi::before { top: var(--z); }
  .sachet-menu__isi::after { bottom: var(--z); }
  .sachet-menu:hover .sachet-menu__isi { --warna: #fff; }
  .sachet-menu.is-aktif .sachet-menu__isi { --kilau: 0.12; --warna: var(--c-accent); }
  .sachet-menu { rotate: 0deg; transform-origin: 50% 0; transition: rotate 0.5s cubic-bezier(0.3, 1.8, 0.5, 1); }
  .sachet-menu:hover { rotate: -3deg; }
}
</style>
