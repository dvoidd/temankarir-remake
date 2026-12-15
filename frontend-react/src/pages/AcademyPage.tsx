import React, { useEffect, useState } from 'react';
import { AcademyProgram } from '../types';
import { ArrowRightIcon, CalendarIcon, CheckCircleIcon, MapPinIcon } from '../components/Icons';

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
      <section className="tk-bg-grid border-b border-tk-navy/10 py-14 px-4 sm:px-6">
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
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all ${
                  filter === tab.id
                    ? 'bg-tk-navy text-tk-yellow shadow-md'
                    : 'bg-white text-tk-navy border border-tk-navy/15 hover:bg-tk-cream-soft'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Ticket / Pass-Style Split Cards */}
      <section className="tk-bg-cream py-14 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 items-stretch">
          {filtered.map((prog) => (
            <div
              key={prog.id}
              className={`tk-surface tk-surface-hover overflow-hidden flex flex-col ${
                prog.is_featured ? 'ring-2 ring-tk-yellow' : ''
              }`}
            >
              {/* Top Accent Bar */}
              <div className={`h-2 w-full ${prog.is_featured ? 'bg-tk-yellow' : 'bg-tk-navy'}`} />

              <div className="p-6 flex flex-col flex-1">
                <div className="flex items-center justify-between gap-2 mb-3.5">
                  <span className="px-3 py-1 rounded-lg bg-tk-navy text-tk-yellow text-[11px] font-bold uppercase tracking-wide">
                    {prog.category}
                  </span>
                  <span className="text-xs font-semibold text-tk-ink flex items-center gap-1 bg-tk-cream px-2.5 py-1 rounded-lg">
                    <MapPinIcon className="w-3.5 h-3.5 text-[#B88900]" /> {prog.mode}
                  </span>
                </div>

                <h3 className="text-xl font-black text-tk-navy leading-snug">{prog.title}</h3>
                <p className="mt-2 text-xs font-bold text-[#B88900] flex items-center gap-1.5">
                  <CalendarIcon className="w-3.5 h-3.5 shrink-0" /> {prog.schedule_label}
                </p>
                <p className="mt-3 text-sm text-tk-ink leading-relaxed">{prog.summary}</p>

                <ul className="mt-5 space-y-2 text-xs sm:text-sm text-tk-navy font-medium">
                  {prog.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircleIcon className="w-4 h-4 text-[#B88900] shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Ticket-Stub Footer */}
              <div className="mt-auto bg-tk-cream/65 border-t border-dashed border-tk-navy/20 px-6 py-5">
                <div className="flex items-baseline justify-between gap-2 mb-3.5">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-tk-ink block">Biaya Kelas</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-black text-tk-navy">{formatRp(prog.price)}</span>
                      {prog.original_price && (
                        <s className="text-xs font-semibold text-tk-ink/70">{formatRp(prog.original_price)}</s>
                      )}
                    </div>
                  </div>
                  {prog.price_note && (
                    <span className="text-[11px] font-semibold text-tk-navy bg-tk-yellow/40 px-2.5 py-1 rounded-full">
                      {prog.price_note}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelected(prog);
                    setSuccessMsg(null);
                    setErrorMsg(null);
                  }}
                  className={`tk-btn w-full text-sm ${
                    prog.is_featured
                      ? 'bg-tk-navy text-tk-yellow'
                      : 'bg-tk-yellow text-tk-navy'
                  }`}
                >
                  <span>Daftar Sekarang</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {selected && (
        <div className="fixed inset-0 z-50 bg-tk-navy/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="tk-surface bg-white max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-start justify-between gap-4 mb-4 pb-4 border-b border-tk-navy/10">
              <div>
                <span className="text-xs font-extrabold uppercase text-[#B88900]">Pendaftaran Kelas</span>
                <h3 className="text-xl font-black text-tk-navy">{selected.title}</h3>
                <p className="text-xs text-tk-ink mt-1">{selected.schedule_label} · {formatRp(selected.price)}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="px-3 py-1.5 rounded-lg bg-tk-cream text-tk-navy text-xs font-bold hover:bg-tk-yellow transition-colors"
              >
                Tutup
              </button>
            </div>

            {successMsg ? (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-500 text-emerald-900 text-sm font-semibold">
                {successMsg}
                <p className="mt-2 text-xs font-normal">Tim TemanKarir akan menghubungi WhatsApp kamu untuk konfirmasi jadwal dan pembayaran.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                {errorMsg && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-400 text-red-800 text-xs font-semibold">{errorMsg}</div>
                )}
                <div>
                  <label className="block text-xs font-bold text-tk-navy mb-1">Nama Lengkap *</label>
                  <input
                    required
                    type="text"
                    value={form.full_name}
                    onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                    className="w-full border border-tk-navy/25 focus:border-tk-navy focus:outline-none rounded-xl px-3 py-2 text-sm"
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
                      className="w-full border border-tk-navy/25 focus:border-tk-navy focus:outline-none rounded-xl px-3 py-2 text-sm"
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
                      className="w-full border border-tk-navy/25 focus:border-tk-navy focus:outline-none rounded-xl px-3 py-2 text-sm"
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
                      className="w-full border border-tk-navy/25 focus:border-tk-navy focus:outline-none rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-tk-navy mb-1">Paket</label>
                    <select
                      value={form.package_type}
                      onChange={(e) => setForm({ ...form, package_type: e.target.value })}
                      className="w-full border border-tk-navy/25 focus:border-tk-navy focus:outline-none rounded-xl px-3 py-2 text-sm bg-white"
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
