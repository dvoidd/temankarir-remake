import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CloseIcon, MenuIcon } from './Icons';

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
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-tk-navy/10 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center group" onClick={() => setOpen(false)}>
          <img
            src="/logo-temankarir.png"
            alt="TemanKarir"
            className="h-9 sm:h-10 w-auto object-contain"
          />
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
          className="md:hidden w-10 h-10 rounded-xl border border-tk-navy/15 bg-tk-cream/50 hover:bg-tk-yellow text-tk-navy flex items-center justify-center transition-colors"
          aria-label={open ? 'Tutup menu' : 'Buka menu'}
        >
          {open ? <CloseIcon className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <>
          <div
            className="md:hidden fixed inset-0 top-16 z-30 bg-tk-navy/25 backdrop-blur-[1px]"
            onClick={() => setOpen(false)}
          />
          <div className="md:hidden absolute top-full left-0 right-0 z-50 border-t border-b border-tk-navy/15 bg-tk-cream/95 backdrop-blur px-4 py-3 space-y-2 shadow-xl">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={`block px-4 py-2.5 rounded-xl font-bold text-sm transition-colors ${
                  pathname === item.to
                    ? 'bg-tk-navy text-tk-yellow'
                    : 'bg-white border border-tk-navy/10 text-tk-navy hover:bg-tk-cream-soft'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </>
      )}
    </header>
  );
};
