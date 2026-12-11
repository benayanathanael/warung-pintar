// Dua bahasa tanpa pustaka tambahan. Kuncinya teks Indonesia, jadi teks yang belum
// diterjemahkan tetap tampil apa adanya.
import { ref } from 'vue'
import EN from './en.js'

const KEY = 'wp-lang'
const baca = () => {
  try {
    return localStorage.getItem(KEY) === 'en' ? 'en' : 'id'
  } catch {
    return 'id'
  }
}

export const bahasa = ref(baca())

export function pilihBahasa(kode) {
  bahasa.value = kode
  document.documentElement.lang = kode
  try {
    localStorage.setItem(KEY, kode)
  } catch {
    /* penyimpanan diblokir: pilihan berlaku sampai halaman dimuat ulang */
  }
}

/** Terjemahkan; `{nama}` diisi dari `isi`. */
export function tr(teks, isi = {}) {
  const hasil = (bahasa.value === 'en' && EN[teks]) || teks
  return hasil.replace(/\{(\w+)\}/g, (asli, k) => isi[k] ?? asli)
}

export const locale = () => (bahasa.value === 'en' ? 'en-GB' : 'id-ID')