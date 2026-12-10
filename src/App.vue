<script setup>
import { useRoute } from 'vue-router'
import { Toaster } from 'vue-sonner'
import AppNav from './components/AppNav.vue'

const route = useRoute()
</script>

<template>
  <Toaster position="top-center" rich-colors />
  <RouterView v-if="route.meta.public" />
  <div v-else class="min-h-dvh pb-20 lg:pb-0 lg:pl-56">
    <AppNav />
    <main class="mx-auto max-w-6xl p-4">
      <RouterView />
    </main>
  </div>
</template>
