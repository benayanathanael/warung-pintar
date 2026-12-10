<script setup>
import { useRoute } from 'vue-router'
import { Toaster, toast } from 'vue-sonner'
import AppNav from './components/AppNav.vue'
import SyncStatus from './components/SyncStatus.vue'
import { useAuth } from './composables/useAuth.js'

const route = useRoute()
const { user, resetDemo } = useAuth()

async function reset() {
  await resetDemo()
  toast.success('Data demo dikembalikan seperti semula')
}
</script>

<template>
  <Toaster position="top-center" rich-colors />
  <RouterView v-if="route.meta.public" />
  <div v-else class="min-h-dvh pb-20 lg:pb-0 lg:pl-56">
    <AppNav />
    <SyncStatus :key="user?.id" />
    <div v-if="user?.demo" class="flex flex-wrap items-center justify-center gap-x-3 bg-base-200 px-4 py-1 text-sm">
      <span>Mode Demo — data hanya di browser ini</span>
      <button class="btn btn-link px-1" @click="reset">Reset demo</button>
    </div>
    <main class="mx-auto max-w-6xl p-4">
      <RouterView />
    </main>
  </div>
</template>
