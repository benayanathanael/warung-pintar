# Warung Pintar

Kasir web dan saran belanja stok untuk warung, toko kelontong, dan UMKM kuliner. Tetap jalan tanpa internet.

## Menjalankan

Butuh Node.js 20.19 atau lebih baru.

```bash
npm install
npm run dev      # buka http://localhost:5173, tekan "Coba Demo"
npm test         # tes logika
npm run build    # hasil di folder dist/
npm run preview  # coba hasil build (di sini mode offline bisa diuji)
```

Tanpa `.env`, aplikasi berjalan dengan mode demo saja.

## Menyalakan login dan cloud (Supabase)

1. Buat project gratis di supabase.com.
2. Buka **SQL Editor**, tempel isi `supabase/schema.sql`, lalu **Run**. Cukup sekali.
3. Di **Authentication > Providers > Email**, matikan "Confirm email" jika ingin daftar langsung bisa masuk.
4. Salin `.env.example` menjadi `.env`, lalu isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` dari **Project Settings > API**. Pakai kunci **anon/publishable**, jangan pernah `service_role`.

## Deploy (Vercel)

1. Unggah folder ini ke repo GitHub.
2. Di vercel.com: **Add New > Project**, pilih repo. Framework terbaca otomatis sebagai Vite.
3. Isi dua variabel `VITE_SUPABASE_*` di **Environment Variables**, lalu **Deploy**.
4. Di Supabase, **Authentication > URL Configuration**, isi **Site URL** dengan alamat Vercel.

## Struktur

| Lokasi | Isi |
|---|---|
| `src/lib/forecast.js` | Prediksi dan uji akurasi |
| `src/lib/stock.js`, `rows.js` | Hitung stok dan baris siap tampil |
| `src/lib/db.js` | Data di HP (IndexedDB) |
| `src/lib/sync.js` | Kirim dan ambil data cloud |
| `src/lib/demo.js` | Data contoh 8 minggu |
| `src/pages/` | Masuk, Kasir, Stok, Dasbor, Atur |
| `supabase/schema.sql` | Tabel dan aturan akses |

## Cara kerja prediksi (bahan menjawab juri)

Metodenya **exponential smoothing dengan pola mingguan**, model deret waktu klasik.

1. Data: penjualan harian 56 hari terakhir sampai kemarin.
2. **Faktor hari:** rata-rata penjualan hari itu dibagi rata-rata semua hari. Contoh: Sabtu 1,4 artinya 40% lebih ramai.
3. **Level:** rata-rata laku per hari yang lebih memberatkan hari-hari terbaru (α = 0,3).
4. **Kebutuhan:** level × faktor, dijumlahkan untuk 3 hari ke depan. Barang mudah basi dibatasi umur simpannya.
5. **Cadangan:** akar rata-rata kuadrat selisih tebakan (RMSE) × √jumlah hari. Barang mudah basi tidak diberi cadangan.
6. **Saran beli:** kebutuhan + cadangan − stok.

**Akurasi** diuji dengan *backtest*: tiap hari dalam 7 hari terakhir ditebak hanya dari data sebelumnya, lalu dibandingkan dengan penjualan asli. Angka yang tampil adalah 1 − (total meleset ÷ total terjual).

Keterbatasan yang perlu jujur disampaikan: model belum mengenal hari libur atau promo, dan data kurang dari 14 hari belum punya pola mingguan.

## Desain dan animasi

Konsep tampilan: **renteng**, untaian sachet yang tergantung di depan warung. Alasan, palet, dan aturan gerak ada di [`DESIGN.md`](DESIGN.md).

- Halaman depan (`/masuk`): renteng berayun mengikuti pointer, sachet bisa disobek; bagian "Cara kerja" menyobek sachet saat di-scroll lalu memunculkan saran.
- Aplikasi: foto barang terbang ke keranjang, total bergulir, meter renteng di Stok, angka Dasbor naik dari nol.
- GSAP (ScrollTrigger, SplitText) dan Lenis. Semua gerak mati bila HP memakai pengaturan "kurangi gerakan".
- Sebagian kode gerak diadaptasi dari karya Julio (juliobsz), MIT: [src/motion/LICENSE](src/motion/LICENSE).

## Offline dan keamanan

- Semua data ditulis ke HP dulu, jadi kasir tidak pernah menunggu jaringan.
- Stok dihitung dari catatan masuk dan keluar, bukan disimpan sebagai angka, sehingga dua HP tidak saling menimpa.
- Setiap warung hanya bisa mengakses datanya sendiri (Row Level Security).
- Data lokal tidak dienkripsi. Jangan pakai HP bersama yang tidak dipercaya.

## Lisensi aset

- Foto produk: Wikimedia Commons; pembuat dan lisensi tiap foto ada di [`public/produk/CREDITS.md`](public/produk/CREDITS.md).
- Efek halaman masuk: diadaptasi dari [Inspira UI](https://github.com/unovue/inspira-ui), MIT.
- Ikon: [Lucide](https://lucide.dev), ISC. Font: Plus Jakarta Sans, OFL.
