# Warung Pintar: arah desain

## Brief

- **Subjek:** Warung Pintar, aplikasi kasir HP dan saran belanja stok untuk warung kecil.
- **Penonton:** juri IT Competition 2026 (kategori Web Dev), lalu pemilik warung.
- **Tugas situs:** dalam 3 detik orang paham ini untuk warung, lalu menekan "Coba demo".
- **Bahasa:** Indonesia. **Batasan:** Vue 3 + Vite yang sudah ada, PWA offline, HP murah,
  kasir harus tetap cepat.
- **Asumsi:** tidak ada logo, foto, atau testimoni asli. Foto produk dari Wikimedia Commons
  (kredit di `public/produk/CREDITS.md`). Tidak ada angka pengguna atau penghargaan.

## Konsep

| | Ide | Jangkar | Momen khas | O/F/Fe/P |
|---|---|---|---|---|
| A. Bahan | Buku turus: catatan coretan warung berubah jadi grafik | pemilik warung menghitung pakai turus | turus menggambar diri lalu jadi garis prediksi | 4 / 4 / 4 / 2 |
| **B. Tempat** | **Renteng: untaian sachet yang tergantung di depan warung** | **setiap warung menggantung renteng kopi, sampo, susu** | **sachet sobek satu per satu saat terjual; saran muncul sebelum renteng kosong** | **5 / 5 / 4 / 1** |
| C. Sistem | Semua adalah struk kasir yang tercetak panjang | struk thermal | kertas struk keluar saat scroll | 3 / 4 / 5 / 4 |

Dipilih **B**: paling Indonesia, tidak bisa dipindah ke merek lain, dan langsung menjelaskan
fitur inti (stok habis, saran beli). Dari A diambil untuk halaman 404: tali renteng kosong.

```
Idea:        Warung Pintar memberi tahu kapan renteng habis, sebelum habis.
Metaphor:    renteng sachet yang digantung di depan warung.
Signature:   di hero, renteng bergoyang mengikuti pointer; sachet yang diketuk sobek dan jatuh,
             stok berkurang, label berubah. Di bagian "cara kerja", scroll menyobek sachet satu
             per satu, lalu saran "Beli 6 sebelum Sabtu" muncul dan renteng terisi lagi.
Emotion:     akrab dan hidup: "itu warungku".
Motion verb: gantung, goyang, sobek. Benda berayun dari titik gantung, lalu lepas dengan sentakan.
Screenshot:  dinding hijau tua penuh renteng, satu sachet sedang jatuh, judul besar di bawah.
```

## Sistem visual

- **Palet** (tiga warna pilihan tim, 11 Desember 2026):
  - hijau #1C3B2D: `field` (hero, header, menu) sekaligus `ink` (teks). Krem di atasnya 9,8:1.
  - krem #EEE5D2: `paper`, latar halaman dan teks di atas hijau.
  - merah #EE3A24: `accent`, hanya untuk aksi utama, menu aktif, dan tanda bahaya. Kontras dengan
    putih 4,0:1, jadi teks di atasnya harus besar dan tebal (minimal 18,7px, 700).
  - Turunan: `daun` #2F6B4F, `pasir` #D9BE84 (label "Segera habis"), `muted` #4D6357, kartu
    #FFFCF5, dan merah #D6301B untuk teks kecil (4,9:1).
  - Foil sachet hanya memakai palet ini, bukan warna produknya.
- **Huruf:** Plus Jakarta Sans (variabel 200 sampai 800), satu keluarga untuk semua. Alasannya
  tempat: huruf ini dibuat untuk identitas kota Jakarta oleh Tokotype, foundry Indonesia.
  Judul 800, tracking -0,045em, leading 0,9. Teks 18px, leading 1,5. Angka `tabular-nums`.
- **Grid:** 12 kolom, gutter cair. Teks menggantung pada kolom 1 dan kolom 7.
  Ritme bagian berbeda: hero satu layar penuh, cerita lengket 300svh, daftar fakta rapat,
  penutup lapang.
- **Bentuk:** sachet bertepi gerigi (bukan sudut bulat). Kartu aplikasi tetap radius 1rem.
- **Gerak:** `expo.out` untuk masuk, `expo.inOut` untuk tirai, `power3.out` untuk umpan balik.
  Goyang memakai pegas teredam pada ticker GSAP. Stagger 40 ms.

### Susunan halaman depan (`/masuk`)

```
1 Poster     [tali ════════════════════════════════]
             ▯ ▯ ▯ ▯ ▯ ▯ ▯   renteng tergantung, panjang beda
             ▯ ▯   ▯ ▯   ▯
             TAHU BARANG HABIS          [Coba demo]
             SEBELUM HABIS.             Masuk ↓

2 Cerita     ┌ renteng besar (lengket) ┐  1 Catat ...
             │ ▯ stok 8 → 2           │  2 Hitung ...
             │ label Aman → Segera     │  3 Saran: Beli 6 sebelum Sabtu
             └─────────────────────────┘

3 Daftar     Tanpa sinyal ............ penjelasan
             Diukur, bukan ditebak ... penjelasan
             Barang mudah basi ....... penjelasan
             Belanja lewat WhatsApp .. penjelasan

4 Penutup    COBA DEMO (raksasa)   | panel Masuk / Daftar
             kredit foto, huruf
```

### Aplikasi

- Pindah halaman: isi baru berayun masuk dari atas (0,35 dtk). Masuk dari halaman depan:
  tirai renteng turun lalu terangkat.
- Kasir: kartu berayun saat diketuk, foto terbang ke keranjang, angka total bergulir.
  Selesai: struk keluar, lalu sobek dan jatuh.
- Stok: "meter renteng" per barang, satu sachet = satu hari stok tersisa (maks 7).
- Dasbor: angka naik dari nol saat dibuka.

Di laptop (tujuan utama lomba, kategori web):

- Menu samping adalah satu renteng: yang aktif kuning, semuanya berayun tiap pindah halaman.
- Kasir: barang digantung di tali, keranjang adalah struk yang keluar dari printer. Pintasan: `/`
  mencari, Enter menambah hasil teratas, Ctrl+Enter membuka pilihan bayar.
- Stok: rak renteng di atas, panjangnya = sisa hari (paling banyak 4), klik untuk ke sarannya.
- Dasbor: kartu angka digantung, barang terlaris jadi renteng sepanjang jumlah lakunya.

### Interaksi per peran

- Tombol utama: isian mengalir dari sisi pointer. Sentuh: tekan menyusut 0,97.
- Sachet: goyang mengikuti pointer, sobek saat diketuk atau Enter.
- Renteng bisa ditarik lalu dilepas; scroll cepat ikut menggoyangnya.
- Selesai di Kasir: struk keluar, lalu sobek dan jatuh.
- Antarbagian: tepi sobekan bergerigi. Angka stok di cerita menjadi poster.
- Tautan navigasi: garis bawah tergambar.
- Gerak diam: renteng terus bergoyang pelan (angin), berhenti saat di luar layar dan saat
  reduced motion.

### Uji generik

"Kasir warung dengan gradien oranye dan kartu fitur tiga kolom" adalah jawaban model generik.
Yang diubah: hero tanpa gradien blob (efek Inspira dibuang), tidak ada tiga kartu fitur sama
besar (diganti daftar indeks), sachet menggantikan ikon fitur.

### Keputusan setelah QA

- Renteng terus bergoyang pelan (angin), jadi layar pertama tidak pernah benar-benar diam. Ini memang konsepnya.
- `index.html` berisi kerangka statis hero, jadi teks terbaca sebelum JS siap. Teksnya dijaga sama
  dengan `Masuk.vue` oleh `tests/shell.test.js`. Alamat salah dijawab `404.html` (status 404) di Vercel.
- Panjang renteng di atas judul paling banyak 3 sachet dan ukurannya mengikuti tinggi layar, supaya
  tombol demo tidak terpotong di laptop pendek (1366x650).
- Belum ada `canonical` karena alamat produksi belum ada.

### Reduced motion

Tanpa smooth scroll, tanpa goyang, tanpa sobek. Renteng tampil diam dalam keadaan akhir,
semua teks langsung terlihat, cerita lengket berubah jadi tiga bagian biasa.
