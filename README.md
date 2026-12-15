# TemanKarir Remake (Laravel + React + Rust + MySQL + Docker)

Remake platform **TemanKarir** dengan arsitektur modern berbasis Docker yang memisahkan layanan transaksi/CRUD (**Laravel 13**), antarmuka interaktif (**React + TypeScript + Tailwind CSS**), layanan pencarian & analisis CV berkecepatan tinggi (**Rust Axum**), dan basis data **MySQL 8.0**.

## 3 Program Utama
1. **Teman Karir Academy** (`/academy`) — Katalog kelas & jadwal (Human Capital Series, TKA Online, Roadshow Makassar, Personal Class, Teman Kelas) beserta formulir pendaftaran.
2. **Teman Buat CV** (`/buat-cv`) — Perbandingan before–after CV, **Cek Skor CV ATS** instan berbasis Rust Engine (`/api/rust/cv/analyze`), dan pemesanan jasa bedah CV.
3. **Teman Cari Kerja** (`/cari-kerja`) — Lowongan kerja terverifikasi rekruter dengan filter wilayah & deadline berbasis Rust Engine (`/api/rust/jobs/search`), panduan anti loker palsu, dan form lamar.

## Menjalankan dengan Docker
```bash
docker compose up -d --build
```
Akses aplikasi di `http://localhost:8086`.
