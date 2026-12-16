import React, { useEffect, useState } from 'react';
import { AcademyProgram } from '../types';
import { ArrowRightIcon, CalendarIcon, CheckCircleIcon, CloseIcon, CopyIcon, MapPinIcon } from '../components/Icons';

const formatRp = (n: number) => 'Rp' + Number(n || 0).toLocaleString('id-ID');

interface CheckoutReceipt {
  registration_code: string;
  program_title: string;
  schedule_label: string;
  package_type: string;
  total_amount: number;
  discount_amount: number;
  full_name: string;
  email: string;
  payment: {
    method: string;
    bank_name: string;
    account_number: string;
    account_holder: string;
    whatsapp_number: string;
    verification_sla: string;
  };
}

export const AcademyPage: React.FC = () => {
  const [programs, setPrograms] = useState<AcademyProgram[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const [selected, setSelected] = useState<AcademyProgram | null>(null);
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    whatsapp: '',
    package_type: 'Individu',
    teammates: '',
    promo_code: '',
  });
  const [paymentMethod, setPaymentMethod] = useState<'bacs'>('bacs');
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<CheckoutReceipt | null>(null);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/academy')
      .then((r) => r.json())
      .then((d) => setPrograms(Array.isArray(d.data) ? d.data : []))
      .catch(() => setPrograms([]));
  }, []);

  const filtered = filter === 'all' ? programs : programs.filter((p) => p.category === filter);

  const computeEstimatedTotal = (prog: AcademyProgram) => {
    let base = prog.price;
    if (form.package_type === 'Paket 3 Orang') {
      base = prog.title.toLowerCase().includes('human capital') ? 375000 : prog.price * 3;
    }
    const discount = form.promo_code.trim().length >= 4 ? Math.round(base * 0.1) : 0;
    return Math.max(0, base - discount);
  };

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
        setErrorMsg(data.message || 'Gagal membuat pesanan.');
      } else {
        setReceipt({
          ...data.data,
          full_name: form.full_name,
          email: form.email,
        });
      }
    } catch {
      setErrorMsg('Koneksi ke server Laravel gagal.');
    } finally {
      setSubmitting(false);
    }
  };

  const copyRek = (rek: string) => {
    navigator.clipboard.writeText(rek.replace(/-/g, '')).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  const buildWaLink = (r: CheckoutReceipt) => {
    const msg = `Halo Teman Karir! Aku sudah transfer untuk pesanan #${r.registration_code} (${r.program_title}) sebesar ${formatRp(r.total_amount)} atas nama ${r.full_name}. Ini bukti transfernya:`;
    return `https://wa.me/${r.payment.whatsapp_number}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div>
      <section className="tk-bg-grid border-b border-tk-navy/10 py-14 px-4 sm:px-6">
        <div className="w-full px-2 sm:px-6 lg:px-10">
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
        <div className="w-full px-2 sm:px-6 lg:px-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 items-stretch">
          {filtered.map((prog) => (
            <div
              key={prog.id}
              className={`tk-surface tk-surface-hover overflow-hidden flex flex-col ${
                prog.is_featured ? 'ring-2 ring-tk-yellow' : ''
              }`}
            >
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
                    setReceipt(null);
                    setErrorMsg(null);
                    setForm({ full_name: '', email: '', whatsapp: '', package_type: 'Individu', teammates: '', promo_code: '' });
                  }}
                  className={`tk-btn w-full text-sm ${
                    prog.is_featured ? 'bg-tk-navy text-tk-yellow' : 'bg-tk-yellow text-tk-navy'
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
                <span className="text-xs font-extrabold uppercase text-[#B88900]">Checkout Ringkas · Tanpa Keranjang</span>
                <h3 className="text-xl font-black text-tk-navy">{selected.title}</h3>
                <p className="text-xs text-tk-ink mt-1">{selected.schedule_label}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Tutup"
                className="w-9 h-9 rounded-xl bg-tk-cream text-tk-navy hover:bg-tk-yellow transition-colors flex items-center justify-center shrink-0"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>

            {receipt ? (
              <div className="space-y-4">
                <div className="bg-tk-cream-soft border-2 border-tk-navy rounded-2xl p-5">
                  <p className="text-xs font-extrabold text-emerald-700 uppercase">
                    Pesanan #{receipt.registration_code} sudah tercatat
                  </p>
                  <h4 className="text-xl font-black text-tk-navy mt-1">Tinggal 2 langkah lagi</h4>

                  <div className="mt-4 space-y-3">
                    <div className="bg-white border border-tk-navy/20 rounded-xl p-4 flex gap-3">
                      <span className="w-7 h-7 rounded-full bg-tk-navy text-tk-yellow font-black text-xs flex items-center justify-center shrink-0">1</span>
                      <div className="text-xs text-tk-navy leading-relaxed">
                        <p className="font-bold">Transfer {formatRp(receipt.total_amount)} ke {receipt.payment.bank_name}</p>
                        <p className="text-lg font-black tracking-wide mt-0.5">{receipt.payment.account_number}</p>
                        <p className="text-tk-ink">a.n. {receipt.payment.account_holder}</p>
                        <button
                          type="button"
                          onClick={() => copyRek(receipt.payment.account_number)}
                          className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-tk-navy text-xs font-bold hover:bg-tk-cream-soft"
                        >
                          <CopyIcon className="w-3.5 h-3.5" />
                          {copied ? 'Nomor rekening tersalin' : 'Salin nomor rekening'}
                        </button>
                      </div>
                    </div>

                    <div className="bg-white border border-tk-navy/20 rounded-xl p-4 flex gap-3">
                      <span className="w-7 h-7 rounded-full bg-tk-navy text-tk-yellow font-black text-xs flex items-center justify-center shrink-0">2</span>
                      <div className="text-xs text-tk-navy leading-relaxed">
                        <p className="font-bold">Kirim bukti transfer via WhatsApp.</p>
                        <p className="text-tk-ink mt-0.5">Pesannya sudah kami siapkan, tinggal lampirkan foto bukti transfer.</p>
                        <a
                          href={buildWaLink(receipt)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2.5 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#25D366] text-tk-navy font-extrabold border border-tk-navy text-xs"
                        >
                          Kirim bukti transfer via WhatsApp
                        </a>
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 text-[11px] text-tk-ink">
                    Kami verifikasi {receipt.payment.verification_sla.toLowerCase()}. Invoice dan info kelas dikirim ke {receipt.email} dan WhatsApp kamu.
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                {errorMsg && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-400 text-red-800 text-xs font-semibold">{errorMsg}</div>
                )}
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
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                  <div>
                    <label className="block text-xs font-bold text-tk-navy mb-1">Nomor WhatsApp *</label>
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
                    <label className="block text-xs font-bold text-tk-navy mb-1">Pilihan Paket</label>
                    <select
                      value={form.package_type}
                      onChange={(e) => setForm({ ...form, package_type: e.target.value })}
                      className="w-full border border-tk-navy/25 focus:border-tk-navy focus:outline-none rounded-xl px-3 py-2 text-sm bg-white"
                    >
                      <option value="Individu">Individu</option>
                      <option value="Paket 3 Orang">Paket 3 Orang</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-tk-navy mb-1">Kode Promo / Referral</label>
                    <input
                      type="text"
                      placeholder="Opsional (diskon 10%)"
                      value={form.promo_code}
                      onChange={(e) => setForm({ ...form, promo_code: e.target.value })}
                      className="w-full border border-tk-navy/25 focus:border-tk-navy focus:outline-none rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                {form.package_type === 'Paket 3 Orang' && (
                  <div>
                    <label className="block text-xs font-bold text-tk-navy mb-1">Nama &amp; nomor WhatsApp 2 temanmu *</label>
                    <input
                      required
                      type="text"
                      placeholder="Contoh: Andi 0812xxxx, Sari 0813xxxx"
                      value={form.teammates}
                      onChange={(e) => setForm({ ...form, teammates: e.target.value })}
                      className="w-full border border-tk-navy/25 focus:border-tk-navy focus:outline-none rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                )}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-tk-navy">Metode Pembayaran *</label>
                  <label
                    className={`block rounded-xl border p-3.5 cursor-pointer transition-colors ${
                      paymentMethod === 'bacs'
                        ? 'border-tk-navy bg-tk-cream/70'
                        : 'border-tk-navy/20 bg-white hover:bg-tk-cream/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <input
                          type="radio"
                          name="payment_method"
                          value="bacs"
                          checked={paymentMethod === 'bacs'}
                          onChange={() => setPaymentMethod('bacs')}
                          className="accent-tk-navy w-4 h-4"
                        />
                        <span className="text-xs font-extrabold text-tk-navy">
                          Transfer Bank Mandiri
                        </span>
                      </div>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-tk-navy text-tk-yellow">
                        Manual
                      </span>
                    </div>
                    {paymentMethod === 'bacs' && (
                      <p className="mt-2 pl-6 text-[11px] text-tk-ink leading-relaxed">
                        Transfer langsung ke rekening Bank Mandiri PT Teman Karir Indonesia. Pesanan diproses setelah kirim bukti transfer via WhatsApp.
                      </p>
                    )}
                  </label>
                </div>
                <div className="p-3.5 rounded-xl bg-tk-cream/70 border border-tk-navy/10 flex justify-between items-center font-black text-sm text-tk-navy">
                  <span>Total Bayar</span>
                  <span>{formatRp(computeEstimatedTotal(selected))}</span>
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="tk-btn w-full bg-tk-yellow text-tk-navy text-sm mt-2"
                >
                  {submitting ? 'Memproses Pesanan...' : 'Buat Pesanan'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
