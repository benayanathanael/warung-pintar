# Warung Pintar

**Tahu barang habis, sebelum habis.**

Kasir web dan saran belanja stok untuk warung, toko kelontong, dan UMKM kuliner. Tetap jalan tanpa internet.

**[Buka demo](https://warung-pintar-rouge.vercel.app)** (tanpa daftar, tekan **Coba demo**)

![Halaman depan Warung Pintar](docs/gambar/depan.jpg)

## Masalah dan solusi

Warung kecil sering belanja stok berdasarkan ingatan. Akibatnya barang laku keburu habis, sedangkan barang mudah basi terbuang.

Warung Pintar mencatat penjualan lewat kasir, lalu memakai catatan itu untuk memberi tahu barang apa yang perlu dibeli, berapa banyak, dan kenapa.

## Fitur

| Halaman | Yang bisa dilakukan |
|---|---|
| **Kasir** | Jual dengan klik foto barang, cari barang, bayar tunai (kembalian dihitung otomatis) atau QRIS, struk setelah transaksi |
| **Stok** | Lihat barang yang segera habis atau mudah basi, saran beli beserta alasannya, catat barang masuk dan terbuang |
| **Daftar Belanja** | Semua saran jadi satu daftar, siap dikirim ke WhatsApp |
| **Transaksi** | Riwayat penjualan per hari, bisa dicari dan disaring menurut tanggal, dengan detail barang, jumlah, harga, total, metode pembayaran, dan waktu |
| **Dasbor** | Omzet 14 hari, barang terlaris, dan nilai barang terbuang |
| **Atur** | Kelola barang dan foto, unduh laporan penjualan Excel/CSV |

Juga tersedia panduan singkat untuk pengguna baru, mode offline, dan pemasangan sebagai aplikasi (PWA).

### Pintasan kasir

| Tombol | Fungsi |
|---|---|
| `/` | Cari barang |
| `Enter` | Tambah hasil teratas ke keranjang |
| `Ctrl` + `Enter` | Buka pilihan pembayaran |

## Tampilan

| Kasir | Stok |
|---|---|
| ![Halaman kasir](docs/gambar/kasir.jpg) | ![Halaman stok](docs/gambar/stok.jpg) |

| Transaksi | Dasbor |
|---|---|
| ![Halaman transaksi](docs/gambar/transaksi.jpg) | ![Halaman dasbor](docs/gambar/dasbor.jpg) |

Konsep tampilannya **renteng**, untaian sachet yang tergantung di depan warung. Di halaman Stok, panjang renteng menunjukkan sisa hari stok. Alasan, palet, dan aturan gerak ada di [DESIGN.md](DESIGN.md). Animasi mengikuti pengaturan "kurangi gerakan" di perangkat.

## Teknologi

| Bagian | Alat |
|---|---|
| Antarmuka | Vue 3, Vue Router, Vite |
| Gaya | Tailwind CSS 4, daisyUI 5 |
| Animasi | GSAP, Lenis |
| Grafik | Chart.js |
| Data di perangkat | IndexedDB lewat Dexie |
| Login dan cloud (opsional) | Supabase |
| Offline | vite-plugin-pwa |
| Tes | Vitest |

## Menjalankan

Butuh Node.js 20.19 atau lebih baru.

```bash
git clone https://github.com/benayanathanael/warung-pintar.git
cd warung-pintar
npm install
npm run dev      # buka http://localhost:5173, tekan "Coba demo"
npm test         # tes otomatis
npm run build    # hasil di folder dist/
npm run preview  # coba hasil build, termasuk mode offline
```

Tanpa `.env`, aplikasi berjalan dalam mode demo saja.

<details>
<summary><strong>Menyalakan login dan cloud (Supabase)</strong></summary>

1. Buat project gratis di supabase.com.
2. Buka **SQL Editor**, tempel isi `supabase/schema.sql`, lalu **Run**. Cukup sekali.
3. Di **Authentication > Providers > Email**, matikan "Confirm email" jika ingin pendaftar bisa langsung masuk.
4. Salin `.env.example` menjadi `.env`, lalu isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` dari **Project Settings > API**. Pakai kunci **anon/publishable**, jangan pernah `service_role`.

</details>

<details>
<summary><strong>Deploy ke Vercel</strong></summary>

1. Di vercel.com: **Add New > Project**, pilih repo ini. Framework terbaca otomatis sebagai Vite.
2. Jika memakai login, isi dua variabel `VITE_SUPABASE_*` di **Environment Variables**.
3. Tekan **Deploy**.
4. Jika memakai login, buka **Authentication > URL Configuration** di Supabase, lalu isi **Site URL** dengan alamat Vercel.

</details>

## Cara kerja prediksi

Metodenya **exponential smoothing dengan pola mingguan**, model deret waktu klasik yang dihitung langsung di browser.

1. **Data:** penjualan harian sampai 56 hari terakhir.
2. **Faktor hari:** rata-rata penjualan hari itu dibagi rata-rata semua hari. Contoh: Sabtu 1,4 artinya 40% lebih ramai.
3. **Level:** rata-rata laku per hari yang lebih memberatkan hari-hari terbaru (α = 0,3).
4. **Kebutuhan:** level × faktor, dijumlahkan untuk 3 hari ke depan. Barang mudah basi dibatasi umur simpannya.
5. **Cadangan:** akar rata-rata kuadrat selisih tebakan (RMSE) × √jumlah hari. Barang mudah basi tidak diberi cadangan.
6. **Saran beli:** kebutuhan + cadangan − stok.

**Akurasi** diuji dengan *backtest*: tiap hari dalam 7 hari terakhir ditebak hanya dari data sebelumnya, lalu dibandingkan dengan penjualan asli. Angka yang tampil adalah 1 − (total meleset ÷ total terjual).

**Keterbatasan:** model belum mengenal hari libur atau promo, dan data kurang dari 14 hari belum punya pola mingguan.

## Offline dan keamanan

- Semua data ditulis ke perangkat dulu, jadi kasir tidak menunggu jaringan.
- Stok dihitung dari catatan masuk dan keluar, bukan disimpan sebagai angka, sehingga stok di dua perangkat tidak saling menimpa.
- Di cloud, setiap warung hanya bisa mengakses datanya sendiri (Row Level Security).
- Data di perangkat tidak dienkripsi. Jangan pakai perangkat bersama yang tidak dipercaya.

## Struktur

| Lokasi | Isi |
|---|---|
| `src/pages/` | Halaman Masuk, Kasir, Stok, Transaksi, Dasbor, Atur, dan 404 |
| `src/components/` | Komponen tampilan, termasuk renteng, keranjang, dan struk |
| `src/lib/forecast.js` | Prediksi dan uji akurasi |
| `src/lib/stock.js`, `rows.js` | Hitung stok dan baris siap tampil |
| `src/lib/db.js` | Data di perangkat (IndexedDB) |
| `src/lib/sync.js` | Kirim dan ambil data cloud |
| `src/lib/demo.js` | Data contoh 8 minggu |
| `src/motion/` | Animasi |
| `supabase/schema.sql` | Tabel dan aturan akses |
| `tests/` | Tes otomatis |

## Kredit

- Foto produk: Wikimedia Commons. Pembuat dan lisensi tiap foto ada di [public/produk/CREDITS.md](public/produk/CREDITS.md).
- Sebagian kode gerak diadaptasi dari karya Julio (juliobsz), MIT: [src/motion/LICENSE](src/motion/LICENSE).
- `AuroraBackground.vue` diadaptasi dari [Inspira UI](https://github.com/unovue/inspira-ui), MIT.
- Ikon: [Lucide](https://lucide.dev), ISC. Font: Plus Jakarta Sans, OFL.
