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
    class="fixed inset-x-0 bottom-0 z-30 flex border-t border-base-300 bg-base-100 lg:inset-y-0 lg:right-auto lg:w-56 lg:flex-col lg:gap-1 lg:border-t-0 lg:border-r lg:p-3"
  >
    <p class="hidden items-center gap-2 px-2 pb-4 text-lg font-extrabold lg:flex">
      <img src="/emoji/toko.png" alt="" class="size-9" /> Warung Pintar
    </p>
    <RouterLink
      v-for="m in menu"
      :key="m.to"
      :to="m.to"
      class="flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-sm font-semibold text-base-content/70 lg:min-h-12 lg:flex-none lg:flex-row lg:justify-start lg:gap-3 lg:rounded-field lg:px-3"
      exact-active-class="!text-primary lg:bg-base-200"
    >
      <component :is="m.icon" class="size-6" aria-hidden="true" />
      {{ m.label }}
    </RouterLink>
  </nav>
</template>
