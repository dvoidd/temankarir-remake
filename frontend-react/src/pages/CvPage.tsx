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
      <section className="tk-bg-grid border-b-[3px] border-tk-navy py-14 px-4 sm:px-6">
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

      {/* Before - After */}
      <section className="tk-bg-cream py-12 px-4 sm:px-6 border-b-[3px] border-tk-navy">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="tk-card-navy p-6 bg-white">
            <span className="px-3 py-1 rounded-full bg-red-100 text-red-800 text-xs font-extrabold uppercase">Sebelum</span>
            <h3 className="text-lg font-black text-tk-navy mt-3">Data Berlebihan &amp; Deskripsi Pasif</h3>
            <ul className="mt-3 space-y-2 text-sm text-tk-ink">
              <li>• Memuat TTL, agama, tinggi/berat badan, dan hobi yang tidak relevan.</li>
              <li>• Tujuan karir terlalu umum tanpa menyebut posisi target.</li>
              <li>• Pengalaman hanya menulis tugas harian tanpa angka pencapaian.</li>
            </ul>
          </div>
          <div className="tk-card p-6 bg-tk-yellow">
            <span className="px-3 py-1 rounded-full bg-tk-navy text-tk-yellow text-xs font-extrabold uppercase">Sesudah</span>
            <h3 className="text-lg font-black text-tk-navy mt-3">Terstruktur ATS + Pencapaian Terukur</h3>
            <ul className="mt-3 space-y-2 text-sm text-tk-navy font-medium">
              <li>• Ringkasan profil tajam sesuai posisi target &amp; kata kunci HR.</li>
              <li>• Pengalaman kerja memakai kata kerja aktif + metrik angka (% / jumlah).</li>
              <li>• Dapat 2 file: CV ATS-Friendly (Word/PDF) + CV Design profesional.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Rust ATS Analyzer + Order Form */}
      <section className="py-14 px-4 sm:px-6 bg-white">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Left: Rust ATS Checker */}
          <div className="tk-card-navy p-6 bg-tk-cream">
            <div className="flex items-center gap-2 mb-2">
              <FileTextIcon className="w-5 h-5 text-tk-navy" />
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#B88900]">
                Powered by Rust Engine
              </span>
            </div>
            <h2 className="text-2xl font-black text-tk-navy">Cek Skor CV ATS Gratis</h2>
            <p className="text-sm text-tk-ink mt-1 mb-4">
              Tempel ringkasan atau isi CV kamu untuk melihat kesiapan kata kunci ATS secara instan.
            </p>

            <form onSubmit={handleAnalyze} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-tk-navy mb-1">Posisi Target</label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="w-full border-2 border-tk-navy rounded-xl px-3 py-2 text-sm bg-white"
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
                  className="w-full border-2 border-tk-navy rounded-xl px-3 py-2 text-sm bg-white"
                />
              </div>
              <button type="submit" disabled={analyzing} className="tk-btn bg-tk-navy text-tk-yellow text-sm">
                {analyzing ? 'Menganalisis...' : 'Analisis Skor ATS'}
              </button>
            </form>

            {analysis && (
              <div className="mt-5 p-4 rounded-xl bg-white border-2 border-tk-navy">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-tk-ink uppercase">Skor Kesiapan ATS</div>
                    <div className="text-3xl font-black text-tk-navy">{analysis.score}/100</div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-tk-yellow border-2 border-tk-navy text-xs font-black">
                    {analysis.grade}
                  </span>
                </div>
                {analysis.recommendations.length > 0 && (
                  <ul className="mt-3 space-y-1 text-xs text-tk-ink">
                    {analysis.recommendations.map((r, i) => (
                      <li key={i}>• {r}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* Right: Packages & Order */}
          <div className="tk-card-navy p-6 bg-white">
            <h2 className="text-2xl font-black text-tk-navy">Pesan Jasa Bedah &amp; Buat CV</h2>
            <p className="text-sm text-tk-ink mt-1 mb-4">
              Pilih paket di bawah, lalu isi data diri untuk dijadwalkan call dengan rekruter.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
              {packages.map((pkg) => (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => setSelectedPkg(pkg.id)}
                  className={`text-left p-4 rounded-xl border-2 border-tk-navy transition-all ${
                    selectedPkg === pkg.id ? 'bg-tk-yellow shadow-[4px_4px_0_#0D1530]' : 'bg-tk-cream'
                  }`}
                >
                  <div className="text-xs font-extrabold uppercase text-tk-navy">{pkg.turnaround}</div>
                  <div className="font-black text-sm text-tk-navy mt-1">{pkg.name}</div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-lg font-black text-tk-navy">{formatRp(pkg.price)}</span>
                    {pkg.original_price && <s className="text-xs text-tk-ink">{formatRp(pkg.original_price)}</s>}
                  </div>
                </button>
              ))}
            </div>

            {packages.find((p) => p.id === selectedPkg) && (
              <ul className="mb-5 space-y-1.5 text-xs text-tk-navy font-medium">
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
              <div className="p-4 rounded-xl bg-emerald-50 border-2 border-emerald-600 text-emerald-900 text-sm font-semibold">
                {orderResult}
              </div>
            ) : (
              <form onSubmit={handleOrder} className="space-y-3">
                {orderError && (
                  <div className="p-3 rounded-xl bg-red-50 border-2 border-red-500 text-red-800 text-xs font-semibold">{orderError}</div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-tk-navy mb-1">Nama Lengkap *</label>
                    <input
                      required
                      type="text"
                      value={orderForm.full_name}
                      onChange={(e) => setOrderForm({ ...orderForm, full_name: e.target.value })}
                      className="w-full border-2 border-tk-navy rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-tk-navy mb-1">WhatsApp *</label>
                    <input
                      required
                      type="tel"
                      value={orderForm.whatsapp}
                      onChange={(e) => setOrderForm({ ...orderForm, whatsapp: e.target.value })}
                      className="w-full border-2 border-tk-navy rounded-xl px-3 py-2 text-sm"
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
                      className="w-full border-2 border-tk-navy rounded-xl px-3 py-2 text-sm"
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
                      className="w-full border-2 border-tk-navy rounded-xl px-3 py-2 text-sm"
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
