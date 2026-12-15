import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlatformStats } from '../types';
import { ArrowRightIcon, AwardIcon, FileTextIcon, GraduationCapIcon, ShieldCheckIcon, UsersIcon } from '../components/Icons';

const WA_ASK_URL =
  'https://wa.me/628981561995?text=' +
  encodeURIComponent('Halo Teman Karir! Aku mau tanya tentang program Teman Karir.');

export const HomePage: React.FC = () => {
  const [stats, setStats] = useState<PlatformStats | null>(null);

  useEffect(() => {
    fetch('/api/rust/stats')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setStats(d))
      .catch(() => null);
  }, []);

  return (
    <div className="bg-white text-tk-navy">
      {/* 1. HERO: Asymmetric Editorial Split */}
      <section className="tk-bg-grid border-b border-tk-navy/10 py-14 md:py-20 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-8">
            <span className="tk-pill mb-5">Human-first Career &amp; Talent Ecosystem</span>
            <h1 className="tk-h1 text-4xl sm:text-6xl md:text-[64px] text-tk-navy leading-[1.06]">
              Nemenin setiap langkah{' '}
              <span className="tk-hl mt-1">karirmu</span>
            </h1>
            <p className="mt-6 text-base sm:text-xl text-tk-ink max-w-2xl leading-relaxed">
              Belajar cara lolos kerja langsung dari rekruter beneran. Dari bikin CV, latihan interview dan psikotes, sampai ditemenin sampai dapat kerja.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/academy" className="tk-btn bg-tk-navy text-tk-yellow">
                <GraduationCapIcon className="w-5 h-5" />
                Gabung Academy
              </Link>
              <Link to="/buat-cv" className="tk-btn bg-tk-yellow text-tk-navy">
                <FileTextIcon className="w-5 h-5" />
                Teman Bikin CV
              </Link>
              <a
                href={WA_ASK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="tk-btn bg-white text-tk-navy border border-tk-navy/20"
              >
                Tanya via WA
              </a>
            </div>
          </div>

          <aside className="lg:col-span-4 border-l-2 border-tk-yellow pl-5 py-1">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#B88900]">
              dari meja rekruter, bukan teori doang
            </p>
            <p className="text-lg font-extrabold text-tk-navy mt-2">Bareng Kak Yus!</p>
            <p className="text-xs text-tk-ink mt-2 leading-relaxed">
              Pembayaran langsung via Transfer Bank Mandiri 174-008-156-1995 a.n. PT Teman Karir Indonesia &amp; konfirmasi WhatsApp.
            </p>
            {stats && (
              <div className="mt-4 pt-4 border-t border-tk-navy/10 grid grid-cols-3 gap-2 text-center">
                <div className="bg-tk-cream rounded-xl py-2 px-1">
                  <div className="text-lg font-black text-tk-navy">{stats.academy_programs}</div>
                  <div className="text-[10px] font-bold text-tk-ink uppercase">Academy</div>
                </div>
                <div className="bg-tk-cream rounded-xl py-2 px-1">
                  <div className="text-lg font-black text-tk-navy">{stats.cv_packages}</div>
                  <div className="text-[10px] font-bold text-tk-ink uppercase">Paket CV</div>
                </div>
                <div className="bg-tk-cream rounded-xl py-2 px-1">
                  <div className="text-lg font-black text-tk-navy">{stats.active_jobs}</div>
                  <div className="text-[10px] font-bold text-tk-ink uppercase">Loker</div>
                </div>
              </div>
            )}
          </aside>
        </div>
      </section>

      {/* Typographic Running Text Ticker Strip */}
      <div className="tk-marquee-wrap bg-tk-navy text-tk-yellow py-3 overflow-hidden border-b border-tk-navy">
        <div className="tk-marquee-track text-[11px] sm:text-xs font-extrabold tracking-widest uppercase whitespace-nowrap">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-6 pr-6">
              <span>CV &amp; LINKEDIN</span>
              <span className="text-white/45">•</span>
              <span>LATIHAN INTERVIEW</span>
              <span className="text-white/45">•</span>
              <span>PSIKOTES</span>
              <span className="text-white/45">•</span>
              <span>CAREER COACHING</span>
              <span className="text-white/45">•</span>
              <span>INFO LOKER</span>
              <span className="text-white/45">•</span>
              <span>#TEMANSIAPKERJA</span>
              <span className="text-white/45">•</span>
            </div>
          ))}
        </div>
      </div>

      {/* 2. SATU AKUN, SEMUA BEKAL: Editorial Numbered Index */}
      <section className="py-16 px-4 sm:px-6 bg-white border-b border-tk-navy/10">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#B88900]">
              satu akun, semua bekal
            </span>
            <h2 className="tk-h1 text-3xl sm:text-4xl text-tk-navy mt-2">
              Punya akun Teman Karir, gratis.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-tk-ink leading-relaxed">
              Daftar sekali, bisa pakai Google. Semua kebutuhan cari kerjamu ada di satu tempat.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/academy" className="tk-btn bg-tk-yellow text-tk-navy text-xs px-4 py-2.5">
                Daftar Akun Gratis
              </Link>
              <Link to="/cari-kerja" className="tk-btn bg-white border border-tk-navy/20 text-tk-navy text-xs px-4 py-2.5">
                Lihat Info Loker
              </Link>
            </div>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 border-t sm:border-t-0 sm:border-l border-tk-navy/10">
            {[
              {
                num: '01',
                title: 'Profil Talent',
                desc: 'Isi biodata karirmu dan gabung Bank Talent supaya kami bisa mencocokkanmu dengan lowongan dari perusahaan mitra.',
              },
              {
                num: '02',
                title: 'Info loker & tips',
                desc: 'Lowongan terbaru dan artikel tips karir langsung muncul di dasbor akunmu.',
              },
              {
                num: '03',
                title: 'Kelas & KIT di satu tempat',
                desc: 'Akses Karir KIT, kelas yang kamu ikuti, dan riwayat pesanan kapan saja.',
              },
              {
                num: '04',
                title: 'Program cuan',
                desc: 'Ajak teman lewat Teman Ngajak Sukses, atau bagikan keahlianmu sebagai Teman Ngajar dengan komisi 70%.',
              },
            ].map((item, idx) => (
              <div
                key={item.num}
                className={`p-6 sm:p-7 border-b border-tk-navy/10 ${
                  idx % 2 === 0 ? 'sm:border-r' : ''
                } ${idx >= 2 ? 'sm:border-b-0' : ''}`}
              >
                <span className="font-extrabold text-xs text-[#B88900]">{item.num}</span>
                <h3 className="text-lg font-black text-tk-navy mt-1.5">{item.title}</h3>
                <p className="mt-2 text-sm text-tk-ink leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. TRAKSI & MITRA PERUSAHAAN */}
      <section className="tk-bg-cream py-14 px-4 sm:px-6 border-b border-tk-navy/10">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 divide-y md:divide-y-0 md:divide-x divide-tk-navy/15">
            <div className="pt-4 md:pt-0 md:pr-6">
              <div className="text-4xl sm:text-5xl font-black text-tk-navy">600+</div>
              <p className="mt-2 text-sm text-tk-ink">kandidat di ekosistem TemanKarir dalam dua bulan pertama</p>
            </div>
            <div className="pt-4 md:pt-0 md:px-6">
              <div className="text-4xl sm:text-5xl font-black text-tk-navy">#1</div>
              <p className="mt-2 text-sm text-tk-ink">Batch Teman Karir Academy sudah berjalan, September – Oktober 2026</p>
            </div>
            <div className="pt-4 md:pt-0 md:pl-6">
              <div className="text-4xl sm:text-5xl font-black text-tk-navy">80</div>
              <p className="mt-2 text-sm text-tk-ink">calon wisudawan di Career Talk Yudisium Administrasi Niaga PNUP</p>
            </div>
          </div>

          <div id="mitra" className="bg-white border border-tk-navy/12 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#B88900]">dipercaya bareng</span>
              <h3 className="text-2xl font-black text-tk-navy mt-1">Mitra Perusahaan</h3>
              <p className="text-sm text-tk-ink mt-1">
                Perusahaan yang sudah bekerja sama dengan Teman Karir untuk rekrutmen dan pengembangan talenta.
              </p>
            </div>
            <a
              href={WA_ASK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="tk-btn bg-tk-navy text-tk-yellow text-xs shrink-0"
            >
              Jadi mitra Teman Karir
            </a>
          </div>
        </div>
      </section>

      {/* 4. PROGRAM TEMAN KARIR (01 - 06 Varied Editorial Grid) */}
      <section className="py-16 px-4 sm:px-6 bg-white border-b border-tk-navy/10">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-2xl mb-10">
            <p className="text-sm font-bold text-[#B88900] tracking-wide">makanya, yuk kenalan sama...</p>
            <h2 className="tk-h1 text-3xl sm:text-5xl text-tk-navy mt-1">Program Teman Karir</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* 01 */}
            <div className="bg-tk-navy text-white rounded-2xl p-6 flex flex-col justify-between lg:col-span-2">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-tk-yellow">01 · Paling dicari</span>
                  <span className="text-xs text-slate-300">langsung dari rekruter beneran</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-black mt-3">Teman Karir Academy</h3>
                <p className="mt-2 text-sm sm:text-base text-slate-200 max-w-xl leading-relaxed">
                  Kelas karir per seri bareng Kak Yus: online via Zoom, offline di Makassar, sampai program intensif. Pilih topik yang kamu butuhkan.
                </p>
              </div>
              <div className="mt-6 pt-5 border-t border-white/15 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-xs text-slate-300">mulai </span>
                  <span className="text-2xl font-black text-tk-yellow">29K</span>{' '}
                  <s className="text-xs text-slate-400">99K</s>
                  <span className="text-xs text-slate-300"> /seri</span>
                </div>
                <Link to="/academy" className="tk-btn bg-tk-yellow text-tk-navy text-xs">
                  Lihat jadwal kelas <ArrowRightIcon className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* 02 */}
            <div className="bg-tk-yellow text-tk-navy rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-tk-navy text-tk-yellow text-[11px] font-extrabold uppercase">
                  02 · Baru
                </span>
                <h3 className="text-2xl font-black mt-3">Human Capital Series</h3>
                <p className="mt-2 text-sm text-tk-navy/85 leading-relaxed">
                  On Job Training Human Capital berbasis standar BNSP HR. 17, 22 &amp; 28 Des 2026, Makassar &amp; Zoom.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-tk-navy/15 flex items-center justify-between gap-2">
                <span className="text-xl font-black">139K <span className="text-xs font-semibold">/orang</span></span>
                <Link to="/academy" className="px-3.5 py-2 rounded-xl bg-tk-navy text-tk-yellow text-xs font-bold">
                  Daftar sekarang
                </Link>
              </div>
            </div>

            {/* 03 */}
            <div className="bg-tk-cream-soft border border-tk-navy/15 rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#B88900]">03 · 1-on-1</span>
                <h3 className="text-xl font-black text-tk-navy mt-2">TKA Personal Class</h3>
                <p className="mt-2 text-sm text-tk-ink leading-relaxed">
                  Kelas privat via Zoom, cuma kamu dan Kak Yus. Jadwal fleksibel, bebas tanya tanpa malu.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-tk-navy/10 flex items-center justify-between gap-2">
                <div>
                  <span className="text-xl font-black text-tk-navy">99K</span>{' '}
                  <s className="text-xs text-tk-ink">299K</s>
                  <span className="text-xs text-tk-ink"> /sesi</span>
                </div>
                <Link to="/academy" className="text-xs font-extrabold text-tk-navy underline underline-offset-4">
                  Daftar sekarang →
                </Link>
              </div>
            </div>

            {/* 04 */}
            <div className="bg-white border-2 border-tk-navy rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-tk-cream-soft text-tk-navy text-[11px] font-extrabold uppercase">
                  04 · Paling laris
                </span>
                <h3 className="text-xl font-black text-tk-navy mt-2">Teman Bikin CV</h3>
                <p className="mt-2 text-sm text-tk-ink leading-relaxed">
                  Dapat 2 CV sekaligus (ATS + Design), dirapiin sama orang yang tiap hari nyortir CV. Kuota terbatas tiap minggu.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-tk-navy/10 flex items-center justify-between gap-2">
                <div>
                  <span className="text-xl font-black text-tk-navy">49K</span>{' '}
                  <s className="text-xs text-tk-ink">350K</s>
                </div>
                <Link to="/buat-cv" className="tk-btn bg-tk-yellow text-tk-navy text-xs px-3.5 py-2">
                  Beli sekarang
                </Link>
              </div>
            </div>

            {/* 05 */}
            <div className="bg-white border border-tk-navy/15 rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#B88900]">05</span>
                <h3 className="text-xl font-black text-tk-navy mt-2">Teman Kelas</h3>
                <p className="mt-2 text-sm text-tk-ink leading-relaxed">
                  Kelas rekaman 9 topik siap kerja + worksheet. Tonton kapan aja sesuai ritme kamu.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-tk-navy/10 flex items-center justify-between gap-2">
                <div>
                  <span className="text-xl font-black text-tk-navy">19K</span>{' '}
                  <s className="text-xs text-tk-ink">171K</s>
                </div>
                <Link to="/academy" className="text-xs font-extrabold text-tk-navy underline underline-offset-4">
                  Lihat 9 topiknya →
                </Link>
              </div>
            </div>

            {/* 06 */}
            <div className="bg-tk-cream border border-tk-navy/15 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6 lg:col-span-3">
              <div className="max-w-2xl">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#B88900]">06 · Pintu masuk</span>
                <h3 className="text-xl font-black text-tk-navy mt-1">Teman Karir KIT</h3>
                <p className="mt-1.5 text-sm text-tk-ink leading-relaxed">
                  Tools yang biasa dipakai rekruter: Teman Cari Kerja, Teman Cek Gaji, Teman Ngatur Duit, worksheet, bank pertanyaan interview, latihan psikotes.
                </p>
              </div>
              <div className="flex items-center gap-4 shrink-0">
                <div>
                  <span className="text-2xl font-black text-tk-navy">15K</span>{' '}
                  <s className="text-xs text-tk-ink">250K</s>
                </div>
                <Link to="/cari-kerja" className="tk-btn bg-tk-navy text-tk-yellow text-xs">
                  Ambil KIT-nya
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. TEMAN NGAJAK SUKSES & CUAN BARENG */}
      <section className="tk-bg-cream py-16 px-4 sm:px-6 border-b border-tk-navy/10">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="bg-white border border-tk-navy/15 rounded-2xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5">
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#B88900]">Program referral</span>
              <h2 className="tk-h1 text-3xl text-tk-navy mt-1">Teman Ngajak Sukses</h2>
              <p className="mt-3 text-sm text-tk-ink leading-relaxed">
                Udah pernah ikut kelas Teman Karir? Ajak bestie kamu ikutan juga. Tiap teman yang daftar pakai kode referral kamu, kamu dapat fee Referral Agent.
              </p>
              <div className="mt-6 inline-flex items-baseline gap-2 bg-tk-yellow px-4 py-3 rounded-xl">
                <span className="text-4xl font-black text-tk-navy">10%</span>
                <span className="text-xs font-bold text-tk-navy">fee per teman yang daftar</span>
              </div>
            </div>
            <div className="lg:col-span-7 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  ['01', 'Selesaikan pendaftaran program apa pun, kode referral unik kamu langsung aktif'],
                  ['02', 'Bagikan kodenya ke teman, grup kelas, atau story kamu'],
                  ['03', 'Teman masukin kode kamu waktu daftar dan bayar'],
                  ['04', 'Fee 10% masuk ke saldo, dicairkan sebulan sekali'],
                ].map(([n, t]) => (
                  <div key={n} className="bg-tk-cream/70 rounded-xl p-4">
                    <span className="font-extrabold text-xs text-[#B88900]">
                      {n}
                    </span>
                    <p className="text-xs sm:text-sm font-medium text-tk-navy mt-1">{t}</p>
                  </div>
                ))}
              </div>
              <div className="text-xs text-tk-ink space-y-1 border-t border-tk-navy/10 pt-4">
                <p className="font-extrabold text-tk-navy mb-1">Syarat &amp; ketentuan</p>
                <p>• Fee 10% dihitung dari nominal bersih yang dibayar teman kamu, setelah diskon atau kode promo.</p>
                <p>• Teman kamu tetap boleh pakai kode referral dan kode promo sekaligus.</p>
                <p>• Semua pendaftar bisa jadi Referral Agent. Kode aktif setelah pendaftaran kamu selesai (kelas berbayar: setelah pembayaran terverifikasi).</p>
                <p>• Fee diakumulasi per bulan dan dicairkan sebulan sekali, tanpa minimal pencairan.</p>
              </div>
            </div>
          </div>

          <div>
            <div className="max-w-2xl mb-6">
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#B88900]">cuan bareng Teman Karir</span>
              <h2 className="tk-h1 text-3xl text-tk-navy mt-1">Dua cara dapat penghasilan, tanpa modal alat.</h2>
              <p className="mt-2 text-sm text-tk-ink">
                Tidak perlu punya website, akun Zoom berbayar, atau tim promosi. Pilih peranmu, Teman Karir yang mengeksekusi sisanya.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-tk-navy text-white rounded-2xl p-7">
                <div className="flex items-center gap-2 text-tk-yellow text-xs font-extrabold uppercase tracking-wider">
                  <GraduationCapIcon className="w-4 h-4" /> TEMAN NGAJAR
                </div>
                <h3 className="text-2xl font-black mt-2">Jago di bidangmu? Ajarkan.</h3>
                <p className="mt-2 text-sm text-slate-200 leading-relaxed">
                  Bikin kursus video atau buka webinar soal Excel, insight karir Odoo Developer, HR, dan lainnya. Kami sediakan web, pembayaran, Zoom, promosi, dan pendaftaran peserta. Kamu dapat 70% dari setiap penjualan.
                </p>
                <a href={WA_ASK_URL} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-1.5 text-xs font-extrabold text-tk-yellow underline underline-offset-4">
                  Jadi Teman Ngajar <ArrowRightIcon className="w-3.5 h-3.5" />
                </a>
              </div>
              <div className="bg-white border border-tk-navy/15 rounded-2xl p-7">
                <div className="flex items-center gap-2 text-[#B88900] text-xs font-extrabold uppercase tracking-wider">
                  <UsersIcon className="w-4 h-4" /> TEMAN NGAJAK SUKSES
                </div>
                <h3 className="text-2xl font-black text-tk-navy mt-2">Suka ngajak? Dapat fee.</h3>
                <p className="mt-2 text-sm text-tk-ink leading-relaxed">
                  Ajak teman ikut kelas atau beli produk digital Teman Karir pakai kode referralmu. Tidak perlu jadi panitia atau punya produk sendiri. Kamu dapat fee 10% dari setiap transaksi.
                </p>
                <Link to="/academy" className="mt-5 inline-flex items-center gap-1.5 text-xs font-extrabold text-tk-navy underline underline-offset-4">
                  Jadi Referral Agent <ArrowRightIcon className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. KENAPA TEMANKARIR? */}
      <section className="py-16 px-4 sm:px-6 bg-white border-b border-tk-navy/10">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#B88900]">kenapa TemanKarir?</span>
            <h2 className="tk-h1 text-3xl sm:text-4xl text-tk-navy mt-2">
              Recruiter beneran, bukan akun kutipan.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-tk-ink leading-relaxed">
              Didirikan Mei 2026 di Makassar oleh Muh. Yusriansyah (Kak Yus), lulusan Psikologi UNM yang sehari-hari merekrut blue collar, white collar, sampai managerial.
            </p>
            <div className="mt-5 space-y-2">
              <div className="text-xs font-extrabold uppercase text-tk-navy flex items-center gap-1.5">
                <AwardIcon className="w-4 h-4 text-[#B88900]" /> Instruktur bersertifikat BNSP
              </div>
              <div className="flex flex-wrap gap-2">
                {['Certified HC Supervisor (BNSP)', 'Certified HR Staff (BNSP)', 'Ahli K3 Umum'].map((b) => (
                  <span key={b} className="px-3 py-1 rounded-full bg-tk-cream-soft text-tk-navy text-xs font-bold">
                    {b}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              ['Human-first', 'Kandidat diperlakukan sebagai teman, bukan angka.'],
              ['Real dari rekruter', 'Insight dari dapur rekrutmen yang beneran.'],
              ['Nemenin, bukan menggurui', 'Posisinya kakak yang udah duluan, bukan dosen.'],
              ['Praktis', 'Tiap sesi ninggalin hal yang bisa langsung dipraktikkan.'],
            ].map(([title, desc]) => (
              <div key={title} className="p-5 rounded-2xl bg-tk-cream/60 border border-tk-navy/10">
                <h3 className="text-base font-black text-tk-navy">{title}</h3>
                <p className="mt-1.5 text-sm text-tk-ink">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. TEMAN SUKSES (TESTIMONI) */}
      <section id="cerita" className="tk-bg-cream py-16 px-4 sm:px-6 border-b border-tk-navy/10">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-2xl mb-10">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#B88900]">Teman Sukses</span>
            <h2 className="tk-h1 text-3xl sm:text-4xl text-tk-navy mt-1">
              Mereka udah buktiin. dan kamu bisa jadi berikutnya!
            </h2>
          </div>

          <div className="bg-tk-navy text-white rounded-2xl p-6 sm:p-8 mb-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-4">
              <img
                src="/wp-content/uploads/2026/10/rifal-mafaza-teman-sukses.jpg"
                alt="Rif'al Mafaza, UI/UX Designer"
                className="w-full h-72 md:h-80 object-cover object-top rounded-xl border border-white/15"
                loading="lazy"
              />
            </div>
            <div className="md:col-span-8">
              <span className="text-xs font-extrabold uppercase tracking-wider text-tk-yellow">Teman Sukses · Highlight</span>
              <h3 className="text-2xl font-black mt-2">Cerita Mas Rif’al</h3>
              <blockquote className="mt-3 text-base sm:text-lg text-slate-100 leading-relaxed">
                “Dalam waktu kurang dari sebulan, saya sudah resmi bekerja sebagai UI/UX Designer di tempat baru, sesuatu yang sebelumnya rasanya masih jauh.”
              </blockquote>
              <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                “Yang paling berkesan dari Teman Karir adalah bagaimana mereka benar-benar menyiapkan saya. Saya diberi tahu apa saja yang perlu disiapkan sebelum interview, sehingga saya bisa berbicara dengan lebih percaya diri. Penyampaian saat sesi tanya jawabnya pun terasa santai dan mengalir, jadi saya tidak terlalu tegang dan bisa jadi diri sendiri.”
              </p>
              <div className="mt-4 text-xs font-bold text-tk-yellow">
                Rif’al Mafaza · UI/UX Designer · IT Japan Company (branch Indonesia)
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-tk-navy/12 rounded-2xl overflow-hidden flex flex-col">
              <img
                src="/wp-content/uploads/2026/10/ChatGPT-Image-Jun-15-2026-09_40_25-AM-768x953.png"
                alt="Suldi Panca Mulia, General Affairs"
                className="w-full h-64 object-cover object-top"
                loading="lazy"
              />
              <div className="p-6 flex-1">
                <h4 className="font-black text-tk-navy">Suldi Panca Mulia</h4>
                <p className="text-xs font-bold text-[#B88900] mt-0.5">General Affairs · Mining Industry, Morowali</p>
                <p className="mt-3 text-sm text-tk-ink leading-relaxed">
                  Lulusan Pendidikan Bahasa Inggris yang sempat bingung memilih antara Finance atau General Affairs. Setelah ikut Teman Karir Academy, arah karirnya jadi jelas: sekarang berkarir di bidang General Services di industri tambang.
                </p>
                <p className="mt-3 text-[11px] text-tk-ink/70">Diceritakan ulang dari obrolan dengan Panca.</p>
              </div>
            </div>
            <div className="bg-white border border-tk-navy/12 rounded-2xl overflow-hidden flex flex-col">
              <img
                src="/wp-content/uploads/2026/10/ugustiningtyas-teman-sukses.jpg"
                alt="Ugustiningtyas, Jr. Odoo Developer"
                className="w-full h-64 object-cover object-top"
                loading="lazy"
              />
              <div className="p-6 flex-1">
                <h4 className="font-black text-tk-navy">Ugustiningtyas</h4>
                <p className="text-xs font-bold text-[#B88900] mt-0.5">Jr. Odoo Developer · Head Office Mining Industry &amp; Holding Company</p>
                <p className="mt-3 text-sm text-tk-ink leading-relaxed">
                  “Awalnya saya kurang percaya diri karena pemahaman Odoo saya masih sebatas teori. Saya dibantu mulai dari persiapan CV hingga bimbingan mendalam untuk wawancara kerja. Bimbingannya terstruktur, jelas, dan tepat sasaran. Saya sangat bersyukur dan bangga bisa lolos seleksi.”
                </p>
              </div>
            </div>
            <div className="bg-white border border-tk-navy/12 rounded-2xl overflow-hidden flex flex-col">
              <img
                src="/wp-content/uploads/2026/12/testi-rahma-khaerunnisa.jpg"
                alt="Rahma Khaerunnisa, Pelanggan Teman Bikin CV"
                className="w-full h-64 object-cover object-top"
                loading="lazy"
              />
              <div className="p-6 flex-1">
                <h4 className="font-black text-tk-navy">Rahma Khaerunnisa</h4>
                <p className="text-xs font-bold text-[#B88900] mt-0.5">Pelanggan Teman Bikin CV · Lolos screening interview kerja ke Turki</p>
                <p className="mt-3 text-sm text-tk-ink leading-relaxed">
                  “Gak expect di Teman Karir bisa dibuatin CV dengan harga murah, dapat 1 CV ATS, 1 CV Design, bisa revisi berkali-kali lagi, sabar banget Kak Yus nyaa. Alhamdulillah dengan CV baru ini aku bisa lulus di screening interview online untuk kerja ke Turki”
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. CTA AKHIR & LEGALITAS */}
      <section className="py-14 px-4 sm:px-6 bg-white">
        <div className="max-w-6xl mx-auto bg-tk-yellow rounded-2xl p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <span className="text-xs font-extrabold uppercase tracking-wider text-tk-navy">
              Mau jadi Teman Sukses berikutnya?
            </span>
            <h2 className="tk-h1 text-3xl sm:text-4xl text-tk-navy mt-1">Siap naik level?</h2>
            <p className="mt-2 text-sm sm:text-base text-tk-navy/85">
              Daftar dan bayar semua kelas Academy langsung di sini: online, offline, Personal Class, sampai Human Capital Series.
            </p>
            <p className="mt-3 text-xs font-semibold text-tk-navy/75 flex items-center gap-1.5">
              <ShieldCheckIcon className="w-4 h-4" /> PT Teman Karir Indonesia, perusahaan resmi terdaftar di Kemenkumham RI.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link to="/academy" className="tk-btn bg-tk-navy text-tk-yellow">
              Daftar Sekarang <ArrowRightIcon className="w-4 h-4" />
            </Link>
            <Link to="/cari-kerja" className="tk-btn bg-white text-tk-navy">
              Info Lowongan
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
