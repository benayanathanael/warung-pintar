<script setup>
// Tombol bahasa berbentuk dua sachet kecil yang dijepit di tali, seperti renteng di warung.
import { bahasa, pilihBahasa } from '../lib/i18n.js'

const PILIHAN = [
  { kode: 'id', nama: 'Bahasa Indonesia' },
  { kode: 'en', nama: 'English' },
]
</script>

<template>
  <div class="pilih-bahasa" role="group" aria-label="Bahasa / Language">
    <button
      v-for="p in PILIHAN"
      :key="p.kode"
      type="button"
      class="bungkus"
      :class="{ 'is-aktif': bahasa === p.kode }"
      :lang="p.kode"
      :aria-label="p.nama"
      :aria-pressed="bahasa === p.kode"
      @click="pilihBahasa(p.kode)"
    >
      <span class="jepit" aria-hidden="true" />
      <span class="isi gerigi">{{ p.kode.toUpperCase() }}</span>
    </button>
  </div>
</template>

<style scoped>
.pilih-bahasa { position: relative; display: flex; flex-shrink: 0; gap: 0.2rem; padding-top: 0.2rem; }
/* tali tempat kedua sachet dijepit */
.pilih-bahasa::before { content: ''; position: absolute; top: 0.3rem; inset-inline: -0.3rem; height: 2px; background: rgb(238 229 210 / 0.55); }
.bungkus { position: relative; cursor: pointer; padding-top: 0.2rem; transform-origin: 50% 0; transition: rotate 0.5s cubic-bezier(0.3, 1.8, 0.5, 1), translate 0.5s cubic-bezier(0.3, 1.8, 0.5, 1); }
.jepit { position: absolute; top: -0.1rem; left: 50%; z-index: 1; width: 0.4rem; height: 0.7rem; translate: -50% 0; border-radius: 0.1rem; background: linear-gradient(90deg, #c3ac7c, #f4ecd9 45%, #c3ac7c); box-shadow: 0 1px 2px rgb(0 0 0 / 0.3); }
.isi {
  --z: 0.28rem;
  display: grid; place-items: center; width: 2.3rem; height: 2.4rem; margin-top: 0.2rem;
  font-size: 0.85rem; font-weight: 800; letter-spacing: 0.04em;
  background: linear-gradient(100deg, transparent 25%, rgb(255 255 255 / 0.45) 42%, transparent 58%) var(--c-paper);
  color: var(--c-ink);
}
.bungkus:nth-child(1) { rotate: -4deg; }
.bungkus:nth-child(2) { rotate: 4deg; }
.bungkus:hover { rotate: 0deg; }
.bungkus.is-aktif { translate: 0 0.2rem; }
.bungkus.is-aktif .isi { background-color: var(--c-accent); color: #fff; }
.bungkus:active { translate: 0 0.35rem; }
</style>