<script setup>
import { tr } from '../lib/i18n.js'
import { ShoppingBasket, Package, ReceiptText, ChartColumn, Settings } from '@lucide/vue'
import TiangWarung from './TiangWarung.vue'

const menu = [
  { to: '/', label: 'Kasir', icon: ShoppingBasket },
  { to: '/stok', label: 'Stok', icon: Package },
  { to: '/transaksi', label: 'Transaksi', icon: ReceiptText },
  { to: '/dasbor', label: 'Dasbor', icon: ChartColumn },
  { to: '/pengaturan', label: 'Atur', icon: Settings },
]

</script>

<template>
  <nav
    :aria-label="tr('Menu utama')"
    class="fixed inset-x-0 bottom-0 z-30 flex bg-base-100 shadow-[0_-2px_12px_rgb(28_59_45/0.12)] lg:inset-y-0 lg:right-auto lg:w-60 xl:w-72 lg:flex-col lg:bg-[var(--c-field)] lg:shadow-none"
  >
    <p class="hidden items-center gap-3 px-4 pt-4 pb-5 text-lg font-extrabold text-[var(--c-paper)] lg:flex">
      <img src="/icons/icon.svg" alt="" class="size-11" /> StockWise
    </p>
    <span class="atap hidden lg:block" aria-hidden="true" />
    <div class="contents lg:relative lg:mx-auto lg:block lg:w-40 lg:pt-6">
      <span class="renteng__clip hidden lg:block" style="--clip: 1.5rem" aria-hidden="true" />
      <RouterLink
        v-for="m in menu"
        :key="m.to"
        :to="m.to"
        class="sachet-menu flex min-h-16 flex-1 text-xs font-semibold sm:text-sm text-base-content/80"
        exact-active-class="is-aktif !text-primary lg:!text-white"
      >
        <span class="sachet-menu__isi flex flex-1 flex-col items-center justify-center gap-1">
          <span class="bulat">
            <component :is="m.icon" class="size-6 lg:size-[min(1.6rem,3.2svh)]" aria-hidden="true" />
          </span>
          {{ tr(m.label) }}
          <!-- wajah kecil: hanya muncul di sachet halaman yang sedang dibuka -->
          <svg class="wajah" viewBox="0 0 48 14" aria-hidden="true">
            <ellipse class="mata" cx="15" cy="5" rx="2.4" ry="3" />
            <ellipse class="mata" cx="33" cy="5" rx="2.4" ry="3" />
            <path d="M20 7q4 6 8 0z" />
            <ellipse class="pipi" cx="6" cy="9" rx="4.5" ry="2.6" />
            <ellipse class="pipi" cx="42" cy="9" rx="4.5" ry="2.6" />
          </svg>
        </span>
      </RouterLink>
    </div>

    <TiangWarung sisi="kiri" class="top-28!" />

    <!-- kucing warung, tidur-tiduran di bawah renteng -->
    <div class="kucing" aria-hidden="true">
      <p class="balon">{{ tr('Semangat jualan!') }}</p>
      <svg viewBox="0 0 120 84" width="108" height="76">
        <path class="ekor" d="M86 70q26 2 22-22" fill="none" stroke="#e8964a" stroke-width="9" stroke-linecap="round" />
        <ellipse cx="62" cy="63" rx="32" ry="19" fill="#f2ab5e" />
        <path d="M22 34 24 8 43 22ZM74 34 72 8 53 22Z" fill="#f2ab5e" stroke="#f2ab5e" stroke-width="5" stroke-linejoin="round" />
        <path d="M27 24 28 15 35 21ZM69 24 68 15 61 21Z" fill="#f6c3b4" />
        <ellipse cx="48" cy="43" rx="30" ry="25" fill="#f2ab5e" />
        <path d="M42 20v8M48 19v10M54 20v8" stroke="#d67f36" stroke-width="3" stroke-linecap="round" />
        <ellipse cx="48" cy="52" rx="16" ry="11" fill="#fff4e4" />
        <g class="kedip" fill="#2a2927">
          <ellipse cx="36" cy="42" rx="3.4" ry="4.4" />
          <ellipse cx="60" cy="42" rx="3.4" ry="4.4" />
        </g>
        <path d="M45 48h6l-3 3.5Z" fill="#c8372d" />
        <path d="M42 54q3 4 6 0q3 4 6 0" fill="none" stroke="#2a2927" stroke-width="1.8" stroke-linecap="round" />
        <ellipse cx="27" cy="52" rx="5" ry="3" fill="#ee3a24" opacity=".35" />
        <ellipse cx="69" cy="52" rx="5" ry="3" fill="#ee3a24" opacity=".35" />
        <ellipse cx="38" cy="78" rx="9" ry="5.5" fill="#fff4e4" />
        <ellipse cx="60" cy="78" rx="9" ry="5.5" fill="#fff4e4" />
      </svg>
    </div>
  </nav>
</template>

<style scoped>
.wajah, .kucing { display: none; }
@media (min-width: 1024px) {
  /* atap warung bergaris dengan tepi bergelombang */
  .atap {
    --l: 2rem;
    position: relative; z-index: 1; height: 0.7rem; flex-shrink: 0;
    background: repeating-linear-gradient(90deg, var(--c-accent) 0 var(--l), #fff4e4 0 calc(2 * var(--l)));
  }
  .atap::after {
    content: ''; position: absolute; top: 100%; inset-inline: 0; height: calc(var(--l) / 2);
    background:
      radial-gradient(circle at 50% 0, var(--c-accent) calc(var(--l) / 2 - 0.5px), #0000 calc(var(--l) / 2)) 0 0 / calc(2 * var(--l)) 100%,
      radial-gradient(circle at 50% 0, #fff4e4 calc(var(--l) / 2 - 0.5px), #0000 calc(var(--l) / 2)) var(--l) 0 / calc(2 * var(--l)) 100%;
  }
  /* ikon di dalam lingkaran, seperti gambar produk di sachet */
  .bulat {
    display: grid; place-items: center; width: min(2.7rem, 5.4svh); aspect-ratio: 1; border-radius: 50%;
    background: #fff; color: var(--c-ink); box-shadow: 0 0 0 3px rgb(238 58 36 / 0.22);
    transition: scale 0.4s cubic-bezier(0.3, 1.8, 0.5, 1), rotate 0.4s cubic-bezier(0.3, 1.8, 0.5, 1);
  }
  .sachet-menu:hover .bulat { scale: 1.15; rotate: -10deg; }
  .sachet-menu.is-aktif .bulat { color: var(--c-accent); box-shadow: 0 0 0 3px rgb(255 255 255 / 0.5); }
  .wajah .pipi { fill: #ffc2b4; }
  .wajah .mata, .kucing .kedip { transform-box: fill-box; transform-origin: center; animation: kedip 4s infinite; }
  .sachet-menu { height: min(7.5rem, calc((100svh - 9.5rem) / 5)); color: var(--c-ink); }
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

  .sachet-menu__isi { transition: opacity 0.35s, filter 0.35s; }
  .sachet-menu:not(.is-aktif) .sachet-menu__isi { opacity: 0.45; filter: saturate(0.3); }
  .sachet-menu:not(.is-aktif):is(:hover, :focus-visible) .sachet-menu__isi { opacity: 1; filter: none; }

  /* tersobek: tepi atas compang-camping, miring, dan lepas dari sachet di atasnya */
  .sachet-menu.is-aktif { z-index: 2; rotate: 0deg; filter: drop-shadow(0 6px 5px rgb(0 0 0 / 0.45)); }
  .sachet-menu.is-aktif .sachet-menu__isi {
    clip-path: polygon(0 8%, 7% 3%, 13% 6%, 22% 1%, 30% 5%, 37% 2%, 46% 6%, 55% 1%, 61% 5%, 70% 0, 79% 6%, 86% 2%, 93% 5%, 100% 0, 100% 100%, 0 100%);
    transform: translate(0.4rem, 0.45rem) rotate(5deg);
    animation: tersobek 0.6s cubic-bezier(0.3, 1.6, 0.5, 1);
  }
}
@keyframes tersobek {
  0% { transform: none; }
  30% { transform: translate(-0.2rem, 0.15rem) rotate(-4deg); }
  60% { transform: translate(0.6rem, 0.8rem) rotate(11deg); }
}
/* kucing hanya bila layarnya cukup tinggi; sachet dipendekkan sedikit supaya muat */
@media (min-width: 1024px) and (min-height: 780px) {
  .sachet-menu { height: min(7.5rem, calc((100svh - 16rem) / 5)); }
  .sachet-menu.is-aktif .wajah { display: block; width: 3.4rem; height: 1rem; flex-shrink: 0; fill: #fff; }
  .kucing { display: flex; flex-direction: column; align-items: center; margin-top: auto; padding-bottom: 0.4rem; }
  .balon {
    position: relative; margin-bottom: 0.45rem; padding: 0.2rem 0.7rem; border-radius: 999px;
    background: #fff; color: var(--c-ink); font-size: 0.8rem; font-weight: 800; white-space: nowrap;
  }
  .balon::after { content: ''; position: absolute; left: 50%; top: 100%; translate: -50% -1px; border: 0.3rem solid #0000; border-top-color: #fff; }
  .kucing svg { flex-shrink: 0; overflow: visible; }
  .ekor { transform-origin: 86px 70px; animation: kibas 1.8s ease-in-out infinite alternate; }
}
@keyframes kedip { 0%, 92%, 100% { transform: scaleY(1); } 96% { transform: scaleY(0.1); } }
@keyframes kibas { from { rotate: -8deg; } to { rotate: 14deg; } }
</style>