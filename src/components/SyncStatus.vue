<script setup>
import { tr } from '../lib/i18n.js'
import { computed } from 'vue'
import { useOnline } from '@vueuse/core'
import { CloudOff, CloudUpload } from '@lucide/vue'
import { useAuth } from '../composables/useAuth.js'
import { useLive } from '../composables/useLive.js'
import { db } from '../lib/db.js'

const online = useOnline()
const { user, needLogin } = useAuth()
const count = (table) => db.table(table).where('synced').equals(0).count()
const pending = useLive(async () => ({ sales: await count('sales'), other: (await count('products')) + (await count('stock_moves')) }), {
  sales: 0,
  other: 0,
})

const status = computed(() => {
  if (!online.value) return { icon: CloudOff, text: tr('Offline: data tersimpan di perangkat ini') }
  if (user.value?.demo) return null
  if (needLogin.value) return { icon: CloudUpload, text: tr('Data belum terkirim.'), login: true }
  if (pending.value.sales) return { icon: CloudUpload, text: tr('{n} transaksi belum terkirim', { n: pending.value.sales }) }
  if (pending.value.other) return { icon: CloudUpload, text: tr('Perubahan belum terkirim') }
  return null
})
</script>

<template>
  <p v-if="status" role="status" class="flex items-center justify-center gap-2 bg-warning px-4 py-1 text-sm font-semibold text-warning-content">
    <component :is="status.icon" class="size-4" aria-hidden="true" /> {{ status.text }}
    <RouterLink v-if="status.login" to="/masuk" class="underline">{{ tr('Masuk lagi') }}</RouterLink>
  </p>
</template>