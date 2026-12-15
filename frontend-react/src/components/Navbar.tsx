import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

export const Navbar: React.FC = () => {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  const navItems = [
    { to: '/', label: 'Beranda' },
    { to: '/academy', label: 'Teman Karir Academy' },
    { to: '/buat-cv', label: 'Teman Buat CV' },
    { to: '/cari-kerja', label: 'Teman Cari Kerja' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b-[3px] border-tk-navy">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-tk-navy text-tk-yellow flex items-center justify-center font-black text-lg border-2 border-tk-navy shadow-[2px_2px_0_#FFC83D]">
            TK
          </div>
          <div>
            <span className="font-black text-lg tracking-tight text-tk-navy">TemanKarir</span>
            <span className="hidden sm:inline-block ml-2 text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-tk-cream-soft border border-tk-navy text-tk-navy">
              v2 Remake
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const active = pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`px-3.5 py-2 rounded-full text-sm font-bold transition-colors ${
                  active
                    ? 'bg-tk-navy text-tk-yellow'
                    : 'text-tk-navy hover:bg-tk-cream-soft'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <a
            href="https://wa.me/628981561995?text=Halo%20Teman%20Karir!%20Saya%20ingin%20konsultasi%20program."
            target="_blank"
            rel="noreferrer"
            className="tk-btn bg-tk-yellow text-tk-navy text-xs px-4 py-2"
          >
            Tanya via WA
          </a>
        </div>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="md:hidden p-2 rounded-lg border-2 border-tk-navy text-tk-navy font-bold text-sm"
          aria-label="Toggle menu"
        >
          {open ? 'Tutup' : 'Menu'}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t-2 border-tk-navy bg-tk-cream px-4 py-3 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className={`block px-4 py-2.5 rounded-xl font-bold text-sm ${
                pathname === item.to
                  ? 'bg-tk-navy text-tk-yellow'
                  : 'bg-white border-2 border-tk-navy text-tk-navy'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
};
