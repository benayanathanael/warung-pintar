<!-- Diadaptasi dari Aurora Background, Inspira UI (MIT, github.com/unovue/inspira-ui): JavaScript, CSS biasa, warna warung. -->
<template>
  <div class="relative isolate overflow-hidden">
    <div class="aurora" aria-hidden="true" />
    <slot />
  </div>
</template>

<style scoped>
.aurora {
  position: absolute;
  inset: -10px;
  z-index: -1;
  pointer-events: none;
  background-image: repeating-linear-gradient(100deg, #9a3412 10%, #ea580c 15%, #c2410c 20%, #b91c1c 25%, #d97706 30%);
  background-size: 300% 200%;
  filter: blur(40px);
  opacity: 0.55;
  animation: aurora 60s linear infinite;
}

@keyframes aurora {
  from { background-position: 50% 50%; }
  to { background-position: 350% 50%; }
}

@media (prefers-reduced-motion: reduce) {
  .aurora { animation: none; }
}
</style>
