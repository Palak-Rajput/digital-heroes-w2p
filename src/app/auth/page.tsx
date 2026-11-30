'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { DEMO_USERS } from '@/lib/data-store';
import { Printer, Lock, Mail, Building, ArrowRight, ShieldCheck, User, AlertCircle, Eye, EyeOff } from 'lucide-react';

// Hardened test credentials for evaluation
const VALID_CREDENTIALS: Record<string, { password: string; name: string; company: string; role: 'customer' | 'admin' }> = {
  'customer@digitalheroes.co.in': {
    password: 'Customer123!',
    name: 'Alex Mercer',
    company: 'Peak Athletic Club',
    role: 'customer',
  },
  'admin@digitalheroes.co.in': {
    password: 'Admin123!',
    name: 'Sarah Jenkins',
    company: 'Digital Heroes Prepress HQ',
    role: 'admin',
  },
};

export default function AuthPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [fullName, setFullName] = useState('');
  const [company, setCompany] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setLoading(true);

    setTimeout(() => {
      const cleanEmail = email.trim().toLowerCase();

      // Case A: User is Registering a New Account
      if (isRegistering) {
        if (!fullName.trim()) {
          setErrorMessage('Please provide your full name.');
          setLoading(false);
          return;
        }
        if (password.length < 6) {
          setErrorMessage('Password must be at least 6 characters.');
          setLoading(false);
          return;
        }

        // Save newly registered user to local registry
        const newUser = {
          name: fullName.trim(),
          email: cleanEmail,
          company: company.trim() || 'Direct Client',
          role: cleanEmail.includes('admin') ? ('admin' as const) : ('customer' as const),
          password: password,
        };

        const existingUsers = JSON.parse(localStorage.getItem('dh_custom_users') || '{}');
        existingUsers[cleanEmail] = newUser;
        localStorage.setItem('dh_custom_users', JSON.stringify(existingUsers));

        // Sign in immediately
        localStorage.setItem('dh_current_role', newUser.role);
        localStorage.setItem('dh_user_session', JSON.stringify({
          name: newUser.name,
          email: newUser.email,
          company: newUser.company,
          role: newUser.role,
        }));

        if (newUser.role === 'admin') {
          router.push('/admin');
        } else {
          router.push('/dashboard');
        }
        return;
      }

      // Case B: User is Logging In — Perform Strict Password Validation!
      const staticCred = VALID_CREDENTIALS[cleanEmail];
      const customUsers = JSON.parse(localStorage.getItem('dh_custom_users') || '{}');
      const customCred = customUsers[cleanEmail];

      const matchedAccount = staticCred || customCred;

      if (!matchedAccount) {
        setErrorMessage('Account not found. Please verify your email or create a new account.');
        setLoading(false);
        return;
      }

      // Strictly verify password!
      if (password !== matchedAccount.password) {
        setErrorMessage('Incorrect password. Please verify your credentials and try again.');
        setLoading(false);
        return;
      }

      // Password matches! Store session and navigate
      localStorage.setItem('dh_current_role', matchedAccount.role);
      localStorage.setItem('dh_user_session', JSON.stringify({
        name: matchedAccount.name,
        email: cleanEmail,
        company: matchedAccount.company,
        role: matchedAccount.role,
      }));

      if (matchedAccount.role === 'admin') {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
    }, 400);
  };

  const prefill = (role: 'customer' | 'admin') => {
    setErrorMessage(null);
    if (role === 'customer') {
      setEmail('customer@digitalheroes.co.in');
      setPassword('Customer123!');
    } else {
      setEmail('admin@digitalheroes.co.in');
      setPassword('Admin123!');
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 space-y-6">
      {/* Brand & Title */}
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-terracotta-500 to-terracotta-600 flex items-center justify-center text-white mx-auto shadow-lg shadow-terracotta-500/20">
          <Printer className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          {isRegistering ? 'Register Corporate Account' : 'Digital Heroes Sign In'}
        </h1>
        <p className="text-xs text-slate-400 font-mono">
          Unified secure portal for customers & production staff.
        </p>
      </div>

      {/* Main Authentication Card */}
      <div className="bg-industrial-900 border border-industrial-800 rounded-2xl p-6 sm:p-8 space-y-5 shadow-2xl">
        {/* Error Alert Box */}
        {errorMessage && (
          <div className="p-3 bg-red-950/80 border border-red-500/50 rounded-xl text-red-300 text-xs font-mono flex items-center space-x-2 animate-shake">
            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-4">
          {isRegistering && (
            <>
              <div>
                <label className="text-xs font-mono text-slate-300 block mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Jordan Vance"
                    className="w-full bg-industrial-950 border border-industrial-700 rounded-xl pl-9 pr-3 py-2 text-xs text-white outline-none focus:border-terracotta-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-mono text-slate-300 block mb-1">Company / Organization</label>
                <div className="relative">
                  <Building className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g. Apex Cycling Club"
                    className="w-full bg-industrial-950 border border-industrial-700 rounded-xl pl-9 pr-3 py-2 text-xs text-white outline-none focus:border-terracotta-500"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="text-xs font-mono text-slate-300 block mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@domain.com"
                className="w-full bg-industrial-950 border border-industrial-700 rounded-xl pl-9 pr-3 py-2 text-xs text-white outline-none focus:border-terracotta-500"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-mono text-slate-300">Password</label>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-industrial-950 border border-industrial-700 rounded-xl pl-9 pr-10 py-2 text-xs text-white outline-none focus:border-terracotta-500 font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-white transition"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-terracotta-500 hover:bg-terracotta-600 disabled:opacity-50 text-white font-medium text-xs rounded-xl shadow-lg shadow-terracotta-500/20 transition flex items-center justify-center space-x-2 active:scale-95"
          >
            <span>{loading ? 'Verifying...' : (isRegistering ? 'Create Account & Access' : 'Sign In')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>

        {/* Toggle between Register and Login */}
        <div className="text-center pt-2 border-t border-industrial-800">
          <button
            onClick={() => {
              setIsRegistering(!isRegistering);
              setErrorMessage(null);
            }}
            className="text-xs text-slate-400 hover:text-white transition font-mono"
          >
            {isRegistering ? 'Already have an account? Sign In' : "Don't have an account? Create one"}
          </button>
        </div>

        {/* Test Credentials Helper */}
        <div className="pt-3 border-t border-industrial-850/60 text-[11px] font-mono text-slate-500 text-center space-y-1">
          <div>Valid Test Credentials:</div>
          <div className="flex justify-center space-x-3 text-slate-400">
            <button
              type="button"
              onClick={() => prefill('customer')}
              className="hover:text-terracotta-400 underline underline-offset-2"
            >
              Fill Customer (Alex)
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => prefill('admin')}
              className="hover:text-amber-400 underline underline-offset-2"
            >
              Fill Admin (Sarah)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
