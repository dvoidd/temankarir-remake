CREATE DATABASE IF NOT EXISTS temankarir_remake CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE temankarir_remake;

-- 1. Teman Karir Academy: Programs & Schedule
CREATE TABLE IF NOT EXISTS academy_programs (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    slug VARCHAR(120) NOT NULL UNIQUE,
    title VARCHAR(200) NOT NULL,
    category ENUM('intensif', 'online', 'roadshow', 'personal', 'rekaman') NOT NULL,
    mode VARCHAR(100) NOT NULL,
    schedule_label VARCHAR(150) NOT NULL,
    price INT UNSIGNED NOT NULL DEFAULT 0,
    original_price INT UNSIGNED NULL,
    price_note VARCHAR(120) NULL,
    summary TEXT NOT NULL,
    highlights JSON NOT NULL,
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    status ENUM('open', 'soon', 'closed') NOT NULL DEFAULT 'open',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS academy_registrations (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    registration_code VARCHAR(32) NOT NULL UNIQUE,
    program_id BIGINT UNSIGNED NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL,
    whatsapp VARCHAR(30) NOT NULL,
    city VARCHAR(100) NULL,
    package_type VARCHAR(60) DEFAULT 'Individu',
    teammates VARCHAR(255) NULL,
    promo_code VARCHAR(40) NULL,
    discount_amount INT UNSIGNED NOT NULL DEFAULT 0,
    total_amount INT UNSIGNED NOT NULL DEFAULT 0,
    notes TEXT NULL,
    payment_status ENUM('pending', 'paid', 'cancelled') NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (program_id) REFERENCES academy_programs(id) ON DELETE CASCADE
);

-- 2. Teman Buat CV: Packages & Orders
CREATE TABLE IF NOT EXISTS cv_packages (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    slug VARCHAR(120) NOT NULL UNIQUE,
    name VARCHAR(180) NOT NULL,
    price INT UNSIGNED NOT NULL,
    original_price INT UNSIGNED NULL,
    turnaround VARCHAR(80) NOT NULL,
    deliverables JSON NOT NULL,
    description TEXT NOT NULL,
    is_popular BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cv_orders (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    order_code VARCHAR(32) NOT NULL UNIQUE,
    package_id BIGINT UNSIGNED NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL,
    whatsapp VARCHAR(30) NOT NULL,
    target_role VARCHAR(150) NOT NULL,
    experience_level VARCHAR(80) NOT NULL,
    current_cv_url VARCHAR(255) NULL,
    notes TEXT NULL,
    ats_score_estimate TINYINT UNSIGNED NULL,
    promo_code VARCHAR(40) NULL,
    discount_amount INT UNSIGNED NOT NULL DEFAULT 0,
    total_amount INT UNSIGNED NOT NULL DEFAULT 0,
    status ENUM('pending', 'in_review', 'completed') NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (package_id) REFERENCES cv_packages(id) ON DELETE CASCADE
);

-- 3. Teman Cari Kerja: Verified Jobs & Applications
CREATE TABLE IF NOT EXISTS jobs (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    slug VARCHAR(150) NOT NULL UNIQUE,
    title VARCHAR(180) NOT NULL,
    company VARCHAR(160) NOT NULL,
    location VARCHAR(120) NOT NULL,
    region VARCHAR(60) NOT NULL,
    work_type ENUM('Full-time', 'Part-time', 'Internship', 'Contract', 'Freelance') NOT NULL DEFAULT 'Full-time',
    work_mode ENUM('On-site', 'Hybrid', 'Remote') NOT NULL DEFAULT 'On-site',
    salary_range VARCHAR(100) NULL,
    deadline DATE NOT NULL,
    description TEXT NOT NULL,
    requirements JSON NOT NULL,
    is_verified BOOLEAN NOT NULL DEFAULT TRUE,
    source VARCHAR(60) NOT NULL DEFAULT 'Talenika',
    external_apply_url VARCHAR(255) NULL,
    status ENUM('active', 'expired') NOT NULL DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS job_applications (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    application_code VARCHAR(32) NOT NULL UNIQUE,
    job_id BIGINT UNSIGNED NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL,
    whatsapp VARCHAR(30) NOT NULL,
    portfolio_url VARCHAR(255) NULL,
    cover_note TEXT NULL,
    status ENUM('submitted', 'shortlisted', 'rejected') NOT NULL DEFAULT 'submitted',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE
);

-- 4. Admin Users & Auth Tokens
CREATE TABLE IF NOT EXISTS admin_users (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(60) NOT NULL UNIQUE,
    email VARCHAR(150) NOT NULL UNIQUE,
    name VARCHAR(120) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS admin_tokens (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    admin_id BIGINT UNSIGNED NOT NULL,
    token VARCHAR(120) NOT NULL UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (admin_id) REFERENCES admin_users(id) ON DELETE CASCADE
);

INSERT IGNORE INTO admin_users (username, email, name, password_hash) VALUES
('admin', 'admin@temankarir.id', 'Admin TemanKarir', '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');

-- Seed: Teman Karir Academy
INSERT INTO academy_programs (slug, title, category, mode, schedule_label, price, original_price, price_note, summary, highlights, is_featured, status) VALUES
('human-capital-series', 'Human Capital Series: On Job Training Human Capital', 'intensif', 'Offline + Online (Zoom)', '3 Pertemuan: 17, 22 & 28 Des', 139000, 350000, 'Paket 3 orang Rp375.000', 'Program intensif berbasis standar BNSP HR dengan project nyata, penilaian langsung, dan sertifikat.', JSON_ARRAY('Berbasis standar BNSP HR', 'Project nyata & studi kasus HR', 'Sertifikat & evaluasi langsung'), TRUE, 'open'),
('work-skill-excel', 'Work-Skill Series: Microsoft Excel Fundamental', 'roadshow', 'Offline Makassar', '23 Desember · 09.00 WITA', 49000, 99000, 'Per seri', 'Kelas praktik langsung olah data kantor, VLOOKUP/XLOOKUP, Pivot Table, dan laporan admin.', JSON_ARRAY('Praktik langsung dengan studi kasus', 'Materi VLOOKUP, Pivot & Dashboard', 'Modul latihan siap pakai'), TRUE, 'open'),
('tka-online-zoom', 'TKA Online (Zoom) · Per Seri', 'online', 'Online via Zoom', 'Jadwal Mingguan · Malam', 29000, 99000, 'Per seri', 'Pilih topik karir yang kamu butuhkan, bayar per seri, dan belajar interaktif langsung dari rekruter.', JSON_ARRAY('Bayar per seri sesuai kebutuhan', 'Sesi Q&A langsung dengan rekruter', 'Rekaman kelas bisa ditonton ulang'), FALSE, 'open'),
('tka-roadshow-makassar', 'TKA Roadshow (Kelas Offline Makassar)', 'roadshow', 'Offline Makassar', 'Batch Berikutnya · Sabtu', 49000, 129000, 'Per seri', 'Kelas tatap muka per seri di Makassar untuk bedah CV, simulasi interview, dan networking langsung.', JSON_ARRAY('Tatap muka & praktik langsung', 'Bedah CV & simulasi interview', 'Komunitas pencari kerja Makassar'), FALSE, 'open'),
('tka-personal-class', 'TKA Personal Class (1-on-1 via Zoom)', 'personal', 'Online 1-on-1 Zoom', 'Jadwal Fleksibel', 99000, 249000, 'Per sesi privat', 'Pendampingan karir privat 1-on-1: bedah CV, latihan interview posisi target, dan strategi melamar.', JSON_ARRAY('1-on-1 eksklusif dengan rekruter', 'Latihan interview sesuai posisi incaran', 'Feedback personal & action plan'), FALSE, 'open'),
('teman-kelas-rekaman', 'Teman Kelas · Kelas Rekaman (9 Topik)', 'rekaman', 'Video On-Demand', 'Akses Kapan Saja', 19000, 79000, 'Akses penuh', '9 modul video siap kerja: cara kerja ATS, strategi melamar, LinkedIn, psikotes, interview, hingga negosiasi gaji.', JSON_ARRAY('9 modul lengkap (M1–M9)', 'Belajar fleksibel sesuai ritme sendiri', 'Akses materi selamanya'), FALSE, 'open');

-- Seed: Teman Buat CV
INSERT INTO cv_packages (slug, name, price, original_price, turnaround, deliverables, description, is_popular) VALUES
('teman-bikin-cv-lengkap', 'Paket Lengkap: CV ATS + CV Design', 49000, 350000, '2–3 Hari Kerja', JSON_ARRAY('Konsultasi 1-on-1 via WhatsApp Call dengan Recruiter', '1x CV ATS-Friendly (Word & PDF)', '1x CV Design Profesional (PDF)', 'Revisi 2x sampai pas dengan posisi target'), 'CV kamu dibedah dan disusun ulang langsung oleh praktisi recruiter agar lolos screening ATS dan dilirik HR.', TRUE),
('teman-review-cv', 'Review & Bedah CV ATS', 25000, 125000, '1–2 Hari Kerja', JSON_ARRAY('Audit skor ATS & struktur kata kunci', 'Catatan revisi detail per bagian CV', 'Rekomendasi ringkasan profil & pencapaian'), 'Cocok buat kamu yang sudah punya CV dan butuh validasi langsung dari sudut pandang rekruter.', FALSE);

-- Seed: Teman Cari Kerja
INSERT INTO jobs (slug, title, company, location, region, work_type, work_mode, salary_range, deadline, description, requirements, is_verified, status) VALUES
('staff-office-rifan-makassar', 'Staff Office & Administrasi', 'PT. Rifan Financindo Berjangka Makassar', 'Makassar, Sulawesi Selatan', 'Makassar', 'Full-time', 'On-site', 'Rp3.800.000 - Rp4.500.000', '2026-12-30', 'Mengelola administrasi operasional kantor, pencatatan dokumen harian, koordinasi jadwal tim, dan pelaporan data.', JSON_ARRAY('Minimal D3/S1 semua jurusan', 'Menguasai Microsoft Office & Excel', 'Komunikatif dan teliti dalam administrasi'), TRUE, 'active'),
('staff-produksi-khairunnisa-makassar', 'Staff Produksi & Operasional', 'Khairunnisa', 'Makassar, Sulawesi Selatan', 'Makassar', 'Full-time', 'On-site', 'Rp3.500.000 - Rp4.200.000', '2026-12-28', 'Bertanggung jawab terhadap alur produksi harian, pengecekan kualitas produk, serta pencatatan stok bahan.', JSON_ARRAY('Minimal SMA/SMK sederajat', 'Berpengalaman di bidang produksi lebih diutamakan', 'Disiplin dan siap bekerja dalam tim'), TRUE, 'active'),
('marketing-staff-interpreter-jakarta', 'Marketing Staff & Interpreter', 'Chungcheongnam-do Jakarta Office', 'Jakarta Pusat, DKI Jakarta', 'Jawa', 'Full-time', 'On-site', 'Rp7.000.000 - Rp10.000.000', '2027-01-10', 'Mendampingi komunikasi bisnis, penerjemahan dokumen/meeting, dan pengembangan relasi mitra.', JSON_ARRAY('S1 semua jurusan, fasih Bahasa Inggris/Korea', 'Memiliki kemampuan komunikasi & negosiasi baik', 'Bersedia penempatan Jakarta Pusat'), TRUE, 'active'),
('sales-force-fifgroup-surabaya', 'Sales Force Executive', 'FIFGROUP', 'Surabaya, Sidoarjo, Menganti', 'Jawa', 'Full-time', 'On-site', 'UMK + Insentif', '2027-01-05', 'Melakukan akuisisi pelanggan pembiayaan, menjaga relasi mitra dealer, dan mencapai target bulanan.', JSON_ARRAY('Minimal SMA/SMK atau D3', 'Memiliki kendaraan pribadi & SIM C', 'Berorientasi target dan komunikatif'), TRUE, 'active'),
('hr-recruitment-intern-makassar', 'HR Recruitment Intern (Paid)', 'Talenika Management', 'Makassar, Sulawesi Selatan', 'Makassar', 'Internship', 'Hybrid', 'Uang Saku + Sertifikat', '2026-12-25', 'Membantu proses sourcing kandidat, screening CV ATS, penjadwalan interview, dan pengelolaan database talenta.', JSON_ARRAY('Mahasiswa tingkat akhir atau Fresh Graduate Psikologi/Manajemen/IT', 'Tertarik di bidang rekrutmen dan HR', 'Aktif, rapi, dan cekatan'), TRUE, 'active');
