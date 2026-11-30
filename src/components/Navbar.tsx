'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  Printer, 
  Layers, 
  User as UserIcon, 
  ShieldCheck, 
  Sliders, 
  Sparkles,
  ShoppingBag,
  LogOut,
  LogIn,
  ChevronDown
} from 'lucide-react';
import { PRODUCT_DIVISIONS } from '@/lib/products';
import { UserRole } from '@/types';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<{ name: string; email: string; role: UserRole } | null>(null);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  useEffect(() => {
    // Check real session in localStorage
    const savedRole = localStorage.getItem('dh_current_role') as UserRole;
    const savedUser = localStorage.getItem('dh_user_session');

    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch (e) {
        if (savedRole) {
          setCurrentUser({
            name: savedRole === 'admin' ? 'Sarah Jenkins' : 'Alex Mercer',
            email: savedRole === 'admin' ? 'admin@digitalheroes.co.in' : 'customer@digitalheroes.co.in',
            role: savedRole,
          });
        }
      }
    } else if (savedRole) {
      setCurrentUser({
        name: savedRole === 'admin' ? 'Sarah Jenkins' : 'Alex Mercer',
        email: savedRole === 'admin' ? 'admin@digitalheroes.co.in' : 'customer@digitalheroes.co.in',
        role: savedRole,
      });
    }
  }, [pathname]);

  const handleSignOut = () => {
    localStorage.removeItem('dh_current_role');
    localStorage.removeItem('dh_user_session');
    setCurrentUser(null);
    setUserDropdownOpen(false);
    router.push('/');
  };

  return (
    <header className="sticky top-0 z-50 bg-industrial-950/95 backdrop-blur-md border-b border-industrial-800">
      {/* Top Technical Notification Bar */}
      <div className="bg-industrial-900 px-4 py-1.5 text-[11px] border-b border-industrial-850 flex items-center justify-between text-slate-400 font-mono">
        <div className="flex items-center space-x-3">
          <span className="flex items-center space-x-1.5 text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>PRODUCTION ENGINE ACTIVE</span>
          </span>
          <span className="hidden sm:inline text-slate-700">|</span>
          <span className="hidden sm:inline">300 DPI VECTOR PDF • CSV VARIABLE MERGE</span>
        </div>

        <div className="flex items-center space-x-4 text-slate-400">
          <span className="hidden md:inline">UK PRINT HOUSE • VAT REG: 2026-981-44</span>
          {currentUser && (
            <span className="text-slate-300 font-medium">
              Signed in as <span className="text-terracotta-400">{currentUser.name}</span>
            </span>
          )}
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link href="/" className="flex items-center space-x-3 group">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-terracotta-500 to-terracotta-600 flex items-center justify-center shadow-lg shadow-terracotta-500/20 group-hover:scale-105 transition">
            <Printer className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-bold text-base sm:text-lg tracking-tight text-white font-mono">DIGITAL HEROES</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-terracotta-500/10 text-terracotta-400 border border-terracotta-500/20">
                PRO
              </span>
            </div>
            <p className="text-[9px] text-slate-400 tracking-wider uppercase font-mono">Six Print Divisions • Owned Platform</p>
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

          {/* Strict Role Separation (§ 10 PRD): Only show Admin Hub if signed in as Admin! */}
          {currentUser?.role === 'admin' ? (
            <Link 
              href="/admin" 
              className={`px-3 py-2 rounded-md transition flex items-center space-x-1.5 ${
                pathname.startsWith('/admin') ? 'text-amber-400 bg-industrial-900 font-semibold' : 'hover:text-white hover:bg-industrial-900'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span>Production Pipeline</span>
            </Link>
          ) : (
            <Link 
              href="/dashboard" 
              className={`px-3 py-2 rounded-md transition flex items-center space-x-1.5 ${
                pathname === '/dashboard' ? 'text-terracotta-400 bg-industrial-900 font-semibold' : 'hover:text-white hover:bg-industrial-900'
              }`}
            >
              <UserIcon className="w-4 h-4 text-sky-400" />
              <span>Customer Portal</span>
            </Link>
          )}
        </nav>

        {/* Right Authentication & Actions */}
        <div className="flex items-center space-x-3">
          {currentUser ? (
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center space-x-2 bg-industrial-900 hover:bg-industrial-850 border border-industrial-800 text-slate-200 px-3 py-1.5 rounded-xl text-xs font-mono transition"
              >
                <div className={`w-2 h-2 rounded-full ${currentUser.role === 'admin' ? 'bg-amber-400' : 'bg-emerald-400'}`} />
                <span>{currentUser.name}</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-industrial-900 border border-industrial-700 rounded-xl shadow-2xl py-2 z-50 text-xs">
                  <div className="px-3 py-2 border-b border-industrial-800 text-slate-400 font-mono">
                    <div className="font-semibold text-white">{currentUser.name}</div>
                    <div className="text-[10px] text-slate-400 truncate">{currentUser.email}</div>
                    <div className="text-[10px] text-terracotta-400 capitalize mt-0.5">Role: {currentUser.role}</div>
                  </div>

                  {currentUser.role === 'admin' ? (
                    <Link
                      href="/admin"
                      onClick={() => setUserDropdownOpen(false)}
                      className="w-full text-left px-3 py-2 flex items-center space-x-2 text-slate-300 hover:bg-industrial-800 hover:text-white transition"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                      <span>Production Pipeline</span>
                    </Link>
                  ) : (
                    <Link
                      href="/dashboard"
                      onClick={() => setUserDropdownOpen(false)}
                      className="w-full text-left px-3 py-2 flex items-center space-x-2 text-slate-300 hover:bg-industrial-800 hover:text-white transition"
                    >
                      <UserIcon className="w-3.5 h-3.5 text-sky-400" />
                      <span>My Orders & Proofs</span>
                    </Link>
                  )}

                  <button
                    onClick={handleSignOut}
                    className="w-full text-left px-3 py-2 flex items-center space-x-2 text-red-400 hover:bg-industrial-800 transition border-t border-industrial-800 mt-1"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/auth"
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-industrial-900 hover:bg-industrial-850 text-slate-200 border border-industrial-800 text-xs font-medium transition"
            >
              <LogIn className="w-3.5 h-3.5 text-slate-400" />
              <span>Sign In</span>
            </Link>
          )}

          <Link
            href="/configure/race-numbers"
            className="inline-flex items-center space-x-2 bg-terracotta-500 hover:bg-terracotta-600 text-white px-3.5 py-1.5 rounded-xl text-xs font-medium shadow-md shadow-terracotta-500/20 transition active:scale-95"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Configure &</span>
            <span>Design</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
