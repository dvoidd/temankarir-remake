import React, { useEffect, useState } from 'react';
import { CvAnalyzeResult, CvPackage } from '../types';
import { CheckCircleIcon, FileTextIcon } from '../components/Icons';

const formatRp = (n: number) => 'Rp' + n.toLocaleString('id-ID');

export const CvPage: React.FC = () => {
  const [packages, setPackages] = useState<CvPackage[]>([]);
  const [cvText, setCvText] = useState('');
  const [targetRole, setTargetRole] = useState('Staff HR / Admin');
  const [analysis, setAnalysis] = useState<CvAnalyzeResult | null>(null);
  const [analyzing, setAnalyzing] = useState(false);

  const [selectedPkg, setSelectedPkg] = useState<number>(1);
  const [orderForm, setOrderForm] = useState({
    full_name: '',
    email: '',
    whatsapp: '',
    target_role: '',
    experience_level: 'Fresh Graduate',
    current_cv_url: '',
    notes: '',
  });
  const [orderResult, setOrderResult] = useState<string | null>(null);
  const [orderError, setOrderError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/cv/packages')
      .then((r) => r.json())
      .then((d) => {
        const list = Array.isArray(d.data) ? d.data : [];
        setPackages(list);
        if (list.length > 0) setSelectedPkg(list[0].id);
      })
      .catch(() => setPackages([]));
  }, []);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cvText.trim()) return;
    setAnalyzing(true);
    try {
      const res = await fetch('/api/rust/cv/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cv_text: cvText, target_role: targetRole }),
      });
      const data = await res.json();
      setAnalysis(data);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setOrderError(null);
    setOrderResult(null);
    const res = await fetch('/api/cv/order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        package_id: selectedPkg,
        ...orderForm,
        ats_score_estimate: analysis?.score ?? null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setOrderError(data.message || 'Gagal membuat pesanan.');
    } else {
      setOrderResult(`Pesanan CV berhasil dibuat! Kode: ${data.data.order_code}`);
      setOrderForm({
        full_name: '',
        email: '',
        whatsapp: '',
        target_role: '',
        experience_level: 'Fresh Graduate',
        current_cv_url: '',
        notes: '',
      });
    }
  };

  return (
    <div>
      {/* Header */}
      <section className="tk-bg-grid border-b border-tk-navy/10 py-14 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <span className="tk-pill mb-4">Program 02 · Teman Buat CV</span>
          <h1 className="tk-h1 text-3xl sm:text-5xl text-tk-navy max-w-3xl">
            CV Lolos ATS &amp; <span className="tk-hl mt-1">Dilirik Rekruter.</span>
          </h1>
          <p className="mt-4 text-base sm:text-lg text-tk-ink max-w-2xl">
            Banyak CV gugur sebelum dibaca HR bukan karena kandidatnya kurang mampu, tapi karena format dan kata kuncinya tidak terbaca sistem ATS.
          </p>
        </div>
      </section>

      {/* Unified Split-Comparison Board */}
      <section className="tk-bg-cream py-12 px-4 sm:px-6 border-b border-tk-navy/10">
        <div className="max-w-6xl mx-auto tk-surface overflow-hidden grid grid-cols-1 md:grid-cols-2">
          <div className="p-7 sm:p-8 bg-white">
            <span className="px-3 py-1 rounded-full bg-red-100 text-red-800 text-xs font-extrabold uppercase">Sebelum</span>
            <h3 className="text-xl font-black text-tk-navy mt-3">Data Berlebihan &amp; Deskripsi Pasif</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-tk-ink">
              <li className="flex items-start gap-2.5"><span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-2 shrink-0" /> Memuat TTL, agama, tinggi/berat badan, dan hobi yang tidak relevan.</li>
              <li className="flex items-start gap-2.5"><span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-2 shrink-0" /> Tujuan karir terlalu umum tanpa menyebut posisi target.</li>
              <li className="flex items-start gap-2.5"><span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-2 shrink-0" /> Pengalaman hanya menulis tugas harian tanpa angka pencapaian.</li>
            </ul>
          </div>
          <div className="p-7 sm:p-8 bg-tk-navy text-white border-t md:border-t-0 md:border-l border-tk-navy/10">
            <span className="px-3 py-1 rounded-full bg-tk-yellow text-tk-navy text-xs font-extrabold uppercase">Sesudah</span>
            <h3 className="text-xl font-black text-white mt-3">Terstruktur ATS + Pencapaian Terukur</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-200">
              <li className="flex items-start gap-2.5"><CheckCircleIcon className="w-4 h-4 text-tk-yellow mt-0.5 shrink-0" /> Ringkasan profil tajam sesuai posisi target &amp; kata kunci HR.</li>
              <li className="flex items-start gap-2.5"><CheckCircleIcon className="w-4 h-4 text-tk-yellow mt-0.5 shrink-0" /> Pengalaman kerja memakai kata kerja aktif + metrik angka (% / jumlah).</li>
              <li className="flex items-start gap-2.5"><CheckCircleIcon className="w-4 h-4 text-tk-yellow mt-0.5 shrink-0" /> Dapat 2 file: CV ATS-Friendly (Word/PDF) + CV Design profesional.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Rust ATS Analyzer + Order Form */}
      <section className="py-14 px-4 sm:px-6 bg-white">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Left: Dark-Header Tool Card */}
          <div className="tk-surface overflow-hidden">
            <div className="bg-tk-navy px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-white">
                <FileTextIcon className="w-5 h-5 text-tk-yellow" />
                <span className="font-bold text-sm">Cek Skor CV ATS Gratis</span>
              </div>
              <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-tk-yellow text-tk-navy">
                Rust Engine
              </span>
            </div>
            <div className="p-6 bg-tk-cream/40">
              <p className="text-sm text-tk-ink mb-4">
                Tempel ringkasan atau isi CV kamu untuk melihat kesiapan kata kunci ATS secara instan.
              </p>

              <form onSubmit={handleAnalyze} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-tk-navy mb-1">Posisi Target</label>
                  <input
                    type="text"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    className="w-full border border-tk-navy/25 focus:border-tk-navy focus:outline-none rounded-xl px-3 py-2 text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-tk-navy mb-1">Teks CV Kamu *</label>
                  <textarea
                    required
                    rows={6}
                    placeholder="Tempel isi CV (pengalaman, pendidikan, skill, pencapaian)..."
                    value={cvText}
                    onChange={(e) => setCvText(e.target.value)}
                    className="w-full border border-tk-navy/25 focus:border-tk-navy focus:outline-none rounded-xl px-3 py-2 text-sm bg-white"
                  />
                </div>
                <button type="submit" disabled={analyzing} className="tk-btn bg-tk-navy text-tk-yellow text-sm">
                  {analyzing ? 'Menganalisis...' : 'Analisis Skor ATS'}
                </button>
              </form>

              {analysis && (
                <div className="mt-5 p-5 rounded-2xl bg-white border border-tk-navy/15 shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <div className="text-[11px] font-bold text-tk-ink uppercase tracking-wider">Skor Kesiapan ATS</div>
                      <div className="text-3xl font-black text-tk-navy">{analysis.score}<span className="text-base font-bold text-tk-ink">/100</span></div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-tk-yellow text-tk-navy text-xs font-black">
                      {analysis.grade}
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-tk-cream overflow-hidden mb-3">
                    <div
                      className="h-full bg-tk-navy rounded-full transition-all"
                      style={{ width: `${Math.min(100, Math.max(0, analysis.score))}%` }}
                    />
                  </div>
                  {analysis.recommendations.length > 0 && (
                    <ul className="mt-3 space-y-1.5 text-xs text-tk-ink">
                      {analysis.recommendations.map((r, i) => (
                        <li key={i}>• {r}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right: Packages & Order */}
          <div className="tk-surface p-6 sm:p-7">
            <h2 className="text-2xl font-black text-tk-navy">Pesan Jasa Bedah &amp; Buat CV</h2>
            <p className="text-sm text-tk-ink mt-1 mb-5">
              Pilih paket di bawah, lalu isi data diri untuk dijadwalkan call dengan rekruter.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-5">
              {packages.map((pkg) => {
                const active = selectedPkg === pkg.id;
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => setSelectedPkg(pkg.id)}
                    className={`text-left p-4 rounded-2xl border-2 transition-all ${
                      active
                        ? 'border-tk-navy bg-tk-cream-soft shadow-md'
                        : 'border-tk-navy/15 bg-white hover:border-tk-gold'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-extrabold uppercase text-[#B88900]">{pkg.turnaround}</span>
                      <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${active ? 'border-tk-navy bg-tk-navy' : 'border-tk-navy/30'}`}>
                        {active && <span className="w-1.5 h-1.5 rounded-full bg-tk-yellow" />}
                      </span>
                    </div>
                    <div className="font-black text-sm text-tk-navy mt-1.5">{pkg.name}</div>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-lg font-black text-tk-navy">{formatRp(pkg.price)}</span>
                      {pkg.original_price && <s className="text-xs text-tk-ink">{formatRp(pkg.original_price)}</s>}
                    </div>
                  </button>
                );
              })}
            </div>

            {packages.find((p) => p.id === selectedPkg) && (
              <ul className="mb-5 space-y-1.5 text-xs text-tk-navy font-medium bg-tk-cream/60 p-4 rounded-xl">
                {packages
                  .find((p) => p.id === selectedPkg)!
                  .deliverables.map((d, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <CheckCircleIcon className="w-4 h-4 text-[#B88900] shrink-0" />
                      <span>{d}</span>
                    </li>
                  ))}
              </ul>
            )}

            {orderResult ? (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-500 text-emerald-900 text-sm font-semibold">
                {orderResult}
              </div>
            ) : (
              <form onSubmit={handleOrder} className="space-y-3">
                {orderError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-400 text-red-800 text-xs font-semibold">{orderError}</div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-tk-navy mb-1">Nama Lengkap *</label>
                    <input
                      required
                      type="text"
                      value={orderForm.full_name}
                      onChange={(e) => setOrderForm({ ...orderForm, full_name: e.target.value })}
                      className="w-full border border-tk-navy/25 focus:border-tk-navy focus:outline-none rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-tk-navy mb-1">WhatsApp *</label>
                    <input
                      required
                      type="tel"
                      value={orderForm.whatsapp}
                      onChange={(e) => setOrderForm({ ...orderForm, whatsapp: e.target.value })}
                      className="w-full border border-tk-navy/25 focus:border-tk-navy focus:outline-none rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-tk-navy mb-1">Email *</label>
                    <input
                      required
                      type="email"
                      value={orderForm.email}
                      onChange={(e) => setOrderForm({ ...orderForm, email: e.target.value })}
                      className="w-full border border-tk-navy/25 focus:border-tk-navy focus:outline-none rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-tk-navy mb-1">Posisi yang Diincar *</label>
                    <input
                      required
                      type="text"
                      placeholder="mis. Admin, HR Staff, Programmer"
                      value={orderForm.target_role}
                      onChange={(e) => setOrderForm({ ...orderForm, target_role: e.target.value })}
                      className="w-full border border-tk-navy/25 focus:border-tk-navy focus:outline-none rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <button type="submit" className="tk-btn w-full bg-tk-yellow text-tk-navy text-sm">
                  Pesan Sekarang
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
