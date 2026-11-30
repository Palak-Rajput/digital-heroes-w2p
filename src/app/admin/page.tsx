'use client';

import React, { useState, useEffect } from 'react';
import { 
  Order, 
  OrderStage, 
  ProductDivisionId, 
  AnalyticsSummary 
} from '@/types';
import { PRODUCT_DIVISIONS } from '@/lib/products';
import { 
  ShieldCheck, 
  Search, 
  Filter, 
  Lock, 
  Unlock, 
  Download, 
  FileCheck, 
  FileSpreadsheet, 
  BarChart3, 
  Archive, 
  ArrowRight, 
  Layers, 
  TrendingUp, 
  Clock, 
  AlertCircle,
  Eye,
  CheckCircle2,
  RefreshCw,
  FolderArchive
} from 'lucide-react';

const PIPELINE_STAGES: OrderStage[] = ['QUOTE', 'ORDER', 'ARTWORK', 'PROOF', 'PRODUCTION', 'COMPLETED'];

export default function AdminProductionDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedStageFilter, setSelectedStageFilter] = useState<string>('all');
  const [selectedDivisionFilter, setSelectedDivisionFilter] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Pipeline advancement modal state
  const [advanceModalOpen, setAdvanceModalOpen] = useState<boolean>(false);
  const [newStage, setNewStage] = useState<OrderStage>('PRODUCTION');
  const [stageNotes, setStageNotes] = useState<string>('');
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [ordersRes, analyticsRes] = await Promise.all([
        fetch('/api/orders'),
        fetch('/api/analytics'),
      ]);

      if (ordersRes.ok) {
        const orderData = await ordersRes.json();
        setOrders(orderData);
        if (orderData.length > 0 && !selectedOrder) {
          setSelectedOrder(orderData[0]);
        }
      }

      if (analyticsRes.ok) {
        const analyticsData = await analyticsRes.json();
        setAnalytics(analyticsData);
      }
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter orders
  const filteredOrders = orders.filter((order) => {
    const matchesSearch = 
      order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customerEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (order.customerCompany && order.customerCompany.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStage = selectedStageFilter === 'all' || order.stage === selectedStageFilter;
    const matchesDivision = selectedDivisionFilter === 'all' || order.items.some(i => i.divisionId === selectedDivisionFilter);

    return matchesSearch && matchesStage && matchesDivision;
  });

  // Advance Pipeline
  const handleAdvanceStage = async () => {
    if (!selectedOrder) return;
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/orders/${selectedOrder.id}/stage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stage: newStage,
          notes: stageNotes,
        }),
      });

      if (!res.ok) throw new Error('Failed to update stage');
      const updated = await res.json();

      setAdvanceModalOpen(false);
      setStageNotes('');
      setStatusMessage(`Job #${updated.orderNumber} successfully advanced to ${newStage}`);
      setTimeout(() => setStatusMessage(null), 4000);

      await fetchData();
      setSelectedOrder(updated);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Alert Banner */}
      {statusMessage && (
        <div className="bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 p-4 rounded-xl flex items-center justify-between shadow-lg">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <span className="text-xs font-mono">{statusMessage}</span>
          </div>
          <button onClick={() => setStatusMessage(null)} className="text-emerald-400 hover:text-white font-mono text-xs">
            ✕
          </button>
        </div>
      )}

      {/* Admin Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-industrial-800 gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-mono text-amber-400 uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" />
            <span>§ 11 · INTERNAL PRODUCTION PIPELINE & PREPRESS CONSOLE</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white mt-1">Production Hub</h1>
          <p className="text-xs text-slate-400">
            One internal console to run every print job from quote to production file unlock.
          </p>
        </div>

        <button
          onClick={fetchData}
          className="px-3.5 py-2 rounded-xl bg-industrial-900 hover:bg-industrial-850 text-slate-300 border border-industrial-800 text-xs font-mono flex items-center space-x-2 transition"
        >
          <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
          <span>Refresh Pipeline</span>
        </button>
      </div>

      {/* 1. Reports & Analytics Summary Cards (§ 11 Capability 05) */}
      {analytics && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-industrial-900 border border-industrial-800 rounded-2xl p-5 space-y-1">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Gross Pipeline Revenue</span>
            <div className="text-2xl font-bold font-mono text-white">£{analytics.totalRevenue.toFixed(2)}</div>
            <div className="text-[11px] text-emerald-400 font-mono">100% VAT Accounted</div>
          </div>

          <div className="bg-industrial-900 border border-industrial-800 rounded-2xl p-5 space-y-1">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Active Pipeline Jobs</span>
            <div className="text-2xl font-bold font-mono text-amber-400">{analytics.activePipelineJobsCount} jobs</div>
            <div className="text-[11px] text-slate-400 font-mono">Quotes to Production</div>
          </div>

          <div className="bg-industrial-900 border border-industrial-800 rounded-2xl p-5 space-y-1">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Completed & Shipped</span>
            <div className="text-2xl font-bold font-mono text-emerald-400">{analytics.completedJobsCount} jobs</div>
            <div className="text-[11px] text-slate-400 font-mono">Archived in database</div>
          </div>

          <div className="bg-industrial-900 border border-industrial-800 rounded-2xl p-5 space-y-1">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Avg. Job Value</span>
            <div className="text-2xl font-bold font-mono text-sky-400">£{analytics.averageOrderValue.toFixed(2)}</div>
            <div className="text-[11px] text-slate-400 font-mono">Across 6 divisions</div>
          </div>
        </div>
      )}

      {/* 2. Interactive Pipeline Stages Navigation (§ 11 Pipeline visualizer) */}
      <div className="bg-industrial-900 border border-industrial-800 rounded-2xl p-6 space-y-4">
        <span className="text-xs font-mono text-slate-400 uppercase tracking-wider block">
          Production Pipeline Kanban Stages:
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
          {PIPELINE_STAGES.map((stg) => {
            const count = orders.filter(o => o.stage === stg).length;
            const isSelected = selectedStageFilter === stg;
            return (
              <button
                key={stg}
                onClick={() => setSelectedStageFilter(isSelected ? 'all' : stg)}
                className={`p-3 rounded-xl border text-left transition flex flex-col justify-between ${
                  isSelected
                    ? 'border-amber-500 bg-amber-500/10 text-white'
                    : 'border-industrial-800 bg-industrial-950 text-slate-300 hover:border-industrial-700'
                }`}
              >
                <div className="text-[10px] font-mono text-slate-400">{stg}</div>
                <div className="text-lg font-bold font-mono text-white mt-1">{count} jobs</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Searchable Job Database & Controls (§ 11 Capability 01) */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by Order ID, customer, company..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-industrial-900 border border-industrial-800 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-500 font-mono"
          />
        </div>

        {/* Division Filter */}
        <div className="flex items-center space-x-2 w-full sm:w-auto overflow-x-auto">
          <span className="text-xs font-mono text-slate-500">Division:</span>
          <select
            value={selectedDivisionFilter}
            onChange={(e) => setSelectedDivisionFilter(e.target.value)}
            className="bg-industrial-900 border border-industrial-800 text-xs text-slate-300 rounded-xl px-3 py-2 outline-none font-mono"
          >
            <option value="all">All Divisions</option>
            {Object.values(PRODUCT_DIVISIONS).map(d => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* 4. Jobs List & Selected Job Deep Inspection Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Jobs Table (7 cols) */}
        <div className="lg:col-span-7 bg-industrial-900 border border-industrial-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="p-4 bg-industrial-950 border-b border-industrial-800 flex items-center justify-between text-xs font-mono text-slate-400">
            <span>JOBS IN PIPELINE ({filteredOrders.length})</span>
            <span>SORT: CHRONOLOGICAL</span>
          </div>

          <div className="divide-y divide-industrial-800 max-h-[600px] overflow-y-auto">
            {filteredOrders.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 font-mono">
                No orders match search parameters.
              </div>
            ) : (
              filteredOrders.map((ord) => {
                const isSelected = selectedOrder?.id === ord.id;
                const isUnlocked = ord.proof?.approvalGateUnlocked;

                return (
                  <div
                    key={ord.id}
                    onClick={() => setSelectedOrder(ord)}
                    className={`p-4 cursor-pointer transition flex items-center justify-between ${
                      isSelected
                        ? 'bg-industrial-850 border-l-4 border-amber-500'
                        : 'hover:bg-industrial-950/60'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono font-bold text-white text-xs">{ord.orderNumber}</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-industrial-950 text-slate-400 border border-industrial-800">
                          {ord.items[0]?.productName}
                        </span>
                        <span className="text-[10px] font-mono text-amber-400 font-semibold">
                          [{ord.stage}]
                        </span>
                      </div>
                      <div className="text-xs text-slate-300">
                        {ord.customerName} • {ord.customerCompany || 'Direct'}
                      </div>
                      <div className="text-[10px] font-mono text-slate-500">
                        {ord.items[0]?.quantity} units • Created {new Date(ord.createdAt).toLocaleDateString()}
                      </div>
                    </div>

                    {/* Ready for Production Indicator (§ 11 Capability 02) */}
                    <div className="text-right space-y-1.5 flex flex-col items-end">
                      <span className="font-mono text-xs font-bold text-white">
                        £{ord.grandTotal.toFixed(2)}
                      </span>

                      {isUnlocked ? (
                        <span className="inline-flex items-center space-x-1 text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          <Unlock className="w-3 h-3" />
                          <span>FILES UNLOCKED</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1 text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                          <Lock className="w-3 h-3" />
                          <span>LOCKED (Awaiting Proof)</span>
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Job Details & File Download Console (5 cols) */}
        {selectedOrder ? (
          <div className="lg:col-span-5 bg-industrial-900 border border-industrial-800 rounded-2xl p-6 space-y-6 shadow-xl flex flex-col justify-between">
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-center justify-between pb-4 border-b border-industrial-800">
                <div>
                  <div className="text-[10px] font-mono text-slate-500">JOB CONSOLE</div>
                  <h3 className="text-xl font-bold font-mono text-white">{selectedOrder.orderNumber}</h3>
                </div>
                <button
                  onClick={() => {
                    setNewStage(selectedOrder.stage);
                    setAdvanceModalOpen(true);
                  }}
                  className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-industrial-950 font-bold text-xs rounded-xl flex items-center space-x-1.5 transition active:scale-95"
                >
                  <span>Advance Stage</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Ready-for-Production Indicator Status (§ 11 Capability 02) */}
              <div className="p-4 bg-industrial-950 rounded-xl border border-industrial-800 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">Approval Gate Status:</span>
                  {selectedOrder.proof?.approvalGateUnlocked ? (
                    <span className="text-emerald-400 font-bold flex items-center space-x-1">
                      <Unlock className="w-3.5 h-3.5" />
                      <span>UNLOCKED FOR PRODUCTION</span>
                    </span>
                  ) : (
                    <span className="text-amber-400 font-bold flex items-center space-x-1">
                      <Lock className="w-3.5 h-3.5" />
                      <span>LOCKED (Proof Pending)</span>
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed font-mono">
                  {selectedOrder.proof?.approvalGateUnlocked
                    ? `Proof signed off. 300 DPI production files with bleed are ready for cutting and printing.`
                    : `Customer has not signed off proof v${selectedOrder.proof?.currentVersion || 1}. Automated safety lock prevents sending unapproved files to the press.`}
                </p>
              </div>

              {/* Output Directory & Predictable Naming (§ 07 PRD requirement) */}
              <div className="p-3 bg-industrial-950 rounded-xl border border-industrial-800 text-[11px] font-mono text-slate-400 space-y-1">
                <span className="text-slate-300 font-semibold block">Production Output Directory:</span>
                <div className="text-amber-400 break-all">
                  {selectedOrder.items[0]?.productionFiles?.outputDirectoryName || `${selectedOrder.orderNumber}_Product_Output`}
                </div>
              </div>

              {/* Download Production Files (§ 11 Capability 03) */}
              <div className="space-y-3">
                <span className="text-xs font-mono text-slate-300 uppercase font-semibold block">
                  Production Files Output:
                </span>

                <div className="space-y-2">
                  {/* Download Print-Ready High-Res PDF */}
                  <a
                    href={`/api/production/file?orderId=${selectedOrder.id}&type=pdf`}
                    target="_blank"
                    rel="noreferrer"
                    className={`w-full p-3 rounded-xl border flex items-center justify-between text-xs font-mono transition ${
                      selectedOrder.proof?.approvalGateUnlocked
                        ? 'bg-industrial-850 hover:bg-industrial-800 border-industrial-700 text-white'
                        : 'bg-industrial-950/60 border-industrial-850 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <FileCheck className="w-4 h-4 text-emerald-400" />
                      <span>Download Print-Ready PDF (300 DPI + Bleed)</span>
                    </div>
                    <Download className="w-3.5 h-3.5 text-slate-400" />
                  </a>

                  {/* Variable Data ZIP if CSV attached */}
                  {selectedOrder.items[0]?.hasVariableDataCsv && (
                    <a
                      href={`/api/production/file?orderId=${selectedOrder.id}&type=csv_zip`}
                      target="_blank"
                      rel="noreferrer"
                      className={`w-full p-3 rounded-xl border flex items-center justify-between text-xs font-mono transition ${
                        selectedOrder.proof?.approvalGateUnlocked
                          ? 'bg-sky-500/10 hover:bg-sky-500/20 border-sky-500/30 text-sky-300'
                          : 'bg-industrial-950/60 border-industrial-850 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-center space-x-2">
                        <FileSpreadsheet className="w-4 h-4 text-sky-400" />
                        <span>Download Merged CSV Batch ZIP</span>
                      </div>
                      <Download className="w-3.5 h-3.5 text-sky-400" />
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Customer Details Footer */}
            <div className="pt-4 border-t border-industrial-800 text-xs font-mono text-slate-400 space-y-1">
              <div>Customer: <span className="text-white">{selectedOrder.customerName}</span></div>
              <div>Email: <span className="text-white">{selectedOrder.customerEmail}</span></div>
              <div>Payment: <span className="text-emerald-400">{selectedOrder.paymentStatus.toUpperCase()} ({selectedOrder.paymentMethod})</span></div>
            </div>
          </div>
        ) : (
          <div className="lg:col-span-5 bg-industrial-900 border border-industrial-800 rounded-2xl p-8 text-center text-xs font-mono text-slate-500">
            Select a job to inspect production files and advance stages.
          </div>
        )}
      </div>

      {/* Advance Stage Modal */}
      {advanceModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-industrial-900 border border-industrial-700 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-white font-mono">Advance Pipeline Stage</h3>
            <p className="text-xs text-slate-400">
              Moving order {selectedOrder.orderNumber} to next production phase.
            </p>

            <div className="space-y-2">
              <label className="text-xs font-mono text-slate-300">Select New Stage:</label>
              <select
                value={newStage}
                onChange={(e) => setNewStage(e.target.value as OrderStage)}
                className="w-full bg-industrial-950 border border-industrial-700 rounded-xl px-3 py-2 text-xs text-white outline-none font-mono"
              >
                {PIPELINE_STAGES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-mono text-slate-300">Internal Prepress Notes:</label>
              <textarea
                rows={3}
                value={stageNotes}
                onChange={(e) => setStageNotes(e.target.value)}
                placeholder="e.g. Sent to Roland UV Flatbed #2, cut marks verified."
                className="w-full bg-industrial-950 border border-industrial-700 rounded-xl p-3 text-xs text-white outline-none focus:border-amber-500"
              />
            </div>

            <div className="flex justify-end space-x-3 pt-2">
              <button
                onClick={() => setAdvanceModalOpen(false)}
                className="px-4 py-2 bg-industrial-800 text-slate-300 rounded-lg text-xs"
              >
                Cancel
              </button>
              <button
                onClick={handleAdvanceStage}
                disabled={isUpdating}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-industrial-950 font-bold rounded-lg text-xs flex items-center space-x-1.5"
              >
                <span>Confirm Stage Update</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
