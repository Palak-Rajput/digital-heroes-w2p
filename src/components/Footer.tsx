import React from 'react';
import Link from 'next/link';
import { Printer, Shield, Cpu, FileCheck, Layers, ArrowUpRight } from 'lucide-react';
import { PRODUCT_DIVISIONS } from '@/lib/products';

export default function Footer() {
  return (
    <footer className="bg-industrial-950 border-t border-industrial-850 pt-16 pb-12 text-slate-400 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-industrial-850">
          {/* Brand Col */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-terracotta-500 flex items-center justify-center text-white font-bold">
                <Printer className="w-4 h-4" />
              </div>
              <span className="font-bold text-white font-mono tracking-tight text-base">DIGITAL HEROES</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              Custom web-to-print production platform built for precision engineering across six core print divisions.
            </p>
            <div className="pt-2 text-[11px] font-mono text-slate-500 space-y-1">
              <div>EDITION: 2026 V1.0 (Level 2 PRD)</div>
              <div>STACK: Next.js • React • Tailwind • PDF-Lib</div>
            </div>
          </div>

          {/* Six Divisions */}
          <div className="md:col-span-2">
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider font-mono mb-4 text-terracotta-400">
              Six Print Divisions
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {Object.values(PRODUCT_DIVISIONS).map((div) => (
                <Link
                  key={div.id}
                  href={`/configure/${div.id}`}
                  className="p-2.5 rounded-lg bg-industrial-900/60 border border-industrial-800 hover:border-terracotta-500/50 hover:bg-industrial-850 transition group"
                >
                  <div className="font-medium text-xs text-slate-200 group-hover:text-terracotta-400 flex items-center justify-between">
                    <span>{div.name}</span>
                    <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition" />
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{div.badge}</div>
                </Link>
              ))}
            </div>
          </div>

          {/* Technical Specs */}
          <div>
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider font-mono mb-4 text-slate-300">
              Production Standards
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li className="flex items-center space-x-2 text-slate-400">
                <Cpu className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                <span>Server-side CSV Variable Merge</span>
              </li>
              <li className="flex items-center space-x-2 text-slate-400">
                <Shield className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                <span>Proof Versioning & Approval Gate</span>
              </li>
              <li className="flex items-center space-x-2 text-slate-400">
                <FileCheck className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" />
                <span>300 DPI Bleed & Crop Marks</span>
              </li>
              <li className="flex items-center space-x-2 text-slate-400">
                <Layers className="w-3.5 h-3.5 text-terracotta-400 flex-shrink-0" />
                <span>Xero-Ready Line Accounting</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400">
          <p>© 2026 Digital Heroes Print House Ltd. Built strictly to Level 2 PRD Specifications.</p>
          <div className="flex items-center space-x-6 mt-4 sm:mt-0 font-mono text-[11px]">
            <Link href="/dashboard" className="hover:text-slate-200 transition">Customer Portal</Link>
            <Link href="/admin" className="hover:text-slate-200 transition">Admin Pipeline</Link>
            <Link href="/api/production/file?orderId=ord-2026-0799&type=pdf" className="hover:text-slate-200 transition">Sample Print PDF</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
