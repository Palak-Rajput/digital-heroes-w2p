'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { PRODUCT_DIVISIONS } from '@/lib/products';
import { calculateLivePrice } from '@/lib/pricing';
import { ProductDivisionId, PriceCalculation } from '@/types';
import { Calculator, ArrowRight, CheckCircle2, TrendingDown, Layers, FileText } from 'lucide-react';

export default function InstantCalculator() {
  const [selectedDivision, setSelectedDivision] = useState<ProductDivisionId>('race-numbers');
  const division = PRODUCT_DIVISIONS[selectedDivision];

  const [widthMm, setWidthMm] = useState<number>(division.dimensions.defaultWidthMm);
  const [heightMm, setHeightMm] = useState<number>(division.dimensions.defaultHeightMm);
  const [selectedMaterialId, setSelectedMaterialId] = useState<string>(division.allowedMaterials[0].id);
  const [selectedFinish, setSelectedFinish] = useState<string>(division.allowedMaterials[0].finishOptions?.[0] || '');
  const [quantity, setQuantity] = useState<number>(250);

  const [pricing, setPricing] = useState<PriceCalculation>(() => 
    calculateLivePrice(selectedDivision, widthMm, heightMm, quantity, selectedMaterialId, selectedFinish)
  );

  // When division changes, update defaults
  const handleDivisionChange = (divId: ProductDivisionId) => {
    setSelectedDivision(divId);
    const div = PRODUCT_DIVISIONS[divId];
    setWidthMm(div.dimensions.defaultWidthMm);
    setHeightMm(div.dimensions.defaultHeightMm);
    setSelectedMaterialId(div.allowedMaterials[0].id);
    setSelectedFinish(div.allowedMaterials[0].finishOptions?.[0] || '');
  };

  // Recalculate price live whenever inputs change
  useEffect(() => {
    const calc = calculateLivePrice(selectedDivision, widthMm, heightMm, quantity, selectedMaterialId, selectedFinish);
    setPricing(calc);
  }, [selectedDivision, widthMm, heightMm, quantity, selectedMaterialId, selectedFinish]);

  return (
    <div className="bg-industrial-900 border border-industrial-800 rounded-2xl shadow-2xl p-6 sm:p-8 backdrop-blur-xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-industrial-800 gap-4">
        <div>
          <div className="flex items-center space-x-2 text-terracotta-400 font-mono text-xs uppercase tracking-wider">
            <Calculator className="w-4 h-4" />
            <span>INSTANT SPECIFICATION & PRICING ENGINE</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-white mt-1">
            Real-Time Parameter Calculator
          </h3>
          <p className="text-xs text-slate-400">
            Per-unit economics with dynamic dimensions, material coefficients, and automatic volume discounts.
          </p>
        </div>

        {/* Division Selector Pills */}
        <div className="flex flex-wrap gap-1.5 p-1 bg-industrial-950 rounded-xl border border-industrial-800">
          {(Object.keys(PRODUCT_DIVISIONS) as ProductDivisionId[]).map((id) => (
            <button
              key={id}
              onClick={() => handleDivisionChange(id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                selectedDivision === id
                  ? 'bg-terracotta-500 text-white shadow-md shadow-terracotta-500/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-industrial-850'
              }`}
            >
              {PRODUCT_DIVISIONS[id].name.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Main Calculator Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6">
        {/* Left Inputs (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Dynamic Dimensions Sizing */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-300 font-mono">
                Dimensions (Dynamic Sizing)
              </label>
              <span className="text-xs font-mono text-terracotta-400">
                Area: {((widthMm * heightMm) / 100).toFixed(1)} cm²
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>Width</span>
                  <span className="font-mono text-white">{widthMm} mm</span>
                </div>
                <input
                  type="range"
                  min={division.dimensions.minWidthMm}
                  max={division.dimensions.maxWidthMm}
                  value={widthMm}
                  onChange={(e) => setWidthMm(Number(e.target.value))}
                  className="w-full accent-terracotta-500 bg-industrial-950 h-2 rounded-lg cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>Height</span>
                  <span className="font-mono text-white">{heightMm} mm</span>
                </div>
                <input
                  type="range"
                  min={division.dimensions.minHeightMm}
                  max={division.dimensions.maxHeightMm}
                  value={heightMm}
                  onChange={(e) => setHeightMm(Number(e.target.value))}
                  className="w-full accent-terracotta-500 bg-industrial-950 h-2 rounded-lg cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Substrate / Material Selector */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-300 font-mono">
              Material Substrate
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {division.allowedMaterials.map((mat) => (
                <button
                  key={mat.id}
                  onClick={() => {
                    setSelectedMaterialId(mat.id);
                    if (mat.finishOptions?.length) setSelectedFinish(mat.finishOptions[0]);
                  }}
                  className={`text-left p-3 rounded-xl border transition ${
                    selectedMaterialId === mat.id
                      ? 'border-terracotta-500 bg-terracotta-500/10 text-white'
                      : 'border-industrial-800 bg-industrial-950/60 text-slate-300 hover:border-industrial-700'
                  }`}
                >
                  <div className="font-medium text-xs flex items-center justify-between">
                    <span>{mat.name}</span>
                    {selectedMaterialId === mat.id && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-terracotta-400" />
                    )}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1 line-clamp-1">{mat.description}</div>
                  <div className="text-[10px] font-mono text-slate-400 mt-1">Multiplier: {mat.rateMultiplier}x</div>
                </button>
              ))}
            </div>
          </div>

          {/* Quantity & Volume Discounts */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-300 font-mono">
                Quantity Required
              </label>
              <div className="flex items-center space-x-1.5 text-xs text-emerald-400 font-mono">
                <TrendingDown className="w-3.5 h-3.5" />
                <span>
                  {pricing.discountPercentage > 0
                    ? `${pricing.discountPercentage}% Volume Tier Active`
                    : 'Add more for bulk discounts'}
                </span>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <input
                type="number"
                min="1"
                max="50000"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                className="w-32 bg-industrial-950 border border-industrial-700 rounded-lg px-3 py-2 text-white font-mono text-sm focus:border-terracotta-500 outline-none"
              />
              <div className="flex-1 flex gap-2 overflow-x-auto py-1">
                {[50, 100, 250, 500, 1000].map((q) => (
                  <button
                    key={q}
                    onClick={() => setQuantity(q)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-mono transition flex-shrink-0 ${
                      quantity === q
                        ? 'bg-industrial-700 text-white border border-industrial-600'
                        : 'bg-industrial-950 text-slate-400 hover:text-white border border-industrial-800'
                    }`}
                  >
                    {q} units
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Output Price Card (5 cols) */}
        <div className="lg:col-span-5 bg-industrial-950 border border-industrial-800 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-industrial-850">
              <span className="text-xs font-mono uppercase text-slate-400">Order Estimation</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                VAT INCLUSIVE
              </span>
            </div>

            {/* Per-Unit & Total Price */}
            <div className="py-5 space-y-4">
              <div>
                <span className="text-xs text-slate-400">Unit Price:</span>
                <div className="flex items-baseline space-x-2">
                  <span className="text-3xl font-extrabold text-white font-mono">
                    £{pricing.unitDiscountedPrice.toFixed(2)}
                  </span>
                  {pricing.discountPercentage > 0 && (
                    <span className="text-sm text-slate-400 line-through font-mono">
                      £{pricing.unitBasePrice.toFixed(2)}
                    </span>
                  )}
                  <span className="text-xs text-slate-400">/ unit</span>
                </div>
              </div>

              <div className="space-y-2 text-xs font-mono pt-3 border-t border-industrial-850">
                <div className="flex justify-between text-slate-400">
                  <span>Net Subtotal ({quantity} units):</span>
                  <span className="text-white">£{pricing.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>VAT (20% UK Standard):</span>
                  <span className="text-white">£{pricing.taxVatAmount.toFixed(2)}</span>
                </div>
                {pricing.discountPercentage > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Volume Savings Applied:</span>
                    <span>-{pricing.discountPercentage}%</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-bold text-white pt-2 border-t border-industrial-800">
                  <span>Grand Total:</span>
                  <span className="text-terracotta-400 text-lg">£{pricing.totalWithTax.toFixed(2)}</span>
                </div>
              </div>

              {/* Xero Ready Metadata Pill */}
              <div className="p-3 bg-industrial-900 rounded-xl border border-industrial-800 text-[11px] font-mono text-slate-400 space-y-1">
                <div className="flex items-center space-x-1.5 text-slate-300 font-semibold">
                  <FileText className="w-3.5 h-3.5 text-sky-400" />
                  <span>Xero-Ready Shape:</span>
                </div>
                <div className="truncate">Code: {pricing.xeroLineItem.itemCode}</div>
                <div>Account: {pricing.xeroLineItem.accountCode} • Tax: {pricing.xeroLineItem.taxType}</div>
              </div>
            </div>
          </div>

          {/* Action button */}
          <Link
            href={`/configure/${selectedDivision}?w=${widthMm}&h=${heightMm}&q=${quantity}&m=${selectedMaterialId}`}
            className="w-full mt-4 flex items-center justify-center space-x-2 bg-terracotta-500 hover:bg-terracotta-600 text-white font-medium py-3 rounded-xl shadow-lg shadow-terracotta-500/20 transition active:scale-95 text-sm"
          >
            <span>Proceed with this Spec</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
