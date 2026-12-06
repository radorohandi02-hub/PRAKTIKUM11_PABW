# SiPustaka Web — React + Vite

Frontend React untuk REST API Laravel SiPustaka pada project `PRAKTIKUM10-main`.

## 1. Menjalankan Laravel API

Jalankan backend Laravel seperti biasa:

```bash
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

Pastikan database sudah dikonfigurasi. Salin file dari folder `backend-patch` ke folder Laravel dengan mempertahankan struktur direktori:

- `backend-patch/routes/api.php` → `routes/api.php`
- `backend-patch/app/Http/Controllers/Api/AuthController.php` → `app/Http/Controllers/Api/AuthController.php`
- `backend-patch/app/Http/Controllers/Api/LoanController.php` → `app/Http/Controllers/Api/LoanController.php`
- `backend-patch/config/cors.php` → `config/cors.php`

Tambahkan baris berikut ke `.env` Laravel:

```env
FRONTEND_URL=http://localhost:5173
```

Lalu jalankan:

```bash
php artisan optimize:clear
php artisan route:list --path=api
php artisan serve
```

Patch menambahkan `GET /api/auth/me` untuk memeriksa token Sanctum dan konfigurasi CORS agar frontend Vite dapat mengakses API.

## 2. Menjalankan React

Buka terminal pada folder `sipustaka_web_nim`:

```bash
npm install
```

Buat file `.env` dari `.env.example`, isinya:

```env
VITE_API_URL=http://127.0.0.1:8000/api
```

Jalankan frontend:

```bash
npm run dev
```

Buka `http://localhost:5173`.

## Fitur

- Katalog dan detail buku publik.
- Registrasi, login, logout, token Sanctum di localStorage, pemeriksaan sesi melalui `/auth/me`.
- CRUD buku setelah login.
- Upload sampul JPG/JPEG/PNG maksimal 2 MB dengan pratinjau.
- Update buku dengan `POST` dan `_method=PATCH`.
- Peminjaman buku, daftar peminjaman milik pengguna, pengembalian, dan penghapusan.
- Pesan kesalahan API untuk 401, 403, 404, 409, 422, dan kondisi server tidak tersedia.

## Catatan integrasi backend

API Laravel yang dikirim menggunakan endpoint autentikasi `POST /api/register`, `POST /api/login`, dan `POST /api/logout`; frontend mengikuti endpoint tersebut. Endpoint pemeriksaan user `/api/auth/me` ditambahkan melalui patch. `GET /api/loans` pada backend patch dibatasi berdasarkan `user_id` pengguna yang sedang login. Otorisasi update dan delete tetap divalidasi oleh Laravel.

## Pengujian yang perlu dilakukan di browser

1. Buka katalog tanpa login dan cek detail buku.
2. Coba login dengan password salah.
3. Daftar akun baru dan login kembali.
4. Tambah buku, ubah buku, hapus buku.
5. Upload sampul valid, file lebih dari 2 MB, dan format selain JPG/PNG.
6. Pinjam buku, lihat halaman Peminjaman Saya, ubah status menjadi Dikembalikan, lalu hapus catatan.
7. Uji request peminjaman milik user lain untuk memastikan Laravel mengembalikan 403.
8. Logout dan pastikan halaman peminjaman meminta login.
9. Matikan Laravel lalu muat ulang halaman untuk memeriksa pesan server tidak tersedia.

Tangkapan layar pengujian harus diambil langsung dari browser setelah backend dan database berjalan; hasil pengujian tidak dipalsukan atau disertakan sebagai screenshot contoh.
