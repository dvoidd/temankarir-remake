import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlatformStats } from '../types';
import { BriefcaseIcon, CheckCircleIcon, FileTextIcon, GraduationCapIcon } from '../components/Icons';

export const HomePage: React.FC = () => {
  const [stats, setStats] = useState<PlatformStats | null>(null);

  useEffect(() => {
    fetch('/api/rust/stats')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setStats(d))
      .catch(() => null);
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="tk-bg-grid border-b-[3px] border-tk-navy py-16 md:py-24 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <span className="tk-pill mb-5">Platform Karir Praktis · Makassar &amp; Nasional</span>
          <h1 className="tk-h1 text-4xl sm:text-6xl md:text-7xl text-tk-navy max-w-4xl">
            Siap Kerja Bukan Kebetulan,{' '}
            <span className="tk-hl mt-2">Tapi Dipersiapkan.</span>
          </h1>
          <p className="mt-6 text-base sm:text-xl text-tk-ink max-w-2xl leading-relaxed">
            Belajar langsung dari praktisi rekruter, bedah CV agar lolos screening ATS, dan temukan lowongan kerja terverifikasi tanpa biaya pelamar.
          </p>
          <p className="font-hand text-2xl sm:text-3xl text-[#B88900] mt-3">
            3 program utama untuk bantu langkah karirmu dari nol sampai diterima
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link to="/academy" className="tk-btn bg-tk-navy text-tk-yellow">
              <GraduationCapIcon className="w-5 h-5" />
              Jelajahi Academy
            </Link>
            <Link to="/buat-cv" className="tk-btn bg-tk-yellow text-tk-navy">
              <FileTextIcon className="w-5 h-5" />
              Buat CV ATS
            </Link>
            <Link to="/cari-kerja" className="tk-btn bg-white text-tk-navy">
              <BriefcaseIcon className="w-5 h-5" />
              Cari Lowongan
            </Link>
          </div>

          {stats && (
            <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="tk-card-navy p-4 bg-white">
                <div className="text-2xl font-black text-tk-navy">{stats.academy_programs}</div>
                <div className="text-xs font-semibold text-tk-ink uppercase tracking-wide">Program Academy</div>
              </div>
              <div className="tk-card-navy p-4 bg-tk-cream">
                <div className="text-2xl font-black text-tk-navy">{stats.cv_packages}</div>
                <div className="text-xs font-semibold text-tk-ink uppercase tracking-wide">Paket Bedah CV</div>
              </div>
              <div className="tk-card-navy p-4 bg-white">
                <div className="text-2xl font-black text-tk-navy">{stats.active_jobs}</div>
                <div className="text-xs font-semibold text-tk-ink uppercase tracking-wide">Loker Terverifikasi</div>
              </div>
              <div className="tk-card-navy p-4 bg-tk-yellow">
                <div className="text-2xl font-black text-tk-navy">
                  {stats.total_registrations + stats.total_cv_orders + stats.total_job_applications}
                </div>
                <div className="text-xs font-semibold text-tk-navy uppercase tracking-wide">Aktivitas Masuk</div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 3 Program Utama */}
      <section className="tk-bg-cream py-16 md:py-20 px-4 sm:px-6 border-b-[3px] border-tk-navy">
        <div className="max-w-6xl mx-auto">
          <div className="mb-10">
            <span className="tk-pill tk-pill-gold mb-3">3 Program Utama</span>
            <h2 className="text-3xl sm:text-5xl font-black uppercase text-tk-navy leading-tight">
              Pilih yang Kamu <span className="tk-hl-gold">Butuhkan Sekarang</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {/* 1. Academy */}
            <div className="tk-card-navy p-7 flex flex-col">
              <div className="w-12 h-12 rounded-xl bg-tk-navy text-tk-yellow flex items-center justify-center mb-4">
                <GraduationCapIcon className="w-6 h-6" />
              </div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#B88900]">01 · Belajar Per Seri</span>
              <h3 className="text-2xl font-black text-tk-navy mt-1">Teman Karir Academy</h3>
              <p className="text-sm text-tk-ink mt-3 leading-relaxed">
                Kelas praktis bareng rekruter: TKA Online via Zoom, Roadshow Makassar, kelas privat 1-on-1, kelas rekaman, hingga Human Capital Series.
              </p>
              <ul className="mt-4 space-y-2 text-sm text-tk-navy font-medium mb-6">
                <li className="flex items-center gap-2"><CheckCircleIcon className="w-4 h-4 text-[#B88900] shrink-0" /> Mulai Rp19.000 – Rp139.000</li>
                <li className="flex items-center gap-2"><CheckCircleIcon className="w-4 h-4 text-[#B88900] shrink-0" /> Materi langsung praktik kerja</li>
              </ul>
              <div className="mt-auto">
                <Link to="/academy" className="tk-btn w-full bg-tk-yellow text-tk-navy text-sm">
                  Lihat Jadwal &amp; Daftar
                </Link>
              </div>
            </div>

            {/* 2. Teman Buat CV */}
            <div className="tk-card p-7 bg-tk-yellow flex flex-col">
              <div className="w-12 h-12 rounded-xl bg-tk-navy text-tk-yellow flex items-center justify-center mb-4">
                <FileTextIcon className="w-6 h-6" />
              </div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-tk-navy">02 · Lolos Screening HR</span>
              <h3 className="text-2xl font-black text-tk-navy mt-1">Teman Buat CV</h3>
              <p className="text-sm text-tk-navy/90 mt-3 leading-relaxed">
                Konsultasi langsung dengan recruiter, lalu CV-mu disusun ulang menjadi 2 versi: CV ATS-Friendly + CV Design profesional.
              </p>
              <ul className="mt-4 space-y-2 text-sm text-tk-navy font-semibold mb-6">
                <li className="flex items-center gap-2"><CheckCircleIcon className="w-4 h-4 shrink-0" /> Cek Skor CV ATS Gratis (Rust Engine)</li>
                <li className="flex items-center gap-2"><CheckCircleIcon className="w-4 h-4 shrink-0" /> Promo Terbatas Rp49.000</li>
              </ul>
              <div className="mt-auto">
                <Link to="/buat-cv" className="tk-btn w-full bg-tk-navy text-tk-yellow text-sm">
                  Cek &amp; Buat CV Sekarang
                </Link>
              </div>
            </div>

            {/* 3. Teman Cari Kerja */}
            <div className="tk-card-navy p-7 flex flex-col">
              <div className="w-12 h-12 rounded-xl bg-tk-navy text-tk-yellow flex items-center justify-center mb-4">
                <BriefcaseIcon className="w-6 h-6" />
              </div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#B88900]">03 · Info Loker Kredibel</span>
              <h3 className="text-2xl font-black text-tk-navy mt-1">Teman Cari Kerja</h3>
              <p className="text-sm text-tk-ink mt-3 leading-relaxed">
                Daftar lowongan Makassar, Sulawesi, dan kota besar lainnya yang sudah dicek rekruter. 100% gratis tanpa pungutan apa pun.
              </p>
              <ul className="mt-4 space-y-2 text-sm text-tk-navy font-medium mb-6">
                <li className="flex items-center gap-2"><CheckCircleIcon className="w-4 h-4 text-[#B88900] shrink-0" /> Filter wilayah &amp; deadline cepat</li>
                <li className="flex items-center gap-2"><CheckCircleIcon className="w-4 h-4 text-[#B88900] shrink-0" /> Panduan anti loker palsu</li>
              </ul>
              <div className="mt-auto">
                <Link to="/cari-kerja" className="tk-btn w-full bg-white text-tk-navy text-sm">
                  Cari Lowongan Kerja
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Navy */}
      <section className="tk-bg-navy py-16 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto text-center">
          <span className="tk-pill tk-pill-gold mb-4">Mulai Dari Mana?</span>
          <h2 className="text-3xl sm:text-4xl font-black uppercase text-white">
            Masih Bingung Pilih Kelas atau Mau Review CV Dulu?
          </h2>
          <p className="text-slate-300 mt-4 max-w-2xl mx-auto">
            Coba cek skor CV-mu dulu secara gratis di halaman Teman Buat CV, atau langsung tanya tim TemanKarir lewat WhatsApp.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-4">
            <Link to="/buat-cv" className="tk-btn bg-tk-yellow text-tk-navy">
              Tes Skor CV ATS Gratis
            </Link>
            <a
              href="https://wa.me/628981561995"
              target="_blank"
              rel="noreferrer"
              className="tk-btn bg-white text-tk-navy"
            >
              Chat WhatsApp Admin
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
