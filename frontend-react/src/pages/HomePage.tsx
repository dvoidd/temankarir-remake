import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlatformStats } from '../types';
import { ArrowRightIcon, BriefcaseIcon, CheckCircleIcon, FileTextIcon, GraduationCapIcon } from '../components/Icons';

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
      <section className="tk-bg-grid border-b border-tk-navy/10 py-16 md:py-24 px-4 sm:px-6">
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

          <div className="mt-8 flex flex-wrap gap-3.5">
            <Link to="/academy" className="tk-btn bg-tk-navy text-tk-yellow">
              <GraduationCapIcon className="w-5 h-5" />
              Jelajahi Academy
            </Link>
            <Link to="/buat-cv" className="tk-btn bg-tk-yellow text-tk-navy">
              <FileTextIcon className="w-5 h-5" />
              Buat CV ATS
            </Link>
            <Link to="/cari-kerja" className="tk-btn bg-white text-tk-navy border border-tk-navy/15">
              <BriefcaseIcon className="w-5 h-5" />
              Cari Lowongan
            </Link>
          </div>

          {/* Unified Segmented Metric Strip */}
          {stats && (
            <div className="mt-12 tk-surface overflow-hidden grid grid-cols-2 md:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-tk-navy/10">
              <div className="p-5 flex items-center gap-3.5">
                <span className="w-2.5 h-10 rounded-full bg-tk-navy shrink-0" />
                <div>
                  <div className="text-2xl font-black text-tk-navy">{stats.academy_programs}</div>
                  <div className="text-xs font-semibold text-tk-ink uppercase tracking-wide">Program Academy</div>
                </div>
              </div>
              <div className="p-5 flex items-center gap-3.5 bg-tk-cream/50">
                <span className="w-2.5 h-10 rounded-full bg-tk-yellow shrink-0" />
                <div>
                  <div className="text-2xl font-black text-tk-navy">{stats.cv_packages}</div>
                  <div className="text-xs font-semibold text-tk-ink uppercase tracking-wide">Paket Bedah CV</div>
                </div>
              </div>
              <div className="p-5 flex items-center gap-3.5">
                <span className="w-2.5 h-10 rounded-full bg-tk-gold shrink-0" />
                <div>
                  <div className="text-2xl font-black text-tk-navy">{stats.active_jobs}</div>
                  <div className="text-xs font-semibold text-tk-ink uppercase tracking-wide">Loker Terverifikasi</div>
                </div>
              </div>
              <div className="p-5 flex items-center gap-3.5 bg-tk-navy text-white">
                <span className="w-2.5 h-10 rounded-full bg-tk-yellow shrink-0" />
                <div>
                  <div className="text-2xl font-black text-tk-yellow">
                    {stats.total_registrations + stats.total_cv_orders + stats.total_job_applications}
                  </div>
                  <div className="text-xs font-semibold text-slate-300 uppercase tracking-wide">Aktivitas Masuk</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 3 Program Utama — Split-Header Showcase Cards */}
      <section className="tk-bg-cream py-16 md:py-20 px-4 sm:px-6 border-b border-tk-navy/10">
        <div className="max-w-6xl mx-auto">
          <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="tk-pill tk-pill-gold mb-3">3 Program Utama</span>
              <h2 className="text-3xl sm:text-5xl font-black uppercase text-tk-navy leading-tight">
                Pilih yang Kamu <span className="tk-hl-gold">Butuhkan Sekarang</span>
              </h2>
            </div>
            <p className="text-sm text-tk-ink max-w-sm">
              Dirancang modular sesuai tahap karirmu—dari upgrade skill, optimasi CV, sampai melamar kerja.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7 items-stretch">
            {/* 1. Academy */}
            <div className="tk-surface tk-surface-hover overflow-hidden flex flex-col">
              <div className="bg-tk-navy text-white p-6 relative overflow-hidden">
                <span className="absolute right-4 top-2 text-5xl font-black text-white/10 select-none">01</span>
                <div className="w-11 h-11 rounded-xl bg-tk-yellow text-tk-navy flex items-center justify-center mb-3">
                  <GraduationCapIcon className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-tk-yellow">Belajar Per Seri</span>
                <h3 className="text-xl font-black text-white mt-0.5">Teman Karir Academy</h3>
              </div>
              <div className="p-6 flex flex-col flex-1">
                <p className="text-sm text-tk-ink leading-relaxed">
                  Kelas praktis bareng rekruter: TKA Online via Zoom, Roadshow Makassar, kelas privat 1-on-1, kelas rekaman, hingga Human Capital Series.
                </p>
                <ul className="mt-5 space-y-2.5 text-sm text-tk-navy font-medium mb-7">
                  <li className="flex items-center gap-2.5"><CheckCircleIcon className="w-4 h-4 text-[#B88900] shrink-0" /> Mulai Rp19.000 – Rp139.000</li>
                  <li className="flex items-center gap-2.5"><CheckCircleIcon className="w-4 h-4 text-[#B88900] shrink-0" /> Materi langsung praktik kerja</li>
                </ul>
                <div className="mt-auto">
                  <Link to="/academy" className="tk-btn w-full bg-tk-cream-soft text-tk-navy text-sm hover:bg-tk-yellow">
                    <span>Lihat Jadwal &amp; Daftar</span>
                    <ArrowRightIcon className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>

            {/* 2. Teman Buat CV (Featured) */}
            <div className="tk-surface tk-surface-hover overflow-hidden flex flex-col ring-2 ring-tk-yellow">
              <div className="bg-tk-yellow text-tk-navy p-6 relative overflow-hidden">
                <span className="absolute right-4 top-2 text-5xl font-black text-tk-navy/10 select-none">02</span>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-11 h-11 rounded-xl bg-tk-navy text-tk-yellow flex items-center justify-center">
                    <FileTextIcon className="w-5 h-5" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-tk-navy text-tk-yellow text-[10px] font-extrabold uppercase tracking-wider">
                    Populer
                  </span>
                </div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-tk-navy/80">Lolos Screening HR</span>
                <h3 className="text-xl font-black text-tk-navy mt-0.5">Teman Buat CV</h3>
              </div>
              <div className="p-6 flex flex-col flex-1">
                <p className="text-sm text-tk-ink leading-relaxed">
                  Konsultasi langsung dengan recruiter, lalu CV-mu disusun ulang menjadi 2 versi: CV ATS-Friendly + CV Design profesional.
                </p>
                <ul className="mt-5 space-y-2.5 text-sm text-tk-navy font-medium mb-7">
                  <li className="flex items-center gap-2.5"><CheckCircleIcon className="w-4 h-4 text-[#B88900] shrink-0" /> Cek Skor CV ATS Gratis (Rust Engine)</li>
                  <li className="flex items-center gap-2.5"><CheckCircleIcon className="w-4 h-4 text-[#B88900] shrink-0" /> Promo Terbatas Rp49.000</li>
                </ul>
                <div className="mt-auto">
                  <Link to="/buat-cv" className="tk-btn w-full bg-tk-navy text-tk-yellow text-sm">
                    <span>Cek &amp; Buat CV Sekarang</span>
                    <ArrowRightIcon className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>

            {/* 3. Teman Cari Kerja */}
            <div className="tk-surface tk-surface-hover overflow-hidden flex flex-col">
              <div className="bg-tk-cream-soft text-tk-navy p-6 border-b border-tk-navy/10 relative overflow-hidden">
                <span className="absolute right-4 top-2 text-5xl font-black text-tk-navy/10 select-none">03</span>
                <div className="w-11 h-11 rounded-xl bg-tk-navy-deep text-white flex items-center justify-center mb-3">
                  <BriefcaseIcon className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#B88900]">Info Loker Kredibel</span>
                <h3 className="text-xl font-black text-tk-navy mt-0.5">Teman Cari Kerja</h3>
              </div>
              <div className="p-6 flex flex-col flex-1">
                <p className="text-sm text-tk-ink leading-relaxed">
                  Daftar lowongan Makassar, Sulawesi, dan kota besar lainnya yang sudah dicek rekruter. 100% gratis tanpa pungutan apa pun.
                </p>
                <ul className="mt-5 space-y-2.5 text-sm text-tk-navy font-medium mb-7">
                  <li className="flex items-center gap-2.5"><CheckCircleIcon className="w-4 h-4 text-[#B88900] shrink-0" /> Filter wilayah &amp; deadline cepat</li>
                  <li className="flex items-center gap-2.5"><CheckCircleIcon className="w-4 h-4 text-[#B88900] shrink-0" /> Panduan anti loker palsu</li>
                </ul>
                <div className="mt-auto">
                  <Link to="/cari-kerja" className="tk-btn w-full bg-tk-cream-soft text-tk-navy text-sm hover:bg-tk-yellow">
                    <span>Cari Lowongan Kerja</span>
                    <ArrowRightIcon className="w-4 h-4" />
                  </Link>
                </div>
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
