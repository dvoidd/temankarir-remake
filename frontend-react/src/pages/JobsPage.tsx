import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { JobItem } from '../types';
import { ArrowRightIcon, CalendarIcon, CheckCircleIcon, MapPinIcon, SearchIcon, ShieldAlertIcon } from '../components/Icons';

const getInitials = (company: string) =>
  company
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

export const JobsPage: React.FC = () => {
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [q, setQ] = useState('');
  const [region, setRegion] = useState('Semua');
  const [sort, setSort] = useState('latest');
  const [loading, setLoading] = useState(true);

  const [selectedJob, setSelectedJob] = useState<JobItem | null>(null);
  const [applyForm, setApplyForm] = useState({
    full_name: '',
    email: '',
    whatsapp: '',
    portfolio_url: '',
    cover_note: '',
  });
  const [applyMsg, setApplyMsg] = useState<string | null>(null);
  const [applyErr, setApplyErr] = useState<string | null>(null);

  const fetchJobs = (searchQ: string, reg: string, srt: string) => {
    setLoading(true);
    const params = new URLSearchParams();
    if (searchQ.trim()) params.set('q', searchQ.trim());
    if (reg !== 'Semua') params.set('region', reg);
    params.set('sort', srt);

    fetch(`/api/rust/jobs/search?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => setJobs(Array.isArray(d) ? d : []))
      .catch(() => setJobs([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchJobs(q, region, sort);
  }, [region, sort]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchJobs(q, region, sort);
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob) return;
    setApplyErr(null);
    const res = await fetch(`/api/jobs/${selectedJob.id}/apply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(applyForm),
    });
    const data = await res.json();
    if (!res.ok) {
      setApplyErr(data.message || 'Gagal mengirim lamaran.');
    } else {
      setApplyMsg(`Lamaran terkirim! Kode pelacakan: ${data.data.application_code}`);
      setApplyForm({ full_name: '', email: '', whatsapp: '', portfolio_url: '', cover_note: '' });
    }
  };

  return (
    <div>
      <section className="tk-bg-grid border-b border-tk-navy/10 py-14 px-4 sm:px-6">
        <div className="w-full px-2 sm:px-6 lg:px-10">
          <span className="tk-pill mb-4">Program 03 · Teman Cari Kerja</span>
          <h1 className="tk-h1 text-3xl sm:text-5xl text-tk-navy max-w-3xl">
            Lowongan Kerja yang <span className="tk-hl mt-1">Sudah Dicek Rekruter.</span>
          </h1>
          <p className="mt-4 text-base sm:text-lg text-tk-ink max-w-2xl">
            Info loker Makassar, Jawa, dan kota lainnya dari mitra TemanKarir. Gratis 100% tanpa pungutan biaya apa pun untuk pelamar.
          </p>

          {/* Floating Command Search Bar */}
          <form onSubmit={handleSearch} className="mt-7 tk-surface p-2.5 grid grid-cols-1 md:grid-cols-12 gap-2.5">
            <div className="md:col-span-6 relative">
              <SearchIcon className="w-4 h-4 text-tk-ink absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="Cari posisi, perusahaan, atau kota..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="w-full border border-tk-navy/15 focus:border-tk-navy focus:outline-none rounded-xl pl-10 pr-3 py-2.5 text-sm bg-tk-cream/30"
              />
            </div>
            <div className="md:col-span-2">
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full border border-tk-navy/15 focus:border-tk-navy focus:outline-none rounded-xl px-3 py-2.5 text-sm bg-white font-semibold"
              >
                <option value="Semua">Semua Wilayah</option>
                <option value="Makassar">Makassar</option>
                <option value="Jawa">Jawa</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="w-full border border-tk-navy/15 focus:border-tk-navy focus:outline-none rounded-xl px-3 py-2.5 text-sm bg-white font-semibold"
              >
                <option value="latest">Terbaru</option>
                <option value="deadline">Deadline Terdekat</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <button type="submit" className="tk-btn w-full bg-tk-navy text-tk-yellow text-sm py-2.5">
                Cari Loker
              </button>
            </div>
          </form>
        </div>
      </section>

      <section className="tk-bg-cream py-12 px-4 sm:px-6">
        <div className="w-full px-2 sm:px-6 lg:px-10 space-y-8">
          {loading ? (
            <div className="tk-surface p-8 text-center text-sm font-bold">Memuat lowongan via Rust Engine...</div>
          ) : jobs.length === 0 ? (
            <div className="tk-surface p-8 text-center text-sm font-bold">Belum ada lowongan yang sesuai filter.</div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {jobs.map((job) => (
                <div key={job.id} className="tk-surface tk-surface-hover p-6 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 rounded-2xl bg-tk-navy text-tk-yellow flex items-center justify-center font-black text-sm shrink-0">
                          {getInitials(job.company)}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-[#B88900]">{job.company}</p>
                          <h3 className="text-lg font-black text-tk-navy leading-snug">{job.title}</h3>
                        </div>
                      </div>
                      {job.is_verified && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold shrink-0">
                          <CheckCircleIcon className="w-3.5 h-3.5" /> Verified
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 mt-4">
                      <span className="px-2.5 py-1 rounded-lg bg-tk-navy text-tk-yellow text-[11px] font-bold uppercase">
                        {job.work_type}
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-tk-cream-soft text-tk-navy text-[11px] font-bold">
                        {job.work_mode}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-tk-ink font-medium px-2 py-1">
                        <MapPinIcon className="w-3.5 h-3.5 text-[#B88900]" /> {job.location}
                      </span>
                    </div>

                    <p className="text-sm text-tk-ink mt-3 leading-relaxed">{job.description}</p>
                    {job.external_apply_url && (
                      <p className="text-[11px] font-semibold text-tk-navy/70 mt-2">
                        Sumber mitra: <span className="font-extrabold text-tk-navy">{job.source || 'Talenika'}</span> · Lamar gratis tanpa pungutan biaya
                      </p>
                    )}
                  </div>

                  <div className="pt-4 border-t border-tk-navy/10 flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs text-tk-ink space-y-0.5">
                      <div className="flex items-center gap-1 font-medium">
                        <CalendarIcon className="w-3.5 h-3.5" /> Deadline: {job.deadline}
                      </div>
                      {job.salary_range && (
                        <div className="font-bold text-tk-navy">{job.salary_range}</div>
                      )}
                    </div>
                    {job.external_apply_url ? (
                      <a
                        href={job.external_apply_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="tk-btn bg-tk-yellow text-tk-navy text-xs px-4 py-2.5"
                      >
                        <span>Lamar via Talenika</span>
                        <ArrowRightIcon className="w-3.5 h-3.5" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedJob(job);
                          setApplyMsg(null);
                          setApplyErr(null);
                        }}
                        className="tk-btn bg-tk-yellow text-tk-navy text-xs px-4 py-2.5"
                      >
                        <span>Lamar Sekarang</span>
                        <ArrowRightIcon className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* CV CTA Banner + Red Flag Guide */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            <div className="tk-surface bg-tk-navy text-white p-7 flex flex-col justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-tk-yellow">Tips Lolos Screening</span>
                <h3 className="text-xl font-black text-white mt-1">Siapkan CV ATS-Friendly Sebelum Melamar</h3>
                <p className="text-sm text-slate-300 mt-2 mb-5">
                  Masih bingung merapikan CV agar dilirik HR? Gunakan layanan Teman Buat CV atau cek skor ATS gratis.
                </p>
              </div>
              <div>
                <Link to="/buat-cv" className="tk-btn bg-tk-yellow text-tk-navy text-xs">
                  Buka Teman Buat CV
                </Link>
              </div>
            </div>
            <div className="tk-surface p-7 border-l-4 border-l-red-600">
              <div className="flex items-center gap-2 text-red-700 font-black text-base mb-3">
                <ShieldAlertIcon className="w-5 h-5" /> Waspada Red Flag Loker Palsu
              </div>
              <ul className="text-xs sm:text-sm text-tk-ink space-y-2">
                <li>• Diminta membayar biaya seragam, pelatihan, atau tiket perjalanan.</li>
                <li>• Gaji tidak masuk akal untuk posisi entry-level tanpa syarat jelas.</li>
                <li>• Rekrutmen memakai email gratis mencurigakan tanpa alamat kantor resmi.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {selectedJob && (
        <div className="fixed inset-0 z-50 bg-tk-navy/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="tk-surface bg-white max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-start justify-between gap-4 mb-4 pb-4 border-b border-tk-navy/10">
              <div>
                <span className="text-xs font-extrabold uppercase text-[#B88900]">Lamar Posisi</span>
                <h3 className="text-xl font-black text-tk-navy">{selectedJob.title}</h3>
                <p className="text-xs text-tk-ink">{selectedJob.company} · {selectedJob.location}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedJob(null)}
                className="px-3 py-1.5 rounded-lg bg-tk-cream text-tk-navy text-xs font-bold hover:bg-tk-yellow transition-colors"
              >
                Tutup
              </button>
            </div>

            {applyMsg ? (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-500 text-emerald-900 text-sm font-semibold">
                {applyMsg}
              </div>
            ) : (
              <form onSubmit={handleApply} className="space-y-3">
                {applyErr && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-400 text-red-800 text-xs font-semibold">{applyErr}</div>
                )}
                <div>
                  <label className="block text-xs font-bold text-tk-navy mb-1">Nama Lengkap *</label>
                  <input
                    required
                    type="text"
                    value={applyForm.full_name}
                    onChange={(e) => setApplyForm({ ...applyForm, full_name: e.target.value })}
                    className="w-full border border-tk-navy/25 focus:border-tk-navy focus:outline-none rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-tk-navy mb-1">Email *</label>
                    <input
                      required
                      type="email"
                      value={applyForm.email}
                      onChange={(e) => setApplyForm({ ...applyForm, email: e.target.value })}
                      className="w-full border border-tk-navy/25 focus:border-tk-navy focus:outline-none rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-tk-navy mb-1">WhatsApp *</label>
                    <input
                      required
                      type="tel"
                      value={applyForm.whatsapp}
                      onChange={(e) => setApplyForm({ ...applyForm, whatsapp: e.target.value })}
                      className="w-full border border-tk-navy/25 focus:border-tk-navy focus:outline-none rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-tk-navy mb-1">Link CV / LinkedIn / Portofolio</label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={applyForm.portfolio_url}
                    onChange={(e) => setApplyForm({ ...applyForm, portfolio_url: e.target.value })}
                    className="w-full border border-tk-navy/25 focus:border-tk-navy focus:outline-none rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-tk-navy mb-1">Catatan Singkat untuk Rekruter</label>
                  <textarea
                    rows={3}
                    value={applyForm.cover_note}
                    onChange={(e) => setApplyForm({ ...applyForm, cover_note: e.target.value })}
                    className="w-full border border-tk-navy/25 focus:border-tk-navy focus:outline-none rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <button type="submit" className="tk-btn w-full bg-tk-yellow text-tk-navy text-sm">
                  Kirim Lamaran
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
