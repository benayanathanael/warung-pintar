import { tr } from './i18n.js'
/** Panduan singkat untuk pengguna baru, berpindah halaman sendiri. */
import { driver } from 'driver.js'
import 'driver.js/dist/driver.css'

const LANGKAH = [
  { path: '/', element: '[data-tour="produk"]', title: 'Kasir', description: 'Ketuk barang untuk menambah ke keranjang, tekan Selesai, lalu pilih tunai atau QRIS.' },
  { path: '/stok', element: '[data-tour="saran"]', title: 'Saran belanja', description: 'Tiap barang punya label warna dan saran berapa yang perlu dibeli.' },
  { path: '/stok', element: '[data-tour="belanja"]', title: 'Daftar Belanja', description: 'Semua saran jadi satu daftar, tinggal kirim ke WhatsApp.' },
  { path: '/dasbor', element: '[data-tour="omzet"]', title: 'Dasbor', description: 'Omzet hari ini dan barang yang paling laku.' },
  { path: '/dasbor', element: '[data-tour="terbuang"]', title: 'Barang terbuang', description: 'Catat barang basi lewat Stok › Koreksi, supaya kerugiannya kelihatan.' },
]

async function tunggu(selector) {
  for (let i = 0; i < 30 && !document.querySelector(selector); i++) {
    await new Promise((r) => setTimeout(r, 100))
  }
}

export async function startTour(router) {
  localStorage.setItem('wp-tour', '1')
  const buka = async ({ path, element }) => {
    if (router.currentRoute.value.path !== path) await router.push(path)
    await tunggu(element)
  }
  let pindah = false
  await buka(LANGKAH[0])
  const tour = driver({
    showProgress: true,
    progressText: tr('{{current}} dari {{total}}'),
    nextBtnText: tr('Lanjut'),
    doneBtnText: tr('Selesai'),
    showButtons: ['next', 'close'],
    steps: LANGKAH.map(({ element, title, description }) => ({ element, popover: { title: tr(title), description: tr(description) } })),
    async onNextClick() {
      const next = tour.getActiveIndex() + 1
      if (next >= LANGKAH.length) return tour.destroy()
      if (pindah) return
      pindah = true
      await buka(LANGKAH[next])
      pindah = false
      if (tour.isActive()) tour.moveNext()
    },
  })
  tour.drive()
}