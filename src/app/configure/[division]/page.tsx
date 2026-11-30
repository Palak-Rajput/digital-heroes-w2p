'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { PRODUCT_DIVISIONS } from '@/lib/products';
import { calculateLivePrice } from '@/lib/pricing';
import Designer from '@/components/Designer';
import { 
  ProductDivisionId, 
  DesignerCanvas, 
  CsvVariableDataRow, 
  PriceCalculation 
} from '@/types';
import { 
  ArrowLeft, 
  CheckCircle2, 
  Sparkles, 
  CreditCard, 
  Sliders, 
  Layers, 
  FileCheck, 
  Printer, 
  ArrowRight,
  TrendingDown
} from 'lucide-react';
import Link from 'next/link';

function ConfigureContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const divisionId = (params.division as ProductDivisionId) || 'race-numbers';
  const division = PRODUCT_DIVISIONS[divisionId] || PRODUCT_DIVISIONS['race-numbers'];

  // Query param defaults if coming from homepage calculator
  const initialW = Number(searchParams.get('w')) || division.dimensions.defaultWidthMm;
  const initialH = Number(searchParams.get('h')) || division.dimensions.defaultHeightMm;
  const initialQ = Number(searchParams.get('q')) || 250;
  const initialM = searchParams.get('m') || division.allowedMaterials[0].id;

  const [widthMm, setWidthMm] = useState<number>(initialW);
  const [heightMm, setHeightMm] = useState<number>(initialH);
  const [selectedMaterialId, setSelectedMaterialId] = useState<string>(initialM);
  const [selectedFinish, setSelectedFinish] = useState<string>(
    division.allowedMaterials.find(m => m.id === initialM)?.finishOptions?.[0] || ''
  );
  const [quantity, setQuantity] = useState<number>(initialQ);

  const [canvas, setCanvas] = useState<DesignerCanvas>(division.defaultTemplate);
  const [csvRows, setCsvRows] = useState<CsvVariableDataRow[]>([]);
  const [csvFilename, setCsvFilename] = useState<string>('');

  const [pricing, setPricing] = useState<PriceCalculation>(() =>
    calculateLivePrice(divisionId, widthMm, heightMm, quantity, selectedMaterialId, selectedFinish)
  );

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const calc = calculateLivePrice(divisionId, widthMm, heightMm, quantity, selectedMaterialId, selectedFinish);
    setPricing(calc);
  }, [divisionId, widthMm, heightMm, quantity, selectedMaterialId, selectedFinish]);

  const handleOrderSubmit = async () => {
    setIsSubmitting(true);
    try {
      const selectedMaterial = division.allowedMaterials.find(m => m.id === selectedMaterialId) || division.allowedMaterials[0];

      let activeUser = {
        name: 'Alex Mercer',
        email: 'customer@digitalheroes.co.in',
        company: 'Peak Athletic Club',
      };
      const sessionStr = typeof window !== 'undefined' ? localStorage.getItem('dh_user_session') : null;
      if (sessionStr) {
        try {
          const parsed = JSON.parse(sessionStr);
          if (parsed.email) activeUser = parsed;
        } catch (e) {}
      }

      const orderPayload = {
        customerId: `usr-${activeUser.email.replace(/[^a-zA-Z0-9]/g, '_')}`,
        customerName: activeUser.name,
        customerEmail: activeUser.email,
        customerCompany: activeUser.company || 'Direct Client',
        subtotal: pricing.subtotal,
        taxTotal: pricing.taxVatAmount,
        grandTotal: pricing.totalWithTax,
        currency: 'GBP',
        paymentMethod: 'Stripe Card (Simulated)',
        items: [
          {
            divisionId,
            productName: division.name,
            dimensions: {
              widthMm,
              heightMm,
              orientation: widthMm >= heightMm ? 'landscape' : 'portrait',
            },
            materialId: selectedMaterial.id,
            materialName: selectedMaterial.name,
            finishOption: selectedFinish,
            quantity,
            unitPrice: pricing.unitDiscountedPrice,
            lineTotal: pricing.subtotal,
            artworkType: 'designer_canvas',
            canvasData: canvas,
            hasVariableDataCsv: csvRows.length > 0,
            csvFilename: csvFilename || undefined,
            csvDataRows: csvRows.length > 0 ? csvRows : undefined,
          },
        ],
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload),
      });

      if (!res.ok) throw new Error('Order creation failed');
      const createdOrder = await res.json();

      // Redirect directly to the Customer Portal where active proof review is highlighted
      router.push(`/dashboard?newOrder=${createdOrder.orderNumber}`);
    } catch (err) {
      console.error(err);
      alert('Error creating order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header breadcrumb & info */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-industrial-800 gap-4">
        <div>
          <Link
            href="/#divisions"
            className="inline-flex items-center space-x-1.5 text-xs font-mono text-slate-400 hover:text-white transition mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Divisions</span>
          </Link>
          <div className="flex items-center space-x-3">
            <h1 className="text-3xl font-extrabold text-white">{division.name}</h1>
            <span className="text-xs font-mono px-2.5 py-1 rounded bg-terracotta-500/10 text-terracotta-400 border border-terracotta-500/20">
              {division.badge}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">{division.description}</p>
        </div>

        {/* Live Top Price Snapshot */}
        <div className="bg-industrial-900 border border-industrial-800 px-5 py-3 rounded-xl flex items-center space-x-4">
          <div>
            <div className="text-[10px] font-mono uppercase text-slate-400">Total (Inc. VAT)</div>
            <div className="text-2xl font-bold font-mono text-terracotta-400">
              £{pricing.totalWithTax.toFixed(2)}
            </div>
          </div>
          <div className="text-right text-[11px] font-mono text-slate-400 border-l border-industrial-800 pl-4">
            <div>£{pricing.unitDiscountedPrice.toFixed(2)} / unit</div>
            <div className="text-emerald-400">
              {pricing.discountPercentage > 0 ? `-${pricing.discountPercentage}% Bulk Discount` : 'Standard Tier'}
            </div>
          </div>
        </div>
      </div>

      {/* Step 1: Parameter Configuration Section */}
      <div className="bg-industrial-900 border border-industrial-800 rounded-2xl p-6 sm:p-8 space-y-8 shadow-xl">
        <div className="flex items-center space-x-2 text-xs font-mono text-terracotta-400 uppercase tracking-wider">
          <Sliders className="w-4 h-4" />
          <span>STEP 1 · PARAMETER-DRIVEN SPECIFICATION</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Sizing */}
          <div className="space-y-4">
            <label className="text-xs font-mono text-slate-300 font-semibold block uppercase">
              1. Dynamic Dimensions
            </label>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>Width:</span>
                  <span className="font-mono text-white">{widthMm} mm</span>
                </div>
                <input
                  type="range"
                  min={division.dimensions.minWidthMm}
                  max={division.dimensions.maxWidthMm}
                  value={widthMm}
                  onChange={(e) => setWidthMm(Number(e.target.value))}
                  className="w-full accent-terracotta-500 bg-industrial-950 h-2 rounded cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>Height:</span>
                  <span className="font-mono text-white">{heightMm} mm</span>
                </div>
                <input
                  type="range"
                  min={division.dimensions.minHeightMm}
                  max={division.dimensions.maxHeightMm}
                  value={heightMm}
                  onChange={(e) => setHeightMm(Number(e.target.value))}
                  className="w-full accent-terracotta-500 bg-industrial-950 h-2 rounded cursor-pointer"
                />
              </div>

              <div className="p-2.5 bg-industrial-950 rounded-lg text-[11px] font-mono text-slate-400 flex justify-between">
                <span>Calculated Surface:</span>
                <span className="text-slate-200">{((widthMm * heightMm) / 100).toFixed(1)} cm²</span>
              </div>
            </div>
          </div>

          {/* Substrate */}
          <div className="space-y-4">
            <label className="text-xs font-mono text-slate-300 font-semibold block uppercase">
              2. Substrate & Finish
            </label>
            <div className="space-y-2">
              {division.allowedMaterials.map((mat) => (
                <button
                  key={mat.id}
                  onClick={() => {
                    setSelectedMaterialId(mat.id);
                    if (mat.finishOptions?.length) setSelectedFinish(mat.finishOptions[0]);
                  }}
                  className={`w-full text-left p-3 rounded-xl border transition ${
                    selectedMaterialId === mat.id
                      ? 'border-terracotta-500 bg-terracotta-500/10 text-white'
                      : 'border-industrial-800 bg-industrial-950/60 text-slate-300 hover:border-industrial-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span>{mat.name}</span>
                    {selectedMaterialId === mat.id && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-terracotta-400" />
                    )}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1 line-clamp-1">{mat.description}</div>
                </button>
              ))}

              {/* Finish Options if available */}
              {division.allowedMaterials.find(m => m.id === selectedMaterialId)?.finishOptions && (
                <div className="pt-2">
                  <span className="text-[11px] font-mono text-slate-400 block mb-1">Coating / Finishing:</span>
                  <select
                    value={selectedFinish}
                    onChange={(e) => setSelectedFinish(e.target.value)}
                    className="w-full bg-industrial-950 border border-industrial-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
                  >
                    {division.allowedMaterials.find(m => m.id === selectedMaterialId)?.finishOptions?.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* Quantity & Tiers */}
          <div className="space-y-4">
            <label className="text-xs font-mono text-slate-300 font-semibold block uppercase">
              3. Production Quantity
            </label>
            <div className="space-y-3">
              <input
                type="number"
                min="1"
                max="50000"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                className="w-full bg-industrial-950 border border-industrial-700 rounded-xl px-4 py-2.5 text-white font-mono text-base focus:border-terracotta-500 outline-none"
              />

              {/* Volume Discount Progress */}
              <div className="p-3 bg-industrial-950 rounded-xl border border-industrial-800 space-y-2 text-xs font-mono">
                <div className="flex items-center justify-between text-slate-400">
                  <span>Volume Tier:</span>
                  <span className="text-emerald-400 font-bold">
                    {pricing.discountPercentage > 0 ? `-${pricing.discountPercentage}% Discount` : 'Base Rate'}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400">
                  Unit Price: <span className="text-white font-bold">£{pricing.unitDiscountedPrice.toFixed(2)}</span> (ex. VAT)
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Step 2: Visual In-Browser Designer & Variable Data Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-xs font-mono text-terracotta-400 uppercase tracking-wider">
            <Layers className="w-4 h-4" />
            <span>STEP 2 · IN-BROWSER VECTOR ARTWORK & VARIABLE-DATA MERGE</span>
          </div>
          <span className="text-xs font-mono text-slate-400">
            Print Zone: {widthMm} x {heightMm} mm (+{division.bleedMm}mm bleed)
          </span>
        </div>

        <Designer
          division={division}
          widthMm={widthMm}
          heightMm={heightMm}
          onCanvasChange={setCanvas}
          onCsvLoaded={(rows, filename) => {
            setCsvRows(rows);
            setCsvFilename(filename);
            setQuantity(rows.length); // automatically update quantity to match CSV records!
          }}
        />
      </div>

      {/* Step 3: Order Review & Instant Checkout Card */}
      <div className="bg-industrial-900 border border-industrial-800 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl">
        <div className="space-y-2">
          <div className="flex items-center space-x-2 text-xs font-mono text-emerald-400">
            <FileCheck className="w-4 h-4" />
            <span>READY FOR DIGITAL PROOFING & PRODUCTION PIPELINE</span>
          </div>
          <h3 className="text-xl font-bold text-white">
            {quantity} units • {division.name} ({widthMm} x {heightMm} mm)
          </h3>
          <p className="text-xs text-slate-400">
            Digital proof v1 will be automatically generated upon order submission. Production files remain locked until you sign off!
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
          <div className="text-right">
            <div className="text-[10px] font-mono text-slate-400">TOTAL DUE (INC. VAT)</div>
            <div className="text-3xl font-extrabold font-mono text-white">
              £{pricing.totalWithTax.toFixed(2)}
            </div>
          </div>

          <button
            onClick={handleOrderSubmit}
            disabled={isSubmitting}
            className="w-full sm:w-auto px-8 py-4 bg-terracotta-500 hover:bg-terracotta-600 disabled:opacity-50 text-white font-bold rounded-xl shadow-xl shadow-terracotta-500/25 transition active:scale-95 flex items-center justify-center space-x-2 text-sm"
          >
            {isSubmitting ? (
              <span>Generating Proof...</span>
            ) : (
              <>
                <CreditCard className="w-4 h-4" />
                <span>Submit Order & View Proof</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ConfigurePage() {
  return (
    <Suspense fallback={
      <div className="max-w-7xl mx-auto px-4 py-20 text-center font-mono text-xs text-slate-500">
        Loading Product Configuration...
      </div>
    }>
      <ConfigureContent />
    </Suspense>
  );
}
