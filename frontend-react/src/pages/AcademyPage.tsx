import React, { useEffect, useState } from 'react';
import { AcademyProgram } from '../types';
import { CalendarIcon, CheckCircleIcon, MapPinIcon } from '../components/Icons';

const formatRp = (n: number) => 'Rp' + n.toLocaleString('id-ID');

export const AcademyPage: React.FC = () => {
  const [programs, setPrograms] = useState<AcademyProgram[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const [selected, setSelected] = useState<AcademyProgram | null>(null);
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    whatsapp: '',
    city: 'Makassar',
    package_type: 'Individu',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/academy')
      .then((r) => r.json())
      .then((d) => setPrograms(Array.isArray(d.data) ? d.data : []))
      .catch(() => setPrograms([]));
  }, []);

  const filtered = filter === 'all' ? programs : programs.filter((p) => p.category === filter);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/academy/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ program_id: selected.id, ...form }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.message || 'Gagal mengirim pendaftaran.');
      } else {
        setSuccessMsg(`Pendaftaran berhasil! Kode: ${data.data.registration_code}`);
        setForm({ full_name: '', email: '', whatsapp: '', city: 'Makassar', package_type: 'Individu', notes: '' });
      }
    } catch {
      setErrorMsg('Koneksi ke server Laravel gagal.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <section className="tk-bg-grid border-b-[3px] border-tk-navy py-14 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <span className="tk-pill mb-4">Program 01 · Teman Karir Academy</span>
          <h1 className="tk-h1 text-3xl sm:text-5xl text-tk-navy max-w-3xl">
            Belajar Karir Per Seri, <span className="tk-hl mt-1">Langsung Dari Rekruter.</span>
          </h1>
          <p className="mt-4 text-base sm:text-lg text-tk-ink max-w-2xl">
            Pilih topik yang kamu butuhkan: kelas intensif Human Capital, TKA Online via Zoom, Roadshow offline Makassar, kelas privat 1-on-1, hingga rekaman video.
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {[
              { id: 'all', label: 'Semua Format' },
              { id: 'intensif', label: 'Program Intensif' },
              { id: 'online', label: 'Online Zoom' },
              { id: 'roadshow', label: 'Offline Makassar' },
              { id: 'personal', label: 'Privat 1-on-1' },
              { id: 'rekaman', label: 'Kelas Rekaman' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold border-2 border-tk-navy transition-colors ${
                  filter === tab.id ? 'bg-tk-navy text-tk-yellow' : 'bg-white text-tk-navy hover:bg-tk-cream-soft'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="tk-bg-cream py-14 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {filtered.map((prog) => (
            <div
              key={prog.id}
              className={`tk-card-navy p-6 flex flex-col ${prog.is_featured ? 'bg-tk-cream-soft' : 'bg-white'}`}
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="px-3 py-1 rounded-full bg-tk-navy text-tk-yellow text-[11px] font-extrabold uppercase">
                  {prog.category}
                </span>
                <span className="text-xs font-bold text-tk-ink flex items-center gap-1">
                  <MapPinIcon className="w-3.5 h-3.5" /> {prog.mode}
                </span>
              </div>

              <h3 className="text-xl font-black text-tk-navy leading-snug">{prog.title}</h3>
              <p className="mt-2 text-xs font-bold text-[#B88900] flex items-center gap-1.5">
                <CalendarIcon className="w-3.5 h-3.5" /> {prog.schedule_label}
              </p>
              <p className="mt-3 text-sm text-tk-ink leading-relaxed">{prog.summary}</p>

              <ul className="mt-4 space-y-1.5 text-xs sm:text-sm text-tk-navy font-medium mb-5">
                {prog.highlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircleIcon className="w-4 h-4 text-[#B88900] shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-4 border-t-2 border-dashed border-slate-300">
                <div className="flex items-baseline gap-2 mb-3">
                  <span className="text-2xl font-black text-tk-navy">{formatRp(prog.price)}</span>
                  {prog.original_price && (
                    <s className="text-xs font-semibold text-tk-ink">{formatRp(prog.original_price)}</s>
                  )}
                  {prog.price_note && <span className="text-[11px] text-tk-ink">· {prog.price_note}</span>}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelected(prog);
                    setSuccessMsg(null);
                    setErrorMsg(null);
                  }}
                  className="tk-btn w-full bg-tk-yellow text-tk-navy text-sm"
                >
                  Daftar Sekarang
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {selected && (
        <div className="fixed inset-0 z-50 bg-tk-navy/70 flex items-center justify-center p-4">
          <div className="tk-card-navy bg-white max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <span className="text-xs font-extrabold uppercase text-[#B88900]">Pendaftaran Kelas</span>
                <h3 className="text-xl font-black text-tk-navy">{selected.title}</h3>
                <p className="text-xs text-tk-ink mt-1">{selected.schedule_label} · {formatRp(selected.price)}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="px-3 py-1 rounded-lg border-2 border-tk-navy text-xs font-bold"
              >
                Tutup
              </button>
            </div>

            {successMsg ? (
              <div className="p-4 rounded-xl bg-emerald-50 border-2 border-emerald-600 text-emerald-900 text-sm font-semibold">
                {successMsg}
                <p className="mt-2 text-xs font-normal">Tim TemanKarir akan menghubungi WhatsApp kamu untuk konfirmasi jadwal dan pembayaran.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                {errorMsg && (
                  <div className="p-3 rounded-xl bg-red-50 border-2 border-red-500 text-red-800 text-xs font-semibold">{errorMsg}</div>
                )}
                <div>
                  <label className="block text-xs font-bold text-tk-navy mb-1">Nama Lengkap *</label>
                  <input
                    required
                    type="text"
                    value={form.full_name}
                    onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                    className="w-full border-2 border-tk-navy rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-tk-navy mb-1">Email *</label>
                    <input
                      required
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full border-2 border-tk-navy rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-tk-navy mb-1">WhatsApp *</label>
                    <input
                      required
                      type="tel"
                      placeholder="08xx-xxxx-xxxx"
                      value={form.whatsapp}
                      onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                      className="w-full border-2 border-tk-navy rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-tk-navy mb-1">Kota Domisili</label>
                    <input
                      type="text"
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      className="w-full border-2 border-tk-navy rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-tk-navy mb-1">Paket</label>
                    <select
                      value={form.package_type}
                      onChange={(e) => setForm({ ...form, package_type: e.target.value })}
                      className="w-full border-2 border-tk-navy rounded-xl px-3 py-2 text-sm bg-white"
                    >
                      <option value="Individu">Individu</option>
                      <option value="Paket 3 Orang">Paket 3 Orang</option>
                    </select>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="tk-btn w-full bg-tk-yellow text-tk-navy text-sm mt-2"
                >
                  {submitting ? 'Menyimpan...' : 'Kirim Pendaftaran'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
