import React from 'react';
import Link from 'next/link';
import { PRODUCT_DIVISIONS } from '@/lib/products';
import InstantCalculator from '@/components/InstantCalculator';
import WorkGallery from '@/components/WorkGallery';
import { 
  Printer, 
  ArrowRight, 
  Cpu, 
  ShieldCheck, 
  Sparkles, 
  FileCheck, 
  Layers, 
  CheckCircle2, 
  Sliders, 
  Clock, 
  Zap,
  Tag,
  Hash,
  Shield,
  Stamp,
  Trophy,
  Scissors
} from 'lucide-react';

const DIVISION_ICONS: Record<string, React.ReactNode> = {
  'labels-stickers': <Tag className="w-6 h-6 text-terracotta-400" />,
  'race-numbers': <Hash className="w-6 h-6 text-sky-400" />,
  'mtb-boards': <Shield className="w-6 h-6 text-emerald-400" />,
  'stamps': <Stamp className="w-6 h-6 text-amber-400" />,
  'trophies': <Trophy className="w-6 h-6 text-yellow-400" />,
  'laser-cut': <Scissors className="w-6 h-6 text-pink-400" />,
};

export default function HomePage() {
  return (
    <div className="space-y-20 pb-24 tech-grid">
      {/* 1. HERO SECTION */}
      <section className="relative pt-12 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-terracotta-500/10 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="text-center max-w-4xl mx-auto space-y-6">
          <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-industrial-900 border border-industrial-800 text-xs font-mono text-slate-300 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-terracotta-500 animate-pulse"></span>
            <span>Digital Heroes PRD Level 2 • Trainee Edition 2026</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white font-sans leading-tight">
            Six print divisions. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-terracotta-400 via-orange-300 to-terracotta-500">
              One owned production platform.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Subscription-free, transactional web-to-print engine for makers, clubs, and small businesses. 
            From in-browser vector designing to 300 DPI bleed-ready print files and variable-data CSV merging.
          </p>

          {/* Quick CTA cluster */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              href="#calculator"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 text-white font-medium text-sm shadow-xl shadow-terracotta-500/25 transition flex items-center justify-center space-x-2 active:scale-95"
            >
              <Sliders className="w-4 h-4" />
              <span>Launch Instant Calculator</span>
            </Link>

            <Link
              href="#divisions"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-industrial-900 hover:bg-industrial-850 text-slate-200 border border-industrial-800 hover:border-industrial-700 font-medium text-sm transition flex items-center justify-center space-x-2"
            >
              <Layers className="w-4 h-4 text-terracotta-400" />
              <span>Explore 6 Product Hubs</span>
            </Link>
          </div>

          {/* Key Metric Highlights */}
          <div className="pt-10 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto text-left font-mono">
            <div className="p-3 bg-industrial-900/60 rounded-xl border border-industrial-800">
              <div className="text-xl font-bold text-white">6</div>
              <div className="text-[11px] text-slate-400 uppercase tracking-wider">Print Divisions</div>
            </div>
            <div className="p-3 bg-industrial-900/60 rounded-xl border border-industrial-800">
              <div className="text-xl font-bold text-emerald-400">300 DPI</div>
              <div className="text-[11px] text-slate-400 uppercase tracking-wider">Automated Output</div>
            </div>
            <div className="p-3 bg-industrial-900/60 rounded-xl border border-industrial-800">
              <div className="text-xl font-bold text-sky-400">CSV Merge</div>
              <div className="text-[11px] text-slate-400 uppercase tracking-wider">Variable Athlete Data</div>
            </div>
            <div className="p-3 bg-industrial-900/60 rounded-xl border border-industrial-800">
              <div className="text-xl font-bold text-amber-400">Gate v1/v2</div>
              <div className="text-[11px] text-slate-400 uppercase tracking-wider">Proof Lock & Sign-Off</div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. EQUAL-WEIGHT PRODUCT HUB TILES (§ 12 PRD requirement) */}
      <section id="divisions" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 border-b border-industrial-800 pb-4">
          <div>
            <span className="text-xs font-mono text-terracotta-400 uppercase tracking-wider">
              § 04 · PRODUCT CATALOGUE & CONFIGURATION
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              A Catalogue Without Bloat
            </h2>
            <p className="text-xs text-slate-400 mt-1 max-w-xl">
              Parameter-driven products. A single product models many variants — dynamic sizing, materials, and fitting rules instead of near-duplicate SKUs.
            </p>
          </div>
          <span className="text-xs font-mono px-2.5 py-1 rounded bg-industrial-900 border border-industrial-800 text-slate-400">
            6 Equal-Weight Navigation Tiles
          </span>
        </div>

        {/* 6 Equal-Weight Tiles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Object.values(PRODUCT_DIVISIONS).map((division) => (
            <div
              key={division.id}
              className="bg-industrial-900/90 border border-industrial-800 rounded-2xl p-6 hover:border-terracotta-500/50 hover:bg-industrial-850/80 transition-all duration-300 group flex flex-col justify-between shadow-lg"
            >
              <div className="space-y-4">
                {/* Header Icon + Badge */}
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl bg-industrial-950 border border-industrial-800 flex items-center justify-center group-hover:scale-105 transition">
                    {DIVISION_ICONS[division.id] || <Printer className="w-6 h-6 text-terracotta-400" />}
                  </div>
                  <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-industrial-950 text-terracotta-400 border border-industrial-800">
                    {division.badge}
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-white group-hover:text-terracotta-400 transition">
                    {division.name}
                  </h3>
                  <div className="text-xs font-mono text-slate-400 mt-1">{division.tagline}</div>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    {division.description}
                  </p>
                </div>

                {/* Technical Parameters Pill Box */}
                <div className="p-3 bg-industrial-950/80 rounded-xl border border-industrial-800/80 text-[11px] font-mono space-y-1.5 text-slate-400">
                  <div className="flex justify-between">
                    <span>Dynamic Size:</span>
                    <span className="text-slate-200">
                      {division.dimensions.minWidthMm}–{division.dimensions.maxWidthMm}mm
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Bleed / Safe:</span>
                    <span className="text-slate-200">
                      +{division.bleedMm}mm / -{division.safeZoneMm}mm
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Substrates:</span>
                    <span className="text-slate-200">{division.allowedMaterials.length} materials</span>
                  </div>
                  <div className="flex justify-between">
                    <span>CSV Variable Data:</span>
                    <span className={division.supportsVariableDataCsv ? 'text-emerald-400' : 'text-slate-500'}>
                      {division.supportsVariableDataCsv ? 'Supported (Merge)' : 'Single Artwork'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-6">
                <Link
                  href={`/configure/${division.id}`}
                  className="w-full py-2.5 bg-industrial-800 hover:bg-terracotta-500 hover:text-white text-slate-200 rounded-xl text-xs font-medium transition flex items-center justify-center space-x-2 border border-industrial-700/60"
                >
                  <span>Configure & Design</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. LIVE INSTANT PRICE CALCULATOR SURFACE (§ 05 & 12 PRD) */}
      <section id="calculator" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <InstantCalculator />
      </section>

      {/* 4. REAL WORK GALLERY SURFACE (§ 12 PRD) */}
      <section id="gallery" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <WorkGallery />
      </section>

      {/* 5. PRODUCTION ENGINE CAPABILITIES (The differentiator) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-industrial-900 border border-industrial-800 rounded-2xl p-8 sm:p-12 relative overflow-hidden">
          <div className="max-w-3xl space-y-6">
            <span className="text-xs font-mono text-terracotta-400 uppercase tracking-wider">
              § 07 · WHERE IT EARNS ITS KEEP
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              The Print-File & Variable-Data Engine
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              This is the part that separates a real web-to-print platform from a generic store: turning an approved design into a file a printer can actually run.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
              <div className="p-4 bg-industrial-950 rounded-xl border border-industrial-800">
                <FileCheck className="w-5 h-5 text-emerald-400 mb-2" />
                <div className="font-bold text-white text-sm">Automated 300 DPI PDF</div>
                <div className="text-xs text-slate-400 mt-1">
                  Engineered with defined 3mm bleed, vector crops, and job header slugs.
                </div>
              </div>

              <div className="p-4 bg-industrial-950 rounded-xl border border-industrial-800">
                <Cpu className="w-5 h-5 text-sky-400 mb-2" />
                <div className="font-bold text-white text-sm">Server-Side CSV Merge</div>
                <div className="text-xs text-slate-400 mt-1">
                  Merge thousands of participant bibs with shrink-to-fit typography automatically.
                </div>
              </div>

              <div className="p-4 bg-industrial-950 rounded-xl border border-industrial-800">
                <ShieldCheck className="w-5 h-5 text-amber-400 mb-2" />
                <div className="font-bold text-white text-sm">Proof Approval Gate</div>
                <div className="text-xs text-slate-400 mt-1">
                  Production files unlock only when the client signs off v1/v2 digital proof.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
