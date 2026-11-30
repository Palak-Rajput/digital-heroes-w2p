'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Printer, 
  Layers, 
  User as UserIcon, 
  ShieldCheck, 
  Sliders, 
  ChevronDown, 
  Sparkles,
  ShoppingBag,
  ExternalLink
} from 'lucide-react';
import { PRODUCT_DIVISIONS } from '@/lib/products';
import { DEMO_USERS } from '@/lib/data-store';
import { UserRole } from '@/types';

export default function Navbar() {
  const pathname = usePathname();
  const [activeRole, setActiveRole] = useState<UserRole>('customer');
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [divisionMenuOpen, setDivisionMenuOpen] = useState(false);

  useEffect(() => {
    const savedRole = localStorage.getItem('dh_current_role') as UserRole;
    if (savedRole) {
      setActiveRole(savedRole);
    }
  }, []);

  const switchRole = (role: UserRole) => {
    setActiveRole(role);
    localStorage.setItem('dh_current_role', role);
    setRoleMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-industrial-950/90 backdrop-blur-md border-b border-industrial-800">
      {/* Top Technical Spec Bar */}
      <div className="bg-industrial-900 px-4 py-1.5 text-xs border-b border-industrial-850 flex items-center justify-between text-slate-400 font-mono">
        <div className="flex items-center space-x-3">
          <span className="flex items-center space-x-1.5 text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>SYSTEM ONLINE</span>
          </span>
          <span className="hidden sm:inline text-slate-600">|</span>
          <span className="hidden sm:inline">ENGINE: 300 DPI HIGH-RES PDF & CSV MERGE</span>
          <span className="hidden md:inline text-slate-600">|</span>
          <span className="hidden md:inline">EDITION: 2026 V1.0</span>
        </div>

        {/* Evaluation Role Switcher */}
        <div className="relative">
          <button
            onClick={() => setRoleMenuOpen(!roleMenuOpen)}
            className="flex items-center space-x-1.5 bg-industrial-800 hover:bg-industrial-700 text-slate-200 px-2.5 py-1 rounded text-xs transition border border-industrial-700"
          >
            <span>Role:</span>
            <span className={`font-semibold capitalize ${activeRole === 'admin' ? 'text-amber-400' : 'text-terracotta-400'}`}>
              {activeRole}
            </span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          {roleMenuOpen && (
            <div className="absolute right-0 mt-1.5 w-64 bg-industrial-900 border border-industrial-700 rounded-lg shadow-2xl py-2 z-50 text-xs">
              <div className="px-3 py-1.5 border-b border-industrial-800 text-slate-400 font-sans">
                Quick Evaluator Switcher:
              </div>
              <button
                onClick={() => switchRole('customer')}
                className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-industrial-800 transition ${activeRole === 'customer' ? 'bg-industrial-800 text-terracotta-400 font-medium' : 'text-slate-300'}`}
              >
                <div>
                  <div className="font-semibold">Registered Customer</div>
                  <div className="text-[10px] text-slate-400">Alex Mercer (Peak Athletic Club)</div>
                </div>
                {activeRole === 'customer' && <span className="text-[10px] bg-terracotta-500/20 text-terracotta-400 px-1.5 py-0.5 rounded">Active</span>}
              </button>
              <button
                onClick={() => switchRole('admin')}
                className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-industrial-800 transition ${activeRole === 'admin' ? 'bg-industrial-800 text-amber-400 font-medium' : 'text-slate-300'}`}
              >
                <div>
                  <div className="font-semibold">Production Administrator</div>
                  <div className="text-[10px] text-slate-400">Sarah Jenkins (Production Head)</div>
                </div>
                {activeRole === 'admin' && <span className="text-[10px] bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded">Active</span>}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link href="/" className="flex items-center space-x-3 group">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-terracotta-500 to-terracotta-600 flex items-center justify-center shadow-lg shadow-terracotta-500/20 group-hover:scale-105 transition">
            <Printer className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-bold text-lg tracking-tight text-white font-mono">DIGITAL HEROES</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-terracotta-500/10 text-terracotta-400 border border-terracotta-500/20">
                LEVEL 2
              </span>
            </div>
            <p className="text-[10px] text-slate-400 tracking-wider uppercase font-mono">Six Print Divisions • One Platform</p>
          </div>
        </Link>

        {/* Center Links */}
        <nav className="hidden lg:flex items-center space-x-1 text-sm font-medium text-slate-300">
          <Link 
            href="/#divisions" 
            className="px-3 py-2 rounded-md hover:text-white hover:bg-industrial-900 transition flex items-center space-x-1.5"
          >
            <Layers className="w-4 h-4 text-terracotta-400" />
            <span>Divisions</span>
          </Link>

          <Link 
            href="/#calculator" 
            className="px-3 py-2 rounded-md hover:text-white hover:bg-industrial-900 transition flex items-center space-x-1.5"
          >
            <Sliders className="w-4 h-4 text-emerald-400" />
            <span>Instant Pricing</span>
          </Link>

          <Link 
            href="/#gallery" 
            className="px-3 py-2 rounded-md hover:text-white hover:bg-industrial-900 transition flex items-center space-x-1.5"
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Work Gallery</span>
          </Link>

          <Link 
            href="/dashboard" 
            className={`px-3 py-2 rounded-md transition flex items-center space-x-1.5 ${pathname === '/dashboard' ? 'text-terracotta-400 bg-industrial-900' : 'hover:text-white hover:bg-industrial-900'}`}
          >
            <UserIcon className="w-4 h-4 text-sky-400" />
            <span>Customer Portal</span>
          </Link>

          <Link 
            href="/admin" 
            className={`px-3 py-2 rounded-md transition flex items-center space-x-1.5 ${pathname.startsWith('/admin') ? 'text-amber-400 bg-industrial-900' : 'hover:text-white hover:bg-industrial-900'}`}
          >
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            <span>Production Hub</span>
          </Link>
        </nav>

        {/* Call to Action */}
        <div className="flex items-center space-x-3">
          <Link
            href="/configure/race-numbers"
            className="inline-flex items-center space-x-2 bg-terracotta-500 hover:bg-terracotta-600 text-white px-4 py-2 rounded-lg text-sm font-medium shadow-md shadow-terracotta-500/20 transition active:scale-95"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Configure &</span>
            <span>Design</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
