import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRightIcon, GraduationCapIcon } from '../components/Icons';

const MENU_META: Record<string, { title: string; category: string; note: string }> = {
  'tka-roadshow': {
    title: 'TKA Roadshow (offline)',
    category: 'Academy',
    note: 'Kelas tatap muka Teman Karir Academy di Makassar & kota lainnya sedang disiapkan jadwalnya.',
  },
  'teman-kelas': {
    title: 'Teman Kelas (rekaman)',
    category: 'Academy',
    note: 'Kelas rekaman 9 topik siap kerja beserta worksheet akan segera hadir.',
  },
  'jadwal-kelas': {
    title: 'Jadwal Kelas',
    category: 'Academy',
    note: 'Kalender jadwal kelas terbaru akan segera diperbarui dari Panel Admin.',
  },
  'teman-ngajar': {
    title: 'Teman Ngajar (jadi pengajar)',
    category: 'Academy',
    note: 'Program kolaborasi pengajar dengan bagi hasil 70% sedang disiapkan.',
  },
  'karir-kit': {
    title: 'Karir KIT',
    category: 'Produk',
    note: 'Paket tools rekruter (Teman Cek Gaji, Ngatur Duit, Bank Pertanyaan, Psikotes) segera hadir.',
  },
  'teman-ngajak-sukses': {
    title: 'Teman Ngajak Sukses',
    category: 'Produk',
    note: 'Halaman khusus program referral agent fee 10% sedang disiapkan.',
  },
  'semua-program': {
    title: 'Semua Program & Produk',
    category: 'Produk',
    note: 'Katalog lengkap seluruh program & produk digital Teman Karir akan segera tampil di sini.',
  },
  blog: {
    title: 'Blog Teman Karir',
    category: 'Blog',
    note: 'Artikel tips karir, CV, dan info dunia kerja dari rekruter sedang disiapkan.',
  },
  'tentang-kami': {
    title: 'Profil & Founder',
    category: 'Tentang Kami',
    note: 'Profil lengkap PT Teman Karir Indonesia dan Kak Yusriansyah sedang disiapkan.',
  },
  galeri: {
    title: 'Galeri',
    category: 'Tentang Kami',
    note: 'Dokumentasi kelas, roadshow, dan Career Talk Teman Karir akan segera tampil di sini.',
  },
  legal: {
    title: 'Teman Legal',
    category: 'Tentang Kami',
    note: 'Informasi legalitas & layanan Teman Legal sedang disiapkan.',
  },
  faq: {
    title: 'FAQ',
    category: 'Tentang Kami',
    note: 'Daftar pertanyaan yang sering diajukan seputar program Teman Karir sedang disiapkan.',
  },
};

export const ComingSoonPage: React.FC = () => {
  const { slug = '' } = useParams();
  const info = MENU_META[slug] || {
    title: slug.replace(/-/g, ' '),
    category: 'Program',
    note: 'Program atau kelas ini sedang disiapkan dan akan segera ditambahkan.',
  };

  return (
    <section className="tk-bg-grid py-16 md:py-24 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto bg-white border border-tk-navy/15 rounded-2xl p-8 sm:p-12 shadow-sm">
        <span className="tk-pill mb-4">{info.category}</span>
        <h1 className="tk-h1 text-3xl sm:text-5xl text-tk-navy leading-tight">
          Nantikan kelas {info.title}
        </h1>
        <p className="mt-4 text-base sm:text-lg text-tk-ink leading-relaxed">
          {info.note}
        </p>
        <div className="mt-6 p-4 rounded-xl bg-tk-cream border border-tk-navy/10 text-sm text-tk-navy">
          Kelas dan materi untuk menu <strong>{info.title}</strong> belum ditambahkan saat ini. Sambil menunggu, kamu bisa cek kelas Academy yang sudah aktif atau tanya langsung via WhatsApp.
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/academy" className="tk-btn bg-tk-navy text-tk-yellow text-sm">
            <GraduationCapIcon className="w-4 h-4" />
            Lihat Kelas Tersedia
          </Link>
          <Link to="/" className="tk-btn bg-white border border-tk-navy/20 text-tk-navy text-sm">
            Kembali ke Beranda
            <ArrowRightIcon className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
};
