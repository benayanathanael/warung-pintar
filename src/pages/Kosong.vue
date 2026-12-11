<script setup>
import { tr } from '../lib/i18n.js'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import PilihBahasa from '../components/PilihBahasa.vue'
import Renteng from '../components/Renteng.vue'
import { useRouter } from 'vue-router'
import { cover } from '../motion/curtain.js'
import { useAuth } from '../composables/useAuth.js'
import { initFill } from '../motion/index.js'

const { user } = useAuth()
const KOPI = { key: 'kopi', name: 'Kopi sachet', short: 'Kopi', foil: 'var(--c-accent)', ink: '#fff', price: 'Rp2.000' }
const root = ref(null)
const router = useRouter()
// tirai turun dulu; App.vue mengangkatnya setelah halaman baru terpasang
const pulang = async (to) => {
  await cover()
  router.push(to)
}
let off = () => {}
onMounted(() => (off = initFill(root.value)))
onBeforeUnmount(() => off())
</script>

<template>
  <main ref="root" class="relative grid min-h-svh place-items-center overflow-clip bg-[var(--c-field)] px-[var(--gutter)] text-[var(--c-paper)]">
    <PilihBahasa class="absolute! top-4 right-[var(--gutter)] z-10" />
    <span class="absolute inset-x-0 top-[22svh] h-[3px] bg-[var(--c-paper)]/45" aria-hidden="true" />
    <div class="absolute top-[22svh] left-1/2 -ml-[2.25rem]" aria-hidden="true">
      <Renteng :item="KOPI" :count="0" />
    </div>
    <div class="flex flex-col items-center gap-6 pt-[10svh] text-center">
      <h1 class="display text-[length:var(--t-xl)]">{{ tr('Rentengnya kosong.') }}</h1>
      <p class="max-w-md text-lg">{{ tr('Halaman ini tidak ada. Mungkin alamatnya salah ketik.') }}</p>
      <a
        :href="user ? '/' : '/masuk'"
        @click.prevent="pulang(user ? '/' : '/masuk')"
        data-fill
        class="rounded-full bg-[var(--c-accent)] px-7 py-3 text-lg font-extrabold text-white [--fill:var(--c-paper)] [--fill-ink:var(--c-ink)]"
      >
        <span class="fill" aria-hidden="true" />{{ user ? tr('Kembali ke kasir') : tr('Ke halaman depan') }}
      </a>
    </div>
  </main>
</template>