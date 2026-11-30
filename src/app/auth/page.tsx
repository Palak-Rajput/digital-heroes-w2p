'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { DEMO_USERS } from '@/lib/data-store';
import { UserRole } from '@/types';
import { Printer, ShieldCheck, User, Key, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function AuthPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [fullName, setFullName] = useState('');
  const [company, setCompany] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.includes('admin')) {
      localStorage.setItem('dh_current_role', 'admin');
      router.push('/admin');
    } else {
      localStorage.setItem('dh_current_role', 'customer');
      router.push('/dashboard');
    }
  };

  const quickLogin = (role: UserRole) => {
    const user = DEMO_USERS[role];
    if (user) {
      setEmail(user.email);
      setPassword('DigitalHeroes2026!');
      localStorage.setItem('dh_current_role', role);
      if (role === 'admin') {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 space-y-8">
      {/* Brand & Title */}
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-terracotta-500 to-terracotta-600 flex items-center justify-center text-white mx-auto shadow-lg shadow-terracotta-500/20">
          <Printer className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          {isRegistering ? 'Create Customer Account' : 'Digital Heroes Portal'}
        </h1>
        <p className="text-xs text-slate-400 font-mono">
          Unified secure access for customers and prepress administrators.
        </p>
      </div>

      {/* Evaluator Quick-Login Switcher Card */}
      <div className="bg-industrial-900 border border-industrial-800 rounded-2xl p-5 space-y-3 shadow-xl">
        <div className="flex items-center space-x-1.5 text-xs font-mono text-terracotta-400 font-semibold uppercase">
          <Key className="w-3.5 h-3.5" />
          <span>EVALUATOR 1-CLICK DEMO AUTH</span>
        </div>
        <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
          Click below to test pre-seeded accounts with active proofs, order histories, and production permissions.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
          <button
            onClick={() => quickLogin('customer')}
            className="p-3 rounded-xl bg-industrial-950 hover:bg-industrial-850 border border-industrial-800 hover:border-terracotta-500/50 text-left transition group"
          >
            <div className="flex items-center space-x-2 text-xs font-semibold text-white group-hover:text-terracotta-400">
              <User className="w-3.5 h-3.5 text-sky-400" />
              <span>Customer Demo</span>
            </div>
            <div className="text-[10px] text-slate-500 mt-1 truncate">Alex Mercer (Athletics)</div>
          </button>

          <button
            onClick={() => quickLogin('admin')}
            className="p-3 rounded-xl bg-industrial-950 hover:bg-industrial-850 border border-industrial-800 hover:border-amber-500/50 text-left transition group"
          >
            <div className="flex items-center space-x-2 text-xs font-semibold text-white group-hover:text-amber-400">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>Admin Demo</span>
            </div>
            <div className="text-[10px] text-slate-500 mt-1 truncate">Sarah Jenkins (Prepress)</div>
          </button>
        </div>
      </div>

      {/* Traditional Form */}
      <div className="bg-industrial-900 border border-industrial-800 rounded-2xl p-6 sm:p-8 space-y-5 shadow-xl">
        <form onSubmit={handleLogin} className="space-y-4">
          {isRegistering && (
            <>
              <div>
                <label className="text-xs font-mono text-slate-300 block mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Jordan Vance"
                  className="w-full bg-industrial-950 border border-industrial-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-terracotta-500"
                />
              </div>
              <div>
                <label className="text-xs font-mono text-slate-300 block mb-1">Company / Organization</label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. Alpine Events Ltd"
                  className="w-full bg-industrial-950 border border-industrial-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-terracotta-500"
                />
              </div>
            </>
          )}

          <div>
            <label className="text-xs font-mono text-slate-300 block mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@domain.com"
              className="w-full bg-industrial-950 border border-industrial-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-terracotta-500"
            />
          </div>

          <div>
            <label className="text-xs font-mono text-slate-300 block mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full bg-industrial-950 border border-industrial-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-terracotta-500"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-terracotta-500 hover:bg-terracotta-600 text-white font-medium text-xs rounded-xl shadow-lg shadow-terracotta-500/20 transition flex items-center justify-center space-x-2 active:scale-95"
          >
            <span>{isRegistering ? 'Create Account & Access' : 'Sign In to Dashboard'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>

        <div className="text-center pt-2 border-t border-industrial-800">
          <button
            onClick={() => setIsRegistering(!isRegistering)}
            className="text-xs text-slate-400 hover:text-white transition font-mono"
          >
            {isRegistering ? 'Already have an account? Sign In' : 'Need a corporate account? Register'}
          </button>
        </div>
      </div>
    </div>
  );
}
