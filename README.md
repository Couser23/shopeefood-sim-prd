# ShopeeFood Checkout & Smart Voucher Simulator (PRD Only)

🌐 **Live Website:** [https://couser23.github.io/shopeefood-sim-prd/](https://couser23.github.io/shopeefood-sim-prd/)  
📄 **Riwayat Perubahan:** [CHANGELOG.md](./CHANGELOG.md)

> Proyek ini merupakan prototipe web simulasi ShopeeFood yang dibangun menggunakan pendekatan **Vibe Coding (PRD Only)** untuk memenuhi tugas akhir mata kuliah **Rekayasa Interaksi B**.

---

## Product Requirements Document (PRD)

### 1. Informasi Proyek

- **Nama Produk:** ShopeeFood Checkout & Smart Voucher Simulator (Web Prototype — PRD Only)
- **Penyusun:** Pradipta Adiya Ananta (NIM: 202310370311362)
- **Mata Kuliah:** Rekayasa Interaksi B
- **Tujuan:** Membangun aplikasi web simulasi interaktif untuk menyelesaikan masalah beban kognitif (_cognitive load_) dan ekspektasi harga yang tidak sesuai (_broken expectation_) pada halaman checkout dan pemilihan voucher ShopeeFood.

### 2. Latar Belakang Masalah (Dari Riset UX Worksheet 1–8)

Berdasarkan riset terhadap 12 responden pengguna aktif ShopeeFood (mayoritas mahasiswa usia 19–25 tahun), ditemukan masalah utama pada tahap _checkout_:

1. **Ketidakjelasan Potongan Diskon:** Klaim promo (misal "Diskon 50%") sering tidak sesuai dengan potongan bersih karena batas maksimal (_capping_) tersembunyi.
2. **Konflik Penggabungan Voucher:** Pengguna harus mencoba-coba kombinasi voucher makanan, gratis ongkir, dan Koin Shopee secara manual; mengganti satu voucher sering me-reset voucher lainnya.
3. **Visual Clutter:** Daftar voucher terlalu menumpuk dan tetap menampilkan voucher yang tidak memenuhi syarat.
4. **Dampak:** Sebanyak 5 dari 12 responden memilih membatalkan pesanan (_cancel order_) saat melihat harga akhir meleset dari ekspektasi.

### 3. Target Pengguna (User Persona)

- **Nama Persona:** Dimas Pratama (21 tahun, Mahasiswa Anak Kos)
- **Tujuan:** Memesan makanan terdekat dengan cepat tanpa keluar kos dan mendapatkan total harga akhir termurah secara transparan.
- **Pain Points:** Bingung menghitung kombinasi voucher, kesal jika diskon tidak sesuai klaim, dan risih melihat antarmuka checkout yang padat.

### 4. Kebutuhan Fungsional & UX (Core Requirements)

Aplikasi simulasi ini berjalan di sisi _client_ (React + Vite + Tailwind CSS) menggunakan data _dummy_ restoran, menu, dan voucher.

#### A. Prioritas Tinggi (Wajib Ada)

1. **Halaman Eksplorasi & Keranjang (Simulasi Singkat):**
   - Daftar 3–5 restoran _dummy_ lengkap dengan menu, harga, ongkir, dan label diskon yang transparan (contoh: `Diskon 50% (Maks. Rp10.000)`).
   - Fitur filter rentang harga (_custom budget filter_) dan tombol tambah ke keranjang.
2. **Smart Auto-Apply Best Voucher (Halaman Checkout):**
   - Tombol satu klik **"Gunakan Kombinasi Termurah"** yang otomatis menghitung dan memasangkan kombinasi voucher diskon makanan + gratis ongkir + Koin Shopee terbaik.
   - Indikator jelas mana voucher yang bisa digabung (_stackable_) dan mana yang tidak, tanpa me-reset pilihan pengguna secara diam-diam.
3. **Transparansi Syarat di Awal (_Upfront Conditions_):**
   - Setiap kartu voucher wajib menampilkan nominal potongan rupiah bersih (_real savings_, misal: `Hemat Rp10.000`), syarat minimal belanja, dan batas maksimal potongan secara tegas di bagian depan kartu.
   - Memisahkan voucher yang "Bisa Dipakai" dan "Belum Memenuhi Syarat" (bisa di-_collapse_/disembunyikan).
4. **Rincian Harga Before–After (_Transparent Price Summary_):**
   - Panel ringkasan pembayaran di dekat tombol "Buat Pesanan" yang menampilkan: Harga Awal (dicoret), Rincian Potongan Bersih (Voucher Makanan + Ongkir + Koin), Total Hemat (disorot), dan Harga Final yang jelas.

#### B. Prioritas Menengah

5. **Simulasi Konfirmasi Pesanan:**
   - Modal/halaman sukses setelah klik "Buat Pesanan" yang menampilkan ringkasan transaksi dan tombol "Pesan Lagi / Reset Simulasi".

### 5. Batasan Teknis (_Tech Stack_)

- **Frontend:** React 19, Vite, JavaScript (ES6+ / JSX), Tailwind CSS v4, Lucide React.
- **Data & Logika:** Client-side _dummy data_ & `src/utils/voucherEngine.js` (tanpa backend/database).
- **Deployment:** GitHub Actions & GitHub Pages.
- **Viewport:** Responsif dengan tampilan utama _mobile viewport_ (~390px–430px) agar menyerupai aplikasi ShopeeFood asli.

---

## Cara Menjalankan Secara Lokal

```bash
npm install
npm run dev
```
