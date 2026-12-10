<script setup>
import { ShoppingBasket, Package, ChartColumn, Settings } from '@lucide/vue'

const menu = [
  { to: '/', label: 'Kasir', icon: ShoppingBasket },
  { to: '/stok', label: 'Stok', icon: Package },
  { to: '/dasbor', label: 'Dasbor', icon: ChartColumn },
  { to: '/pengaturan', label: 'Atur', icon: Settings },
]
</script>

<template>
  <nav
    aria-label="Menu utama"
    class="fixed inset-x-0 bottom-0 z-30 flex bg-base-100 shadow-[0_-2px_12px_rgb(28_25_23/0.08)] lg:inset-y-0 lg:right-auto lg:w-60 lg:flex-col lg:gap-2 lg:p-4 lg:shadow-[2px_0_12px_rgb(28_25_23/0.06)]"
  >
    <p class="hidden items-center gap-3 pb-6 text-lg font-extrabold lg:flex">
      <img src="/icons/icon.svg" alt="" class="size-11 rounded-xl" /> Warung Pintar
    </p>
    <RouterLink
      v-for="m in menu"
      :key="m.to"
      :to="m.to"
      class="flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-sm font-semibold text-base-content/60 lg:min-h-14 lg:flex-none lg:flex-row lg:justify-start lg:gap-3 lg:rounded-field lg:px-4 lg:text-base"
      exact-active-class="!text-primary lg:!bg-primary lg:!text-white"
    >
      <component :is="m.icon" class="size-6" aria-hidden="true" />
      {{ m.label }}
    </RouterLink>
  </nav>
</template>
