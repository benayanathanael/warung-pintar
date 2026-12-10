<script setup>
import { computed } from 'vue'
import { useOnline } from '@vueuse/core'
import { CloudOff, CloudUpload } from '@lucide/vue'
import { useAuth } from '../composables/useAuth.js'
import { useLive } from '../composables/useLive.js'
import { db } from '../lib/db.js'

const online = useOnline()
const { user } = useAuth()
const count = (table) => db.table(table).where('synced').equals(0).count()
const pending = useLive(async () => ({ sales: await count('sales'), other: (await count('products')) + (await count('stock_moves')) }), {
  sales: 0,
  other: 0,
})

const status = computed(() => {
  if (!online.value) return { icon: CloudOff, text: 'Offline — data tersimpan di HP ini' }
  if (user.value?.demo) return null
  if (pending.value.sales) return { icon: CloudUpload, text: `${pending.value.sales} transaksi belum terkirim` }
  if (pending.value.other) return { icon: CloudUpload, text: 'Perubahan belum terkirim' }
  return null
})
</script>

<template>
  <p v-if="status" role="status" class="flex items-center justify-center gap-2 bg-warning px-4 py-1 text-sm font-semibold text-warning-content">
    <component :is="status.icon" class="size-4" aria-hidden="true" /> {{ status.text }}
  </p>
</template>
