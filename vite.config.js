import { copyFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    vue(),
    tailwindcss(),
    // Service worker menyimpan seluruh aplikasi di HP supaya bisa dibuka tanpa internet.
    // Vercel mengirim 404.html dengan status 404 untuk alamat di luar daftar di vercel.json
    { name: 'halaman-404', apply: 'build', writeBundle: () => copyFileSync('dist/index.html', 'dist/404.html') },
    VitePWA({
      registerType: 'autoUpdate',
      workbox: { globPatterns: ['**/*.{js,css,html,png,jpg,svg,woff2}'], globIgnores: ['404.html', 'og.png'] },
      manifest: {
        name: 'Warung Pintar',
        short_name: 'Warung Pintar',
        description: 'Kasir web dan saran belanja stok untuk warung.',
        lang: 'id',
        theme_color: '#1c3b2d',
        background_color: '#eee5d2',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: '/icons/192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
    }),
  ],
})
