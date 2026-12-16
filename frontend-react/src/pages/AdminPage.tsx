import React, { useCallback, useEffect, useState } from 'react';
import {
  AcademyProgram,
  AcademyRegistration,
  AdminDashboardStats,
  AdminUser,
  CvOrder,
  CvPackage,
  JobApplication,
  JobItem,
} from '../types';
import {
  BriefcaseIcon,
  CheckCircleIcon,
  CloseIcon,
  EditIcon,
  FileTextIcon,
  GraduationCapIcon,
  LockIcon,
  LogOutIcon,
  PlusIcon,
  TrashIcon,
  UsersIcon,
} from '../components/Icons';

const TOKEN_KEY = 'tk_admin_token';

type MainTab = 'overview' | 'academy' | 'cv' | 'jobs';

const formatRp = (n: number) => 'Rp' + Number(n || 0).toLocaleString('id-ID');

export const AdminPage: React.FC = () => {
  const [token, setToken] = useState<string>(() => localStorage.getItem(TOKEN_KEY) || '');
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [authChecking, setAuthChecking] = useState<boolean>(!!localStorage.getItem(TOKEN_KEY));

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  const [tab, setTab] = useState<MainTab>('overview');
  const [academySub, setAcademySub] = useState<'programs' | 'registrations'>('programs');
  const [cvSub, setCvSub] = useState<'packages' | 'orders'>('packages');
  const [jobsSub, setJobsSub] = useState<'jobs' | 'applications'>('jobs');

  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [programs, setPrograms] = useState<AcademyProgram[]>([]);
  const [registrations, setRegistrations] = useState<AcademyRegistration[]>([]);
  const [cvPackages, setCvPackages] = useState<CvPackage[]>([]);
  const [cvOrders, setCvOrders] = useState<CvOrder[]>([]);
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Modals state
  const [academyModal, setAcademyModal] = useState<{ open: boolean; editing: AcademyProgram | null }>({ open: false, editing: null });
  const [cvModal, setCvModal] = useState<{ open: boolean; editing: CvPackage | null }>({ open: false, editing: null });
  const [jobModal, setJobModal] = useState<{ open: boolean; editing: JobItem | null }>({ open: false, editing: null });

  // Form states
  const [aForm, setAForm] = useState({
    title: '',
    category: 'intensif' as AcademyProgram['category'],
    mode: 'Online via Zoom',
    schedule_label: '',
    price: '49000',
    original_price: '',
    price_note: '',
    summary: '',
    highlightsText: '',
    is_featured: false,
    status: 'open' as AcademyProgram['status'],
  });

  const [cForm, setCForm] = useState({
    name: '',
    price: '49000',
    original_price: '',
    turnaround: '2–3 Hari Kerja',
    deliverablesText: '',
    description: '',
    is_popular: false,
  });

  const [jForm, setJForm] = useState({
    title: '',
    company: '',
    location: 'Makassar, Sulawesi Selatan',
    region: 'Makassar',
    work_type: 'Full-time',
    work_mode: 'On-site',
    salary_range: '',
    deadline: '2026-12-31',
    description: '',
    requirementsText: '',
    is_verified: true,
    source: 'Talenika',
    external_apply_url: '',
    status: 'active' as 'active' | 'expired',
  });

  const notify = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  const apiFetch = useCallback(
    async (url: string, options: RequestInit = {}) => {
      const res = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
          ...(options.headers || {}),
        },
      });
      if (res.status === 401) {
        localStorage.removeItem(TOKEN_KEY);
        setToken('');
        setAdmin(null);
        throw new Error('Sesi admin berakhir. Silakan login kembali.');
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || 'Terjadi kesalahan pada server.');
      }
      return data;
    },
    [token]
  );

  const loadAll = useCallback(async () => {
    if (!token) return;
    try {
      const [dRes, aRes, rRes, cpRes, coRes, jRes, jaRes] = await Promise.all([
        apiFetch('/api/admin/dashboard'),
        apiFetch('/api/admin/academy'),
        apiFetch('/api/admin/academy/registrations'),
        apiFetch('/api/admin/cv/packages'),
        apiFetch('/api/admin/cv/orders'),
        apiFetch('/api/admin/jobs'),
        apiFetch('/api/admin/jobs/applications'),
      ]);
      setStats(dRes.data);
      setPrograms(aRes.data || []);
      setRegistrations(rRes.data || []);
      setCvPackages(cpRes.data || []);
      setCvOrders(coRes.data || []);
      setJobs(jRes.data || []);
      setApplications(jaRes.data || []);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Gagal memuat data.');
    }
  }, [apiFetch, token]);

  useEffect(() => {
    if (!token) {
      setAuthChecking(false);
      return;
    }
    apiFetch('/api/admin/me')
      .then((res) => {
        setAdmin(res.admin);
        setAuthChecking(false);
        loadAll();
      })
      .catch(() => {
        setAuthChecking(false);
      });
  }, [token, apiFetch, loadAll]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Login gagal.');
      }
      localStorage.setItem(TOKEN_KEY, data.token);
      setToken(data.token);
      setAdmin(data.admin);
      setPassword('');
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Login gagal.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await apiFetch('/api/admin/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    localStorage.removeItem(TOKEN_KEY);
    setToken('');
    setAdmin(null);
  };

  // === ACADEMY HANDLERS ===
  const openAcademyModal = (item: AcademyProgram | null) => {
    if (item) {
      setAForm({
        title: item.title,
        category: item.category,
        mode: item.mode,
        schedule_label: item.schedule_label,
        price: String(item.price),
        original_price: item.original_price ? String(item.original_price) : '',
        price_note: item.price_note || '',
        summary: item.summary,
        highlightsText: (item.highlights || []).join('\n'),
        is_featured: item.is_featured,
        status: item.status,
      });
    } else {
      setAForm({
        title: '',
        category: 'intensif',
        mode: 'Online via Zoom',
        schedule_label: '',
        price: '49000',
        original_price: '',
        price_note: 'Per seri',
        summary: '',
        highlightsText: '',
        is_featured: false,
        status: 'open',
      });
    }
    setAcademyModal({ open: true, editing: item });
  };

  const saveAcademy = async (e: React.FormEvent) => {
    e.preventDefault();
    const highlights = aForm.highlightsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (highlights.length === 0) {
      notify('err', 'Isi minimal 1 poin highlight pelatihan.');
      return;
    }
    const payload = {
      title: aForm.title,
      category: aForm.category,
      mode: aForm.mode,
      schedule_label: aForm.schedule_label,
      price: Number(aForm.price) || 0,
      original_price: aForm.original_price ? Number(aForm.original_price) : null,
      price_note: aForm.price_note || null,
      summary: aForm.summary,
      highlights,
      is_featured: aForm.is_featured,
      status: aForm.status,
    };
    try {
      if (academyModal.editing) {
        await apiFetch(`/api/admin/academy/${academyModal.editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        notify('ok', 'Pelatihan berhasil diperbarui.');
      } else {
        await apiFetch('/api/admin/academy', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        notify('ok', 'Pelatihan baru berhasil ditambahkan.');
      }
      setAcademyModal({ open: false, editing: null });
      loadAll();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Gagal menyimpan pelatihan.');
    }
  };

  const deleteAcademy = async (id: number) => {
    if (!window.confirm('Hapus pelatihan ini? Data pendaftar terkait juga akan terhapus.')) return;
    try {
      await apiFetch(`/api/admin/academy/${id}`, { method: 'DELETE' });
      notify('ok', 'Pelatihan dihapus.');
      loadAll();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Gagal menghapus.');
    }
  };

  const updateRegStatus = async (id: number, payment_status: AcademyRegistration['payment_status']) => {
    try {
      await apiFetch(`/api/admin/academy/registrations/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ payment_status }),
      });
      notify('ok', 'Status pembayaran diperbarui.');
      loadAll();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Gagal memperbarui status.');
    }
  };

  // === CV PACKAGES HANDLERS ===
  const openCvModal = (item: CvPackage | null) => {
    if (item) {
      setCForm({
        name: item.name,
        price: String(item.price),
        original_price: item.original_price ? String(item.original_price) : '',
        turnaround: item.turnaround,
        deliverablesText: (item.deliverables || []).join('\n'),
        description: item.description,
        is_popular: item.is_popular,
      });
    } else {
      setCForm({
        name: '',
        price: '49000',
        original_price: '',
        turnaround: '2–3 Hari Kerja',
        deliverablesText: '',
        description: '',
        is_popular: false,
      });
    }
    setCvModal({ open: true, editing: item });
  };

  const saveCvPackage = async (e: React.FormEvent) => {
    e.preventDefault();
    const deliverables = cForm.deliverablesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (deliverables.length === 0) {
      notify('err', 'Isi minimal 1 deliverable paket CV.');
      return;
    }
    const payload = {
      name: cForm.name,
      price: Number(cForm.price) || 0,
      original_price: cForm.original_price ? Number(cForm.original_price) : null,
      turnaround: cForm.turnaround,
      deliverables,
      description: cForm.description,
      is_popular: cForm.is_popular,
    };
    try {
      if (cvModal.editing) {
        await apiFetch(`/api/admin/cv/packages/${cvModal.editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        notify('ok', 'Paket CV berhasil diperbarui.');
      } else {
        await apiFetch('/api/admin/cv/packages', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        notify('ok', 'Paket CV baru berhasil ditambahkan.');
      }
      setCvModal({ open: false, editing: null });
      loadAll();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Gagal menyimpan paket CV.');
    }
  };

  const deleteCvPackage = async (id: number) => {
    if (!window.confirm('Hapus paket CV ini?')) return;
    try {
      await apiFetch(`/api/admin/cv/packages/${id}`, { method: 'DELETE' });
      notify('ok', 'Paket CV dihapus.');
      loadAll();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Gagal menghapus.');
    }
  };

  const updateCvOrderStatus = async (id: number, status: CvOrder['status']) => {
    try {
      await apiFetch(`/api/admin/cv/orders/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      notify('ok', 'Status order CV diperbarui.');
      loadAll();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Gagal memperbarui status.');
    }
  };

  // === JOBS HANDLERS ===
  const openJobModal = (item: JobItem | null) => {
    if (item) {
      setJForm({
        title: item.title,
        company: item.company,
        location: item.location,
        region: item.region,
        work_type: item.work_type,
        work_mode: item.work_mode,
        salary_range: item.salary_range || '',
        deadline: item.deadline.slice(0, 10),
        description: item.description,
        requirementsText: (item.requirements || []).join('\n'),
        is_verified: item.is_verified,
        source: item.source || 'Talenika',
        external_apply_url: item.external_apply_url || '',
        status: item.status || 'active',
      });
    } else {
      setJForm({
        title: '',
        company: '',
        location: 'Makassar, Sulawesi Selatan',
        region: 'Makassar',
        work_type: 'Full-time',
        work_mode: 'On-site',
        salary_range: '',
        deadline: '2027-01-31',
        description: '',
        requirementsText: '',
        is_verified: true,
        source: 'Talenika',
        external_apply_url: 'https://talenika.com/jobs',
        status: 'active',
      });
    }
    setJobModal({ open: true, editing: item });
  };

  const saveJob = async (e: React.FormEvent) => {
    e.preventDefault();
    const requirements = jForm.requirementsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (requirements.length === 0) {
      notify('err', 'Isi minimal 1 kualifikasi lowongan.');
      return;
    }
    const payload = {
      title: jForm.title,
      company: jForm.company,
      location: jForm.location,
      region: jForm.region,
      work_type: jForm.work_type,
      work_mode: jForm.work_mode,
      salary_range: jForm.salary_range || null,
      deadline: jForm.deadline,
      description: jForm.description,
      requirements,
      is_verified: jForm.is_verified,
      source: jForm.source || 'Talenika',
      external_apply_url: jForm.external_apply_url.trim() || null,
      status: jForm.status,
    };
    try {
      if (jobModal.editing) {
        await apiFetch(`/api/admin/jobs/${jobModal.editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        notify('ok', 'Lowongan berhasil diperbarui.');
      } else {
        await apiFetch('/api/admin/jobs', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        notify('ok', 'Lowongan baru berhasil ditambahkan.');
      }
      setJobModal({ open: false, editing: null });
      loadAll();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Gagal menyimpan lowongan.');
    }
  };

  const syncTalenikaJobs = async () => {
    try {
      const res = await apiFetch('/api/admin/jobs/sync-talenika', { method: 'POST' });
      notify('ok', res.message || 'Sinkronisasi Talenika selesai.');
      loadAll();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Gagal sinkronisasi Talenika.');
    }
  };

  const deleteJob = async (id: number) => {
    if (!window.confirm('Hapus lowongan ini?')) return;
    try {
      await apiFetch(`/api/admin/jobs/${id}`, { method: 'DELETE' });
      notify('ok', 'Lowongan dihapus.');
      loadAll();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Gagal menghapus.');
    }
  };

  const updateJobAppStatus = async (id: number, status: JobApplication['status']) => {
    try {
      await apiFetch(`/api/admin/jobs/applications/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      notify('ok', 'Status lamaran diperbarui.');
      loadAll();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Gagal memperbarui status.');
    }
  };

  if (authChecking) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-tk-grid">
        <div className="text-sm font-bold text-tk-navy">Memeriksa sesi admin...</div>
      </div>
    );
  }

  if (!admin) {
    return (
      <div className="min-h-[75vh] bg-tk-grid flex items-center justify-center px-4 py-12">
        <div className="tk-surface bg-white max-w-md w-full p-7 sm:p-8">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-11 h-11 rounded-xl bg-tk-navy text-tk-yellow flex items-center justify-center">
              <LockIcon className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-black text-tk-navy">Panel Admin TemanKarir</h1>
              <p className="text-xs text-tk-ink">Kelola pelatihan, paket CV, lowongan & data masuk</p>
            </div>
          </div>

          {loginError && (
            <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-tk-navy mb-1">Username atau Email</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full px-3.5 py-2.5 rounded-xl border border-tk-navy/20 text-sm focus:outline-none focus:border-tk-navy"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-tk-navy mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-tk-navy/20 text-sm focus:outline-none focus:border-tk-navy"
              />
            </div>
            <button
              type="submit"
              disabled={loginLoading}
              className="tk-btn w-full bg-tk-yellow text-tk-navy py-2.5 text-sm justify-center"
            >
              {loginLoading ? 'Masuk...' : 'Masuk ke Panel Admin'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-tk-grid py-8 px-4 sm:px-6">
      <div className="w-full px-2 sm:px-6 lg:px-10 space-y-6">
        {toast && (
          <div
            className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-lg text-sm font-bold border ${
              toast.type === 'ok'
                ? 'bg-tk-navy text-tk-yellow border-tk-yellow/40'
                : 'bg-red-600 text-white border-red-400'
            }`}
          >
            {toast.text}
          </div>
        )}

        {/* Header */}
        <div className="tk-surface bg-tk-navy text-white p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-tk-yellow/15 text-tk-yellow text-xs font-bold mb-2">
              <CheckCircleIcon className="w-3.5 h-3.5" />
              <span>Admin Workspace · {admin.name}</span>
            </div>
            <h1 className="text-2xl font-black">Panel Manajemen Konten & Data</h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Semua pelatihan, paket CV, dan lowongan yang ditambah atau diubah di sini langsung tampil di website publik.
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors self-start sm:self-center"
          >
            <LogOutIcon className="w-4 h-4" />
            <span>Keluar</span>
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {([
            { key: 'overview', label: 'Ringkasan' },
            { key: 'academy', label: `Academy (${programs.length})` },
            { key: 'cv', label: `Buat CV (${cvPackages.length})` },
            { key: 'jobs', label: `Cari Kerja (${jobs.length})` },
          ] as { key: MainTab; label: string }[]).map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-colors border ${
                tab === t.key
                  ? 'bg-tk-navy text-tk-yellow border-tk-navy'
                  : 'bg-white text-tk-navy border-tk-navy/15 hover:bg-tk-cream-soft'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* OVERVIEW TAB */}
        {tab === 'overview' && stats && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="tk-surface bg-white p-5">
                <div className="flex items-center justify-between text-tk-ink text-xs font-bold mb-2">
                  <span>PROGRAM ACADEMY</span>
                  <GraduationCapIcon className="w-4 h-4 text-tk-navy" />
                </div>
                <div className="text-3xl font-black text-tk-navy">{stats.academy_programs}</div>
                <div className="text-xs text-tk-ink mt-1">{stats.academy_registrations} pendaftar tercatat</div>
              </div>
              <div className="tk-surface bg-white p-5">
                <div className="flex items-center justify-between text-tk-ink text-xs font-bold mb-2">
                  <span>PAKET & ORDER CV</span>
                  <FileTextIcon className="w-4 h-4 text-tk-navy" />
                </div>
                <div className="text-3xl font-black text-tk-navy">{stats.cv_packages}</div>
                <div className="text-xs text-tk-ink mt-1">{stats.cv_orders} order masuk</div>
              </div>
              <div className="tk-surface bg-white p-5">
                <div className="flex items-center justify-between text-tk-ink text-xs font-bold mb-2">
                  <span>LOWONGAN & LAMARAN</span>
                  <BriefcaseIcon className="w-4 h-4 text-tk-navy" />
                </div>
                <div className="text-3xl font-black text-tk-navy">{stats.jobs_active} <span className="text-sm font-bold text-tk-ink">/ {stats.jobs_total} total</span></div>
                <div className="text-xs text-tk-ink mt-1">{stats.job_applications} lamaran masuk</div>
              </div>
            </div>

            <div className="tk-surface bg-tk-cream p-6">
              <h2 className="text-base font-black text-tk-navy mb-3">Aksi Cepat</h2>
              <div className="flex flex-wrap gap-3">
                <button type="button" onClick={() => { setTab('academy'); openAcademyModal(null); }} className="tk-btn bg-tk-yellow text-tk-navy text-xs px-4 py-2.5 inline-flex items-center gap-1.5">
                  <PlusIcon className="w-4 h-4" /> Tambah Pelatihan Academy
                </button>
                <button type="button" onClick={() => { setTab('cv'); openCvModal(null); }} className="tk-btn bg-white border border-tk-navy/20 text-tk-navy text-xs px-4 py-2.5 inline-flex items-center gap-1.5">
                  <PlusIcon className="w-4 h-4" /> Tambah Paket CV
                </button>
                <button type="button" onClick={() => { setTab('jobs'); openJobModal(null); }} className="tk-btn bg-tk-navy text-tk-yellow text-xs px-4 py-2.5 inline-flex items-center gap-1.5">
                  <PlusIcon className="w-4 h-4" /> Tambah Lowongan Kerja
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ACADEMY TAB */}
        {tab === 'academy' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setAcademySub('programs')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold ${academySub === 'programs' ? 'bg-tk-yellow text-tk-navy' : 'bg-white text-tk-ink border border-tk-navy/10'}`}
                >
                  Daftar Pelatihan ({programs.length})
                </button>
                <button
                  type="button"
                  onClick={() => setAcademySub('registrations')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 ${academySub === 'registrations' ? 'bg-tk-yellow text-tk-navy' : 'bg-white text-tk-ink border border-tk-navy/10'}`}
                >
                  <UsersIcon className="w-3.5 h-3.5" /> Pendaftar ({registrations.length})
                </button>
              </div>
              {academySub === 'programs' && (
                <button type="button" onClick={() => openAcademyModal(null)} className="tk-btn bg-tk-navy text-tk-yellow text-xs px-4 py-2 inline-flex items-center gap-1.5">
                  <PlusIcon className="w-4 h-4" /> Tambah Pelatihan
                </button>
              )}
            </div>

            {academySub === 'programs' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {programs.map((p) => (
                  <div key={p.id} className="tk-surface bg-white p-5 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-tk-cream-soft text-tk-navy uppercase">
                          {p.category}
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${p.status === 'open' ? 'bg-emerald-100 text-emerald-800' : p.status === 'soon' ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-700'}`}
                        >
                          {p.status}
                        </span>
                      </div>
                      <h3 className="font-extrabold text-tk-navy text-base">{p.title}</h3>
                      <p className="text-xs text-tk-ink mt-1">{p.mode} · {p.schedule_label}</p>
                      <p className="text-sm font-black text-tk-navy mt-2">
                        {formatRp(p.price)} {p.price_note && <span className="text-xs font-normal text-tk-ink">({p.price_note})</span>}
                      </p>
                    </div>
                    <div className="flex items-center justify-end gap-2 pt-3 border-t border-tk-navy/10">
                      <button type="button" onClick={() => openAcademyModal(p)} className="px-3 py-1.5 rounded-lg border border-tk-navy/20 text-xs font-bold text-tk-navy hover:bg-tk-cream-soft inline-flex items-center gap-1">
                        <EditIcon className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button type="button" onClick={() => deleteAcademy(p.id)} className="px-3 py-1.5 rounded-lg border border-red-200 text-xs font-bold text-red-600 hover:bg-red-50 inline-flex items-center gap-1">
                        <TrashIcon className="w-3.5 h-3.5" /> Hapus
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="tk-surface bg-white overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-tk-cream border-b border-tk-navy/10 text-tk-navy uppercase">
                    <tr>
                      <th className="p-3.5">Kode</th>
                      <th className="p-3.5">Peserta</th>
                      <th className="p-3.5">Program</th>
                      <th className="p-3.5">WhatsApp</th>
                      <th className="p-3.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-tk-navy/10">
                    {registrations.length === 0 ? (
                      <tr><td colSpan={5} className="p-6 text-center text-tk-ink">Belum ada pendaftar Academy.</td></tr>
                    ) : registrations.map((r) => (
                      <tr key={r.id}>
                        <td className="p-3.5 font-bold text-tk-navy">{r.registration_code}</td>
                        <td className="p-3.5">
                          <div className="font-bold text-tk-navy">{r.full_name}</div>
                          <div className="text-tk-ink">{r.email} · {r.city || '-'}</div>
                        </td>
                        <td className="p-3.5 font-semibold">{r.program_title || `#${r.program_id}`}</td>
                        <td className="p-3.5">{r.whatsapp}</td>
                        <td className="p-3.5">
                          <select
                            value={r.payment_status}
                            onChange={(e) => updateRegStatus(r.id, e.target.value as AcademyRegistration['payment_status'])}
                            className="px-2.5 py-1 rounded-lg border border-tk-navy/20 text-xs font-bold bg-white"
                          >
                            <option value="pending">Pending</option>
                            <option value="paid">Paid</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* CV TAB */}
        {tab === 'cv' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setCvSub('packages')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold ${cvSub === 'packages' ? 'bg-tk-yellow text-tk-navy' : 'bg-white text-tk-ink border border-tk-navy/10'}`}
                >
                  Paket CV ({cvPackages.length})
                </button>
                <button
                  type="button"
                  onClick={() => setCvSub('orders')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 ${cvSub === 'orders' ? 'bg-tk-yellow text-tk-navy' : 'bg-white text-tk-ink border border-tk-navy/10'}`}
                >
                  <UsersIcon className="w-3.5 h-3.5" /> Order Masuk ({cvOrders.length})
                </button>
              </div>
              {cvSub === 'packages' && (
                <button type="button" onClick={() => openCvModal(null)} className="tk-btn bg-tk-navy text-tk-yellow text-xs px-4 py-2 inline-flex items-center gap-1.5">
                  <PlusIcon className="w-4 h-4" /> Tambah Paket CV
                </button>
              )}
            </div>

            {cvSub === 'packages' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {cvPackages.map((pkg) => (
                  <div key={pkg.id} className="tk-surface bg-white p-5 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-xs font-bold text-tk-ink">{pkg.turnaround}</span>
                        {pkg.is_popular && <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-tk-yellow text-tk-navy">POPULER</span>}
                      </div>
                      <h3 className="font-extrabold text-tk-navy text-base">{pkg.name}</h3>
                      <p className="text-sm font-black text-tk-navy mt-1">{formatRp(pkg.price)}</p>
                      <p className="text-xs text-tk-ink mt-2">{pkg.description}</p>
                    </div>
                    <div className="flex items-center justify-end gap-2 pt-3 border-t border-tk-navy/10">
                      <button type="button" onClick={() => openCvModal(pkg)} className="px-3 py-1.5 rounded-lg border border-tk-navy/20 text-xs font-bold text-tk-navy hover:bg-tk-cream-soft inline-flex items-center gap-1">
                        <EditIcon className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button type="button" onClick={() => deleteCvPackage(pkg.id)} className="px-3 py-1.5 rounded-lg border border-red-200 text-xs font-bold text-red-600 hover:bg-red-50 inline-flex items-center gap-1">
                        <TrashIcon className="w-3.5 h-3.5" /> Hapus
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="tk-surface bg-white overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-tk-cream border-b border-tk-navy/10 text-tk-navy uppercase">
                    <tr>
                      <th className="p-3.5">Kode</th>
                      <th className="p-3.5">Pemesan</th>
                      <th className="p-3.5">Paket & Target</th>
                      <th className="p-3.5">WhatsApp</th>
                      <th className="p-3.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-tk-navy/10">
                    {cvOrders.length === 0 ? (
                      <tr><td colSpan={5} className="p-6 text-center text-tk-ink">Belum ada order CV masuk.</td></tr>
                    ) : cvOrders.map((o) => (
                      <tr key={o.id}>
                        <td className="p-3.5 font-bold text-tk-navy">{o.order_code}</td>
                        <td className="p-3.5">
                          <div className="font-bold text-tk-navy">{o.full_name}</div>
                          <div className="text-tk-ink">{o.email}</div>
                        </td>
                        <td className="p-3.5">
                          <div className="font-semibold">{o.package_name || `#${o.package_id}`}</div>
                          <div className="text-tk-ink">Target: {o.target_role}</div>
                        </td>
                        <td className="p-3.5">{o.whatsapp}</td>
                        <td className="p-3.5">
                          <select
                            value={o.status}
                            onChange={(e) => updateCvOrderStatus(o.id, e.target.value as CvOrder['status'])}
                            className="px-2.5 py-1 rounded-lg border border-tk-navy/20 text-xs font-bold bg-white"
                          >
                            <option value="pending">Pending</option>
                            <option value="in_review">In Review</option>
                            <option value="completed">Completed</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* JOBS TAB */}
        {tab === 'jobs' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setJobsSub('jobs')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold ${jobsSub === 'jobs' ? 'bg-tk-yellow text-tk-navy' : 'bg-white text-tk-ink border border-tk-navy/10'}`}
                >
                  Daftar Lowongan ({jobs.length})
                </button>
                <button
                  type="button"
                  onClick={() => setJobsSub('applications')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 ${jobsSub === 'applications' ? 'bg-tk-yellow text-tk-navy' : 'bg-white text-tk-ink border border-tk-navy/10'}`}
                >
                  <UsersIcon className="w-3.5 h-3.5" /> Lamaran Masuk ({applications.length})
                </button>
              </div>
              {jobsSub === 'jobs' && (
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={syncTalenikaJobs} className="px-3.5 py-2 rounded-xl border border-tk-navy/20 bg-white text-tk-navy text-xs font-bold hover:bg-tk-cream-soft">
                    Sync Talenika (temankarir.id)
                  </button>
                  <button type="button" onClick={() => openJobModal(null)} className="tk-btn bg-tk-navy text-tk-yellow text-xs px-4 py-2 inline-flex items-center gap-1.5">
                    <PlusIcon className="w-4 h-4" /> Tambah Lowongan
                  </button>
                </div>
              )}
            </div>

            {jobsSub === 'jobs' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {jobs.map((j) => (
                  <div key={j.id} className="tk-surface bg-white p-5 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-xs font-bold text-tk-ink">{j.work_type} · {j.work_mode}</span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${j.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'}`}
                        >
                          {j.status || 'active'}
                        </span>
                      </div>
                      <h3 className="font-extrabold text-tk-navy text-base">{j.title}</h3>
                      <p className="text-xs font-semibold text-tk-ink mt-0.5">{j.company} · {j.location}</p>
                      <p className="text-xs text-tk-ink mt-2">Deadline: {j.deadline.slice(0, 10)}</p>
                    </div>
                    <div className="flex items-center justify-end gap-2 pt-3 border-t border-tk-navy/10">
                      <button type="button" onClick={() => openJobModal(j)} className="px-3 py-1.5 rounded-lg border border-tk-navy/20 text-xs font-bold text-tk-navy hover:bg-tk-cream-soft inline-flex items-center gap-1">
                        <EditIcon className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button type="button" onClick={() => deleteJob(j.id)} className="px-3 py-1.5 rounded-lg border border-red-200 text-xs font-bold text-red-600 hover:bg-red-50 inline-flex items-center gap-1">
                        <TrashIcon className="w-3.5 h-3.5" /> Hapus
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="tk-surface bg-white overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-tk-cream border-b border-tk-navy/10 text-tk-navy uppercase">
                    <tr>
                      <th className="p-3.5">Kode</th>
                      <th className="p-3.5">Pelamar</th>
                      <th className="p-3.5">Posisi</th>
                      <th className="p-3.5">WhatsApp</th>
                      <th className="p-3.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-tk-navy/10">
                    {applications.length === 0 ? (
                      <tr><td colSpan={5} className="p-6 text-center text-tk-ink">Belum ada lamaran masuk.</td></tr>
                    ) : applications.map((a) => (
                      <tr key={a.id}>
                        <td className="p-3.5 font-bold text-tk-navy">{a.application_code}</td>
                        <td className="p-3.5">
                          <div className="font-bold text-tk-navy">{a.full_name}</div>
                          <div className="text-tk-ink">{a.email}</div>
                        </td>
                        <td className="p-3.5">
                          <div className="font-semibold">{a.job_title || `#${a.job_id}`}</div>
                          <div className="text-tk-ink">{a.company}</div>
                        </td>
                        <td className="p-3.5">{a.whatsapp}</td>
                        <td className="p-3.5">
                          <select
                            value={a.status}
                            onChange={(e) => updateJobAppStatus(a.id, e.target.value as JobApplication['status'])}
                            className="px-2.5 py-1 rounded-lg border border-tk-navy/20 text-xs font-bold bg-white"
                          >
                            <option value="submitted">Submitted</option>
                            <option value="shortlisted">Shortlisted</option>
                            <option value="rejected">Rejected</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* MODAL: ACADEMY PROGRAM */}
      {academyModal.open && (
        <div className="fixed inset-0 z-50 bg-tk-navy/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-tk-navy/15">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-black text-tk-navy">
                {academyModal.editing ? 'Edit Pelatihan Academy' : 'Tambah Pelatihan Academy'}
              </h3>
              <button type="button" onClick={() => setAcademyModal({ open: false, editing: null })} className="p-1.5 rounded-lg hover:bg-tk-cream-soft">
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={saveAcademy} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-tk-navy mb-1">Judul Pelatihan</label>
                <input required value={aForm.title} onChange={(e) => setAForm({ ...aForm, title: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-tk-navy/20" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-tk-navy mb-1">Kategori</label>
                  <select value={aForm.category} onChange={(e) => setAForm({ ...aForm, category: e.target.value as AcademyProgram['category'] })} className="w-full px-3 py-2 rounded-lg border border-tk-navy/20 bg-white">
                    <option value="intensif">Intensif</option>
                    <option value="online">Online</option>
                    <option value="roadshow">Roadshow</option>
                    <option value="personal">Personal</option>
                    <option value="rekaman">Rekaman</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-tk-navy mb-1">Status</label>
                  <select value={aForm.status} onChange={(e) => setAForm({ ...aForm, status: e.target.value as AcademyProgram['status'] })} className="w-full px-3 py-2 rounded-lg border border-tk-navy/20 bg-white">
                    <option value="open">Open</option>
                    <option value="soon">Soon</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-tk-navy mb-1">Mode</label>
                  <input required value={aForm.mode} onChange={(e) => setAForm({ ...aForm, mode: e.target.value })} placeholder="Offline Makassar / Zoom" className="w-full px-3 py-2 rounded-lg border border-tk-navy/20" />
                </div>
                <div>
                  <label className="block font-bold text-tk-navy mb-1">Jadwal</label>
                  <input required value={aForm.schedule_label} onChange={(e) => setAForm({ ...aForm, schedule_label: e.target.value })} placeholder="Sabtu, 20 Des · 09.00 WITA" className="w-full px-3 py-2 rounded-lg border border-tk-navy/20" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-tk-navy mb-1">Harga (Rp)</label>
                  <input type="number" required min="0" value={aForm.price} onChange={(e) => setAForm({ ...aForm, price: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-tk-navy/20" />
                </div>
                <div>
                  <label className="block font-bold text-tk-navy mb-1">Harga Coret</label>
                  <input type="number" min="0" value={aForm.original_price} onChange={(e) => setAForm({ ...aForm, original_price: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-tk-navy/20" />
                </div>
                <div>
                  <label className="block font-bold text-tk-navy mb-1">Catatan Harga</label>
                  <input value={aForm.price_note} onChange={(e) => setAForm({ ...aForm, price_note: e.target.value })} placeholder="Per seri" className="w-full px-3 py-2 rounded-lg border border-tk-navy/20" />
                </div>
              </div>
              <div>
                <label className="block font-bold text-tk-navy mb-1">Ringkasan</label>
                <textarea required rows={2} value={aForm.summary} onChange={(e) => setAForm({ ...aForm, summary: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-tk-navy/20" />
              </div>
              <div>
                <label className="block font-bold text-tk-navy mb-1">Highlights (1 poin per baris)</label>
                <textarea required rows={3} value={aForm.highlightsText} onChange={(e) => setAForm({ ...aForm, highlightsText: e.target.value })} placeholder="Sertifikat resmi&#10;Studi kasus langsung" className="w-full px-3 py-2 rounded-lg border border-tk-navy/20" />
              </div>
              <label className="flex items-center gap-2 font-bold text-tk-navy pt-1">
                <input type="checkbox" checked={aForm.is_featured} onChange={(e) => setAForm({ ...aForm, is_featured: e.target.checked })} />
                <span>Tampilkan sebagai Program Unggulan</span>
              </label>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setAcademyModal({ open: false, editing: null })} className="px-4 py-2 rounded-xl border border-tk-navy/20 font-bold">Batal</button>
                <button type="submit" className="tk-btn bg-tk-yellow text-tk-navy px-5 py-2">Simpan Pelatihan</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CV PACKAGE */}
      {cvModal.open && (
        <div className="fixed inset-0 z-50 bg-tk-navy/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-tk-navy/15">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-black text-tk-navy">
                {cvModal.editing ? 'Edit Paket CV' : 'Tambah Paket CV'}
              </h3>
              <button type="button" onClick={() => setCvModal({ open: false, editing: null })} className="p-1.5 rounded-lg hover:bg-tk-cream-soft">
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={saveCvPackage} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-tk-navy mb-1">Nama Paket</label>
                <input required value={cForm.name} onChange={(e) => setCForm({ ...cForm, name: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-tk-navy/20" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-tk-navy mb-1">Harga (Rp)</label>
                  <input type="number" required min="0" value={cForm.price} onChange={(e) => setCForm({ ...cForm, price: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-tk-navy/20" />
                </div>
                <div>
                  <label className="block font-bold text-tk-navy mb-1">Harga Coret</label>
                  <input type="number" min="0" value={cForm.original_price} onChange={(e) => setCForm({ ...cForm, original_price: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-tk-navy/20" />
                </div>
                <div>
                  <label className="block font-bold text-tk-navy mb-1">Estimasi</label>
                  <input required value={cForm.turnaround} onChange={(e) => setCForm({ ...cForm, turnaround: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-tk-navy/20" />
                </div>
              </div>
              <div>
                <label className="block font-bold text-tk-navy mb-1">Deskripsi</label>
                <textarea required rows={2} value={cForm.description} onChange={(e) => setCForm({ ...cForm, description: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-tk-navy/20" />
              </div>
              <div>
                <label className="block font-bold text-tk-navy mb-1">Deliverables (1 poin per baris)</label>
                <textarea required rows={3} value={cForm.deliverablesText} onChange={(e) => setCForm({ ...cForm, deliverablesText: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-tk-navy/20" />
              </div>
              <label className="flex items-center gap-2 font-bold text-tk-navy pt-1">
                <input type="checkbox" checked={cForm.is_popular} onChange={(e) => setCForm({ ...cForm, is_popular: e.target.checked })} />
                <span>Tandai sebagai Paket Populer</span>
              </label>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setCvModal({ open: false, editing: null })} className="px-4 py-2 rounded-xl border border-tk-navy/20 font-bold">Batal</button>
                <button type="submit" className="tk-btn bg-tk-yellow text-tk-navy px-5 py-2">Simpan Paket</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: JOB */}
      {jobModal.open && (
        <div className="fixed inset-0 z-50 bg-tk-navy/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-tk-navy/15">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-black text-tk-navy">
                {jobModal.editing ? 'Edit Lowongan Kerja' : 'Tambah Lowongan Kerja'}
              </h3>
              <button type="button" onClick={() => setJobModal({ open: false, editing: null })} className="p-1.5 rounded-lg hover:bg-tk-cream-soft">
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={saveJob} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-tk-navy mb-1">Posisi / Judul</label>
                  <input required value={jForm.title} onChange={(e) => setJForm({ ...jForm, title: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-tk-navy/20" />
                </div>
                <div>
                  <label className="block font-bold text-tk-navy mb-1">Perusahaan</label>
                  <input required value={jForm.company} onChange={(e) => setJForm({ ...jForm, company: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-tk-navy/20" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-tk-navy mb-1">Lokasi Lengkap</label>
                  <input required value={jForm.location} onChange={(e) => setJForm({ ...jForm, location: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-tk-navy/20" />
                </div>
                <div>
                  <label className="block font-bold text-tk-navy mb-1">Wilayah Filter</label>
                  <input required value={jForm.region} onChange={(e) => setJForm({ ...jForm, region: e.target.value })} placeholder="Makassar / Jawa / Remote" className="w-full px-3 py-2 rounded-lg border border-tk-navy/20" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-tk-navy mb-1">Tipe</label>
                  <select value={jForm.work_type} onChange={(e) => setJForm({ ...jForm, work_type: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-tk-navy/20 bg-white">
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Internship">Internship</option>
                    <option value="Contract">Contract</option>
                    <option value="Freelance">Freelance</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-tk-navy mb-1">Mode</label>
                  <select value={jForm.work_mode} onChange={(e) => setJForm({ ...jForm, work_mode: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-tk-navy/20 bg-white">
                    <option value="On-site">On-site</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Remote">Remote</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-tk-navy mb-1">Status</label>
                  <select value={jForm.status} onChange={(e) => setJForm({ ...jForm, status: e.target.value as 'active' | 'expired' })} className="w-full px-3 py-2 rounded-lg border border-tk-navy/20 bg-white">
                    <option value="active">Active</option>
                    <option value="expired">Expired</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-tk-navy mb-1">Rentang Gaji</label>
                  <input value={jForm.salary_range} onChange={(e) => setJForm({ ...jForm, salary_range: e.target.value })} placeholder="Rp4.000.000 - Rp5.500.000" className="w-full px-3 py-2 rounded-lg border border-tk-navy/20" />
                </div>
                <div>
                  <label className="block font-bold text-tk-navy mb-1">Deadline</label>
                  <input type="date" required value={jForm.deadline} onChange={(e) => setJForm({ ...jForm, deadline: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-tk-navy/20" />
                </div>
              </div>
              <div>
                <label className="block font-bold text-tk-navy mb-1">Deskripsi Pekerjaan</label>
                <textarea required rows={2} value={jForm.description} onChange={(e) => setJForm({ ...jForm, description: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-tk-navy/20" />
              </div>
              <div>
                <label className="block font-bold text-tk-navy mb-1">Kualifikasi (1 poin per baris)</label>
                <textarea required rows={3} value={jForm.requirementsText} onChange={(e) => setJForm({ ...jForm, requirementsText: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-tk-navy/20" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-tk-navy mb-1">Sumber Mitra</label>
                  <input value={jForm.source} onChange={(e) => setJForm({ ...jForm, source: e.target.value })} placeholder="Talenika" className="w-full px-3 py-2 rounded-lg border border-tk-navy/20" />
                </div>
                <div>
                  <label className="block font-bold text-tk-navy mb-1">URL Lamar Talenika</label>
                  <input type="url" value={jForm.external_apply_url} onChange={(e) => setJForm({ ...jForm, external_apply_url: e.target.value })} placeholder="https://talenika.com/jobs?jobId=..." className="w-full px-3 py-2 rounded-lg border border-tk-navy/20" />
                </div>
              </div>
              <label className="flex items-center gap-2 font-bold text-tk-navy pt-1">
                <input type="checkbox" checked={jForm.is_verified} onChange={(e) => setJForm({ ...jForm, is_verified: e.target.checked })} />
                <span>Tandai Terverifikasi Rekruter</span>
              </label>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setJobModal({ open: false, editing: null })} className="px-4 py-2 rounded-xl border border-tk-navy/20 font-bold">Batal</button>
                <button type="submit" className="tk-btn bg-tk-yellow text-tk-navy px-5 py-2">Simpan Lowongan</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
