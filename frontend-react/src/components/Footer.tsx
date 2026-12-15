import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-tk-navy text-white border-t-4 border-tk-yellow">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-9 h-9 rounded-xl bg-tk-yellow text-tk-navy flex items-center justify-center font-black text-lg">
              TK
            </div>
            <span className="font-black text-xl tracking-tight">TemanKarir</span>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed max-w-md">
            Platform persiapan karir, pembelajaran langsung dari praktisi rekruter, optimasi CV ATS, dan info lowongan kerja terverifikasi.
          </p>
          <p className="text-xs text-slate-400 mt-4">
            Jl. Dr. Wahidin Sudirohusodo 1 No. 9, Makassar · Senin–Jumat 09.00–17.00 WITA
          </p>
        </div>

        <div>
          <h4 className="font-extrabold text-tk-yellow text-xs uppercase tracking-wider mb-3">3 Program Utama</h4>
          <ul className="space-y-2 text-sm text-slate-200">
            <li><Link to="/academy" className="hover:text-tk-yellow">Teman Karir Academy</Link></li>
            <li><Link to="/buat-cv" className="hover:text-tk-yellow">Teman Buat CV</Link></li>
            <li><Link to="/cari-kerja" className="hover:text-tk-yellow">Teman Cari Kerja</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-extrabold text-tk-yellow text-xs uppercase tracking-wider mb-3">Kontak &amp; Stack</h4>
          <ul className="space-y-2 text-sm text-slate-200">
            <li>WhatsApp: +62 898-1561-995</li>
            <li>Instagram: @temankaririd</li>
            <li className="text-xs text-slate-400 pt-2">Laravel + React + Rust + MySQL (Docker)</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} TemanKarir Remake — Dibangun dengan Laravel, React, Rust &amp; MySQL.
      </div>
    </footer>
  );
};
