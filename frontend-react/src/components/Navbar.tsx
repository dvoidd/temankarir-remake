import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CloseIcon, MenuIcon } from './Icons';

interface SubMenuItem {
  to: string;
  label: string;
}

interface NavGroup {
  key: string;
  label: string;
  to?: string;
  children?: SubMenuItem[];
}

const NAV_GROUPS: NavGroup[] = [
  { key: 'beranda', label: 'Beranda', to: '/' },
  {
    key: 'academy',
    label: 'Academy',
    to: '/academy',
    children: [
      { to: '/academy', label: 'Human Capital Series' },
      { to: '/academy', label: 'TKA Online (per seri)' },
      { to: '/nantikan/tka-roadshow', label: 'TKA Roadshow (offline)' },
      { to: '/academy', label: 'TKA Personal Class' },
      { to: '/nantikan/teman-kelas', label: 'Teman Kelas (rekaman)' },
      { to: '/nantikan/jadwal-kelas', label: 'Jadwal Kelas' },
      { to: '/academy', label: 'Semua Kelas & Harga' },
      { to: '/nantikan/teman-ngajar', label: 'Teman Ngajar (jadi pengajar)' },
    ],
  },
  {
    key: 'produk',
    label: 'Produk',
    to: '/buat-cv',
    children: [
      { to: '/nantikan/karir-kit', label: 'Karir KIT' },
      { to: '/buat-cv', label: 'Teman Bikin CV' },
      { to: '/nantikan/teman-ngajak-sukses', label: 'Teman Ngajak Sukses' },
      { to: '/nantikan/semua-program', label: 'Semua Program & Produk' },
    ],
  },
  { key: 'lowongan', label: 'Lowongan', to: '/cari-kerja' },
  { key: 'blog', label: 'Blog', to: '/nantikan/blog' },
  {
    key: 'tentang',
    label: 'Tentang Kami',
    to: '/nantikan/tentang-kami',
    children: [
      { to: '/nantikan/tentang-kami', label: 'Profil & Founder' },
      { to: '/#cerita', label: 'Cerita Sukses' },
      { to: '/#mitra', label: 'Mitra Perusahaan' },
      { to: '/nantikan/galeri', label: 'Galeri' },
      { to: '/nantikan/legal', label: 'Teman Legal' },
      { to: '/nantikan/faq', label: 'FAQ' },
    ],
  },
];

export const Navbar: React.FC = () => {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);

  const isGroupActive = (group: NavGroup) => {
    if (group.to && pathname === group.to) return true;
    if (group.children) {
      return group.children.some((c) => pathname === c.to);
    }
    return false;
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-tk-navy/10 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center shrink-0" onClick={() => setOpen(false)}>
          <img
            src="/logo-temankarir.png"
            alt="TemanKarir"
            className="h-9 sm:h-10 w-auto object-contain"
          />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1">
          {NAV_GROUPS.map((group) => {
            const active = isGroupActive(group);
            if (!group.children) {
              return (
                <Link
                  key={group.key}
                  to={group.to || '/'}
                  className={`px-3.5 py-2 rounded-full text-sm font-bold transition-colors ${
                    active ? 'bg-tk-navy text-tk-yellow' : 'text-tk-navy hover:bg-tk-cream-soft'
                  }`}
                >
                  {group.label}
                </Link>
              );
            }

            const isOpen = openDropdown === group.key;
            return (
              <div
                key={group.key}
                className="relative"
                onMouseEnter={() => setOpenDropdown(group.key)}
                onMouseLeave={() => setOpenDropdown(null)}
              >
                <button
                  type="button"
                  onClick={() => setOpenDropdown(isOpen ? null : group.key)}
                  className={`px-3.5 py-2 rounded-full text-sm font-bold transition-colors inline-flex items-center gap-1 ${
                    active ? 'bg-tk-navy text-tk-yellow' : 'text-tk-navy hover:bg-tk-cream-soft'
                  }`}
                >
                  <span>{group.label}</span>
                  <svg className="w-3.5 h-3.5 opacity-70" viewBox="0 0 20 20" fill="currentColor">
                    <path
                      fillRule="evenodd"
                      d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>

                {isOpen && (
                  <div className="absolute left-0 top-full pt-2 w-64 z-50">
                    <div className="bg-white border border-tk-navy/15 rounded-2xl shadow-xl py-2">
                      {group.children.map((sub) => (
                        <Link
                          key={sub.label}
                          to={sub.to}
                          onClick={() => setOpenDropdown(null)}
                          className="block px-4 py-2 text-sm font-semibold text-tk-navy hover:bg-tk-cream-soft transition-colors"
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <Link to="/academy" className="tk-btn bg-tk-yellow text-tk-navy text-xs px-4 py-2">
            Daftar Kelas
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="lg:hidden w-10 h-10 rounded-xl border border-tk-navy/15 bg-tk-cream/50 hover:bg-tk-yellow text-tk-navy flex items-center justify-center transition-colors"
          aria-label={open ? 'Tutup menu' : 'Buka menu'}
        >
          {open ? <CloseIcon className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Overlay Drawer */}
      {open && (
        <>
          <div
            className="lg:hidden fixed inset-0 top-16 z-30 bg-tk-navy/25 backdrop-blur-[1px]"
            onClick={() => setOpen(false)}
          />
          <div className="lg:hidden absolute top-full left-0 right-0 z-50 max-h-[80vh] overflow-y-auto border-t border-b border-tk-navy/15 bg-tk-cream/95 backdrop-blur px-4 py-3 space-y-2 shadow-xl">
            {NAV_GROUPS.map((group) => {
              if (!group.children) {
                return (
                  <Link
                    key={group.key}
                    to={group.to || '/'}
                    onClick={() => setOpen(false)}
                    className={`block px-4 py-2.5 rounded-xl font-bold text-sm transition-colors ${
                      pathname === group.to
                        ? 'bg-tk-navy text-tk-yellow'
                        : 'bg-white border border-tk-navy/10 text-tk-navy hover:bg-tk-cream-soft'
                    }`}
                  >
                    {group.label}
                  </Link>
                );
              }

              const expanded = mobileExpanded === group.key;
              return (
                <div key={group.key} className="bg-white border border-tk-navy/10 rounded-xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setMobileExpanded(expanded ? null : group.key)}
                    className="w-full px-4 py-2.5 flex items-center justify-between font-bold text-sm text-tk-navy"
                  >
                    <span>{group.label}</span>
                    <span className="text-xs text-[#B88900]">{expanded ? '−' : '+'}</span>
                  </button>
                  {expanded && (
                    <div className="border-t border-tk-navy/10 bg-tk-cream/40 px-2 py-1.5 space-y-1">
                      {group.children.map((sub) => (
                        <Link
                          key={sub.label}
                          to={sub.to}
                          onClick={() => setOpen(false)}
                          className="block px-3 py-2 rounded-lg text-xs font-semibold text-tk-navy hover:bg-tk-cream-soft"
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            <Link
              to="/academy"
              onClick={() => setOpen(false)}
              className="block text-center tk-btn bg-tk-yellow text-tk-navy text-sm w-full mt-2"
            >
              Daftar Kelas
            </Link>
          </div>
        </>
      )}
    </header>
  );
};
