# BayarKita — Aplikasi Pembayaran Tagihan & Isi Pulsa

Aplikasi web **frontend-only** (tanpa backend) untuk simulasi pembayaran tagihan (Listrik/PLN, PDAM, Internet, Seminar), cicilan SPP kuliah, serta pengisian pulsa & paket data. Dibangun dengan HTML, CSS, dan Vanilla JavaScript (ES6+), dengan penyimpanan data transaksi di `localStorage`.

**Fokus tugas ini: NIM Genap → mempercantik tampilan Mobile.**
Karena itu, di layar desktop aplikasi ditampilkan di dalam bingkai ponsel (device frame) agar tampilan mobile yang sudah dipoles tetap menjadi pusat perhatian, sementara di layar HP asli (≤480px) bingkai otomatis hilang dan aplikasi mengisi penuh layar.

## Cara Menjalankan
Tidak perlu instalasi apa pun.
1. Unduh / clone folder ini.
2. Buka file `index.html` langsung di browser (Chrome/Edge/Firefox disarankan).
3. Aplikasi membutuhkan koneksi internet hanya untuk memuat font (Google Fonts), ikon (Font Awesome via CDN), library QR Code (qrcode.js) dan pembuatan PDF (jsPDF).

## Struktur File
```
bayarkita/
├── index.html   → struktur halaman & seluruh styling (CSS)
├── data.js      → seluruh data simulasi/dummy (tagihan, SPP, provider, dll)
├── app.js       → logika aplikasi (navigasi, validasi, state, localStorage)
└── README.md
```

## Desain
- **Warna**: Teal tua (`#0F6B5C` / `#0B3B32`) sebagai warna utama — kesan keuangan & kepercayaan — dipadukan dengan amber hangat (`#F2B84B`) sebagai aksen CTA/promo.
- **Tipografi**: Plus Jakarta Sans (display/heading), Inter (body), JetBrains Mono (nominal uang, nomor VA, kode referensi, struk) agar angka mudah dipindai.
- **Elemen ciri khas**: bingkai ponsel di layar desktop + kartu struk pembayaran dengan garis sobekan/perforasi (mirip struk kasir asli), lengkap dengan opsi cetak (`window.print()`) dan unduh PDF (jsPDF).

## Daftar Fitur yang Diimplementasikan

### Navigasi (SPA, 5 tab via bottom navigation)
- Beranda, Bayar Tagihan, SPP, Isi Pulsa, Riwayat

### 1. Dashboard / Beranda
- Kartu saldo simulasi (bisa top up dummy +Rp100.000)
- Akses cepat ke seluruh kategori layanan
- Banner promo
- 3 transaksi terakhir (klik untuk membuka kembali struk)

### 2. Bayar Tagihan (Listrik/PDAM/Internet/Seminar)
- Chip kategori, validasi input (numerik 8–12 digit; khusus Seminar alfanumerik)
- Cek tagihan dengan loading state (`setTimeout` simulasi 800–1500ms)
- Hasil cek: nama, alamat/info, tagihan pokok, denda (jika ada), total, jatuh tempo
- 3 metode pembayaran wajib:
  - **Virtual Account**: pilih bank (BCA/BNI/Mandiri/BRI/Permata), nomor VA digenerate otomatis
  - **QRIS**: QR code (qrcode.js) + countdown 5 menit
  - **Teller/Kasir**: kode pembayaran + daftar lokasi (Alfamart/Indomaret/Kantor Pos)
- Tombol "Bayar Sekarang" → loading → modal struk pembayaran → tersimpan ke Riwayat

### 3. Biaya Kuliah / SPP (fitur unggulan)
- Input NIM (9–12 digit) → tampil semua cicilan 1 semester (checklist, minimal 6–8 item)
- Bisa pilih beberapa cicilan sekaligus, total otomatis terhitung
- Cicilan yang sudah lunas otomatis terkunci (tidak bisa dipilih ulang)
- Pencarian tambahan via **Kode/No. Tagihan** (menampilkan format: kode | deskripsi | semester | status), langsung bisa dibayar jika belum lunas

### 4. Isi Pulsa & Paket Data
- Grid 6 provider (Telkomsel, XL, Indosat, Tri, Smartfren, Axis)
- Deteksi otomatis provider dari 3 digit awal nomor HP, tetap bisa dipilih manual
- Nominal pulsa cepat (10rb–200rb) + input nominal custom
- Tab Paket Data dengan 3 pilihan paket per provider
- Preview sebelum bayar, lalu metode pembayaran sama seperti tagihan

### 5. Riwayat Transaksi
- Semua transaksi tersimpan di `localStorage`
- Filter berdasarkan jenis layanan & status
- Klik transaksi untuk membuka kembali struk (cetak/PDF)
- Tombol hapus semua riwayat (dengan modal konfirmasi)

### Fitur Pendukung
- Toast notification (sukses/gagal/info)
- Loading spinner saat cek tagihan & proses bayar
- Modal bottom-sheet untuk metode bayar, struk, dan konfirmasi hapus data
- Struk bisa dicetak (`window.print()`, dengan CSS `@media print`) atau diunduh sebagai PDF (jsPDF)
- Dark/Light mode toggle (disimpan di localStorage)
- Validasi form real-time + pesan error kontekstual
- Penanganan edge case: NIM tidak terdaftar, membayar cicilan yang sudah lunas, nomor HP tidak valid, klik bayar tanpa memilih metode, kode tagihan tidak ditemukan, hapus riwayat

## Data Simulasi
Semua data (nomor pelanggan PLN/PDAM/Internet/Seminar, NIM & cicilan SPP, mapping prefix nomor HP ke provider) ada di `data.js` dan bersifat dummy — **tidak terhubung ke sistem nyata apa pun**.

Contoh data yang bisa dicoba:
- PLN: `112233445566`, `223344556677`
- PDAM: `88112233`
- Internet: `IN0012345`
- Seminar: `SEM2026-001`
- NIM SPP: `202310001`, `202210045`, `202410078`
- Kode Tagihan: `986248962486438` (Belum Lunas), `986248962486439` (Lunas)
- Nomor HP contoh: `081234567890` (Telkomsel), `087811112222` (XL)

## Catatan
- Tidak ada backend/API/database nyata. Semua transaksi adalah simulasi dan tidak melibatkan uang sungguhan.
- Data transaksi tersimpan secara lokal di browser (localStorage) — akan hilang jika cache/localStorage browser dibersihkan.
- Screenshot tampilan desktop & mobile serta link video demo silakan dilampirkan sendiri oleh mahasiswa sesuai instruksi tugas.
