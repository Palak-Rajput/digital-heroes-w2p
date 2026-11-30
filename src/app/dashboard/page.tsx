'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Order, OrderStage, ProofApprovalLog, DesignerCanvas } from '@/types';
import { 
  User, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  FileCheck, 
  RotateCcw, 
  Download, 
  Eye, 
  Layers, 
  MessageSquare, 
  Receipt, 
  Sparkles, 
  ArrowRight,
  ShieldCheck,
  ChevronRight,
  Send,
  Building,
  Mail,
  Phone
} from 'lucide-react';

const STAGE_ORDER: OrderStage[] = ['QUOTE', 'ORDER', 'ARTWORK', 'PROOF', 'PRODUCTION', 'COMPLETED'];

function DashboardContent() {
  const searchParams = useSearchParams();
  const highlightedOrderNumber = searchParams.get('newOrder');

  const [currentUser, setCurrentUser] = useState<{ name: string; email: string; company?: string; phone?: string; role: string }>({
    name: 'Alex Mercer',
    email: 'customer@digitalheroes.co.in',
    company: 'Peak Athletic Club',
    phone: '+44 7700 900123',
    role: 'customer',
  });

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedProofOrder, setSelectedProofOrder] = useState<Order | null>(null);

  // Revision Modal State
  const [revisionModalOpen, setRevisionModalOpen] = useState<boolean>(false);
  const [revisionNotes, setRevisionNotes] = useState<string>('');
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    // Load logged in user session
    const sessionStr = localStorage.getItem('dh_user_session');
    let activeUser = {
      name: 'Alex Mercer',
      email: 'customer@digitalheroes.co.in',
      company: 'Peak Athletic Club',
      phone: '+44 7700 900123',
      role: 'customer',
    };

    if (sessionStr) {
      try {
        const parsed = JSON.parse(sessionStr);
        if (parsed.email) {
          activeUser = {
            ...activeUser,
            ...parsed,
          };
        }
      } catch (e) {}
    }

    setCurrentUser(activeUser);
    fetchCustomerOrders(activeUser.email);
  }, [highlightedOrderNumber]);

  const fetchCustomerOrders = async (userEmail: string) => {
    try {
      setLoading(true);
      const res = await fetch(`/api/orders?customerEmail=${encodeURIComponent(userEmail)}`);
      if (res.ok) {
        const data: Order[] = await res.json();
        setOrders(data);

        // If newly created order is passed, select it for proof inspection
        if (highlightedOrderNumber) {
          const match = data.find(o => o.orderNumber === highlightedOrderNumber);
          if (match) setSelectedProofOrder(match);
        } else if (data.length > 0) {
          // Default to the first order that is pending proof approval or first in list
          const pending = data.find(o => o.proof?.status === 'pending_approval') || data[0];
          setSelectedProofOrder(pending);
        } else {
          setSelectedProofOrder(null);
        }
      }
    } catch (err) {
      console.error('Error fetching customer orders:', err);
    } finally {
      setLoading(false);
    }
  };

  // Handle Proof Approval (§ 08 Approval Gate)
  const handleApproveProof = async (orderId: string) => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/orders/${orderId}/proof`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'approve',
          actorName: currentUser.name,
          actorEmail: currentUser.email,
          actorRole: 'customer',
          notes: 'Customer signed off digital proof. Ready for production floor.',
        }),
      });

      if (!res.ok) throw new Error('Proof approval failed');
      const result = await res.json();
      
      setSuccessMessage('Proof Approved! Production files have been unlocked and dispatched to the floor.');
      setTimeout(() => setSuccessMessage(null), 5000);

      // Refresh orders
      await fetchCustomerOrders(currentUser.email);
      if (selectedProofOrder?.id === orderId) {
        setSelectedProofOrder(result.order);
      }
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // Handle Proof Revision Request
  const handleSubmitRevision = async () => {
    if (!selectedProofOrder || !revisionNotes.trim()) return;
    setActionLoading(true);
    try {
      const res = await fetch(`/api/orders/${selectedProofOrder.id}/proof`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'request_revision',
          actorName: currentUser.name,
          customerNotes: revisionNotes,
        }),
      });

      if (!res.ok) throw new Error('Revision request failed');
      const result = await res.json();

      setRevisionModalOpen(false);
      setRevisionNotes('');
      setSuccessMessage('Revision submitted! New proof version generated.');
      setTimeout(() => setSuccessMessage(null), 5000);

      await fetchCustomerOrders(currentUser.email);
      setSelectedProofOrder(result.order);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // Handle 1-Click Reorder (§ 09 & 10 PRD)
  const handleOneClickReorder = async (orderId: string) => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/orders/${orderId}/reorder`, {
        method: 'POST',
      });

      if (!res.ok) throw new Error('Reorder failed');
      const newOrder = await res.json();

      setSuccessMessage(`1-Click Reorder Success! Order #${newOrder.orderNumber} created from saved artwork.`);
      setTimeout(() => setSuccessMessage(null), 5000);

      await fetchCustomerOrders(currentUser.email);
      setSelectedProofOrder(newOrder);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // Download Simulated Xero Tax Invoice / Receipt
  const handleDownloadInvoice = (order: Order) => {
    const invoiceContent = `=====================================================
DIGITAL HEROES PRINT HOUSE LTD - TAX INVOICE
=====================================================
Invoice / Order: ${order.orderNumber}
Date:            ${new Date(order.createdAt).toLocaleDateString()}
Customer:        ${order.customerName}
Company:         ${order.customerCompany || 'N/A'}
Email:           ${order.customerEmail}
Payment Method:  ${order.paymentMethod}
Payment Status:  ${order.paymentStatus.toUpperCase()}

LINE ITEMS:
-----------------------------------------------------
${order.items.map(i => `${i.productName} (${i.dimensions.widthMm}x${i.dimensions.heightMm}mm)
Qty: ${i.quantity} @ £${i.unitPrice.toFixed(2)} = £${i.lineTotal.toFixed(2)}`).join('\n\n')}

-----------------------------------------------------
Net Subtotal:   £${order.subtotal.toFixed(2)}
VAT (20.0%):    £${order.taxTotal.toFixed(2)}
TOTAL DUE:      £${order.grandTotal.toFixed(2)} ${order.currency}
-----------------------------------------------------
Xero Account Mapping: 200-SERIES
Proof Approved By:   ${order.proof?.status === 'approved' ? 'Client Signed' : 'Pending Sign-off'}
Digital Heroes Ltd • VAT Reg: GB 2026-981-44
=====================================================`;

    const blob = new Blob([invoiceContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Invoice_${order.orderNumber}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Success Notification Alert */}
      {successMessage && (
        <div className="bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 p-4 rounded-xl flex items-center justify-between shadow-lg backdrop-blur-md animate-fade-in">
          <div className="flex items-center space-x-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
            <span className="text-xs sm:text-sm font-medium">{successMessage}</span>
          </div>
          <button onClick={() => setSuccessMessage(null)} className="text-emerald-400 hover:text-white font-mono text-xs">
            Dismiss
          </button>
        </div>
      )}

      {/* 1. Account & Profile Header (§ 10 Module 1) */}
      <div className="bg-industrial-900 border border-industrial-800 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
        <div className="flex items-center space-x-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-terracotta-500 to-terracotta-600 flex items-center justify-center text-white shadow-lg shadow-terracotta-500/20">
            <User className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl font-bold text-white">{currentUser.name}</h1>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Verified Customer
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-1 font-mono">
              <span className="flex items-center space-x-1">
                <Building className="w-3.5 h-3.5 text-slate-500" />
                <span>{currentUser.company || 'Direct Client'}</span>
              </span>
              <span>•</span>
              <span className="flex items-center space-x-1">
                <Mail className="w-3.5 h-3.5 text-slate-500" />
                <span>{currentUser.email}</span>
              </span>
              <span>•</span>
              <span className="flex items-center space-x-1">
                <Phone className="w-3.5 h-3.5 text-slate-500" />
                <span>{currentUser.phone || '+44 7700 900123'}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Quick summary counters */}
        <div className="flex items-center space-x-4 font-mono text-xs border-t md:border-t-0 md:border-l border-industrial-800 pt-4 md:pt-0 md:pl-6 w-full md:w-auto justify-between md:justify-start">
          <div>
            <div className="text-slate-500 text-[10px]">TOTAL JOBS</div>
            <div className="text-xl font-bold text-white">{orders.length}</div>
          </div>
          <div>
            <div className="text-slate-500 text-[10px]">ACTIVE PROOFS</div>
            <div className="text-xl font-bold text-terracotta-400">
              {orders.filter(o => o.proof?.status === 'pending_approval').length}
            </div>
          </div>
          <div>
            <div className="text-slate-500 text-[10px]">COMPLETED</div>
            <div className="text-xl font-bold text-emerald-400">
              {orders.filter(o => o.stage === 'COMPLETED').length}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Active Proof Review & Version State Module (§ 08 & 10 Module 4) */}
      {selectedProofOrder && selectedProofOrder.proof && (
        <div className="bg-industrial-900 border border-industrial-800 rounded-2xl p-6 sm:p-8 space-y-6 shadow-2xl">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-industrial-800 gap-4">
            <div>
              <div className="flex items-center space-x-2 text-xs font-mono text-terracotta-400 uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" />
                <span>ACTIVE PROOFING SUITE · DIGITAL PROOF VERSION v{selectedProofOrder.proof.currentVersion}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white mt-1">
                {selectedProofOrder.orderNumber}: {selectedProofOrder.items[0]?.productName}
              </h2>
            </div>

            {/* Proof Status Badge */}
            <div className="flex items-center space-x-3">
              <span
                className={`text-xs font-mono px-3 py-1 rounded-full border ${
                  selectedProofOrder.proof.status === 'approved'
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                    : selectedProofOrder.proof.status === 'revision_requested'
                    ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                    : 'bg-terracotta-500/10 text-terracotta-400 border-terracotta-500/30'
                }`}
              >
                Status: {selectedProofOrder.proof.status.replace('_', ' ').toUpperCase()}
              </span>

              <span className="text-xs font-mono text-slate-400">
                Gate: {selectedProofOrder.proof.approvalGateUnlocked ? 'UNLOCKED (Production)' : 'LOCKED (Awaiting Sign-off)'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Proof Visual Display (7 cols) */}
            <div className="lg:col-span-7 bg-industrial-950 p-6 rounded-2xl border border-industrial-800 flex flex-col items-center justify-center relative min-h-[380px] tech-grid">
              {/* Simulated Proof Canvas Preview */}
              <div
                className="relative bg-white shadow-2xl rounded-sm p-4 text-black select-none border border-slate-300"
                style={{
                  width: '320px',
                  height: '220px',
                }}
              >
                {/* Guidelines */}
                <div className="absolute inset-1 border border-dashed border-red-500 pointer-events-none" />
                <div className="absolute inset-3 border border-emerald-500 pointer-events-none" />

                <div className="h-full flex flex-col justify-between text-center">
                  <div className="text-[11px] font-bold tracking-wider text-slate-800 uppercase">
                    {selectedProofOrder.items[0]?.productName}
                  </div>
                  <div className="my-auto">
                    <div className="text-4xl font-extrabold font-mono text-red-600">
                      #101
                    </div>
                    <div className="text-xs font-bold text-slate-700 mt-1">
                      Alex Mercer (Peak Club)
                    </div>
                    <div className="text-[9px] text-slate-500 font-mono mt-0.5">
                      Proof Revision: v{selectedProofOrder.proof.currentVersion} • 300 DPI Vector
                    </div>
                  </div>
                  <div className="text-[8px] font-mono text-slate-500 flex justify-between">
                    <span>{selectedProofOrder.orderNumber}</span>
                    <span>Bleed: +3mm • Trim: Safe</span>
                  </div>
                </div>
              </div>

              {/* Note below proof */}
              <p className="text-[11px] font-mono text-slate-400 mt-4 text-center">
                Review dimensions, text spelling, and boundary margins. What you approve is exactly what is printed.
              </p>
            </div>

            {/* Proof Actions & Version History (5 cols) */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
              {/* Version History Log */}
              <div className="space-y-3">
                <h4 className="text-xs font-mono uppercase text-slate-300 font-semibold">
                  Proof Audit Log & Revision History
                </h4>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {selectedProofOrder.proof.history.map((log) => (
                    <div
                      key={log.id}
                      className="p-3 bg-industrial-950 rounded-xl border border-industrial-800 text-xs font-mono space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white">Version v{log.version}</span>
                        <span className="text-[10px] text-slate-500">
                          {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <div className="text-slate-300 text-[11px]">{log.notes}</div>
                      <div className="text-[10px] text-slate-500">
                        Actor: {log.actorName} ({log.actorRole})
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons: Approve or Request Changes */}
              <div className="p-4 bg-industrial-950 rounded-xl border border-industrial-800 space-y-3">
                <div className="text-xs text-slate-300 font-semibold font-mono">
                  Approval Decision Gate:
                </div>

                {selectedProofOrder.proof.status === 'approved' ? (
                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400 text-xs font-mono flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                    <span>Proof v{selectedProofOrder.proof.currentVersion} approved. Production files unlocked.</span>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      onClick={() => handleApproveProof(selectedProofOrder.id)}
                      disabled={actionLoading}
                      className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-medium text-xs rounded-xl transition flex items-center justify-center space-x-1.5 shadow-lg shadow-emerald-600/20"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Approve Proof v{selectedProofOrder.proof.currentVersion}</span>
                    </button>

                    <button
                      onClick={() => setRevisionModalOpen(true)}
                      disabled={actionLoading}
                      className="py-3 px-4 bg-industrial-800 hover:bg-industrial-700 disabled:opacity-50 text-slate-200 text-xs font-medium rounded-xl transition border border-industrial-700"
                    >
                      Request Changes
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. Order History with Current Status & 1-Click Reorder (§ 10 Modules 2 & 5) */}
      <div className="bg-industrial-900 border border-industrial-800 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl">
        <div className="flex items-center justify-between pb-4 border-b border-industrial-800">
          <div>
            <div className="text-xs font-mono text-terracotta-400 uppercase tracking-wider">
              § 09 · THE CONNECTIVE TISSUE
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">Order History & Saved Jobs</h2>
          </div>
          <Link
            href="/configure/race-numbers"
            className="text-xs font-mono text-terracotta-400 hover:underline flex items-center space-x-1"
          >
            <span>+ Create New Custom Job</span>
            <ChevronRight className="w-3 h-3" />
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-10 font-mono text-xs text-slate-500">Loading order records...</div>
        ) : orders.length === 0 ? (
          <div className="p-10 bg-industrial-950 rounded-xl border border-industrial-800 text-center space-y-3 font-mono">
            <div className="text-slate-200 font-bold text-sm">Welcome, {currentUser.name}!</div>
            <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
              You have not placed any custom print orders under this account yet. Configure any of our 6 divisions to build artwork and generate your first digital proof.
            </p>
            <div className="pt-2">
              <Link
                href="/configure/race-numbers"
                className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 text-white text-xs font-medium transition shadow-md shadow-terracotta-500/20 active:scale-95"
              >
                <span>Configure Your First Job</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((ord) => {
              const currentStageIndex = STAGE_ORDER.indexOf(ord.stage);
              return (
                <div
                  key={ord.id}
                  className="p-5 bg-industrial-950 rounded-xl border border-industrial-800 hover:border-industrial-700 transition space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center space-x-3">
                      <span className="font-mono font-bold text-white text-sm">{ord.orderNumber}</span>
                      <span className="text-[10px] font-mono text-slate-500">
                        {new Date(ord.createdAt).toLocaleDateString()}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-industrial-900 text-slate-400 border border-industrial-800">
                        {ord.items[0]?.productName}
                      </span>
                    </div>

                    <div className="flex items-center space-x-3">
                      <span className="font-mono font-bold text-sm text-white">
                        £{ord.grandTotal.toFixed(2)}
                      </span>
                      <button
                        onClick={() => handleDownloadInvoice(ord)}
                        className="px-2.5 py-1 rounded bg-industrial-900 hover:bg-industrial-850 text-slate-300 text-xs font-mono border border-industrial-800 flex items-center space-x-1 transition"
                        title="Download Xero Tax Invoice"
                      >
                        <Receipt className="w-3.5 h-3.5 text-sky-400" />
                        <span>Receipt</span>
                      </button>

                      {/* 1-Click Reorder Button (§ 09 PRD) */}
                      <button
                        onClick={() => handleOneClickReorder(ord.id)}
                        disabled={actionLoading}
                        className="px-3 py-1 rounded-lg bg-terracotta-500/20 hover:bg-terracotta-500 text-terracotta-300 hover:text-white text-xs font-mono border border-terracotta-500/30 flex items-center space-x-1.5 transition active:scale-95"
                        title="Re-order from saved artwork without redesigning"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>1-Click Reorder</span>
                      </button>
                    </div>
                  </div>

                  {/* Pipeline Stage Tracker */}
                  <div className="space-y-1.5 pt-2 border-t border-industrial-900">
                    <div className="flex justify-between text-[10px] font-mono text-slate-500 uppercase">
                      {STAGE_ORDER.map((stageName, idx) => (
                        <span
                          key={stageName}
                          className={idx <= currentStageIndex ? 'text-terracotta-400 font-bold' : 'text-slate-600'}
                        >
                          {stageName}
                        </span>
                      ))}
                    </div>
                    <div className="w-full bg-industrial-900 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-terracotta-500 h-full transition-all duration-500"
                        style={{ width: `${((currentStageIndex + 1) / STAGE_ORDER.length) * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* Item and Proof status */}
                  <div className="flex flex-wrap items-center justify-between text-xs text-slate-400 font-mono pt-1">
                    <div>
                      {ord.items[0]?.quantity} units • {ord.items[0]?.materialName} ({ord.items[0]?.dimensions.widthMm}x{ord.items[0]?.dimensions.heightMm}mm)
                    </div>

                    <button
                      onClick={() => setSelectedProofOrder(ord)}
                      className="text-terracotta-400 hover:underline flex items-center space-x-1 text-[11px]"
                    >
                      <Eye className="w-3 h-3" />
                      <span>Inspect Proof (v{ord.proof?.currentVersion || 1})</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Revision Request Modal */}
      {revisionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-industrial-900 border border-industrial-700 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-white">Request Proof Revision</h3>
            <p className="text-xs text-slate-400">
              Provide exact instructions for the production prepress team (e.g., change runner font size, adjust color, fix typos).
            </p>
            <textarea
              rows={4}
              value={revisionNotes}
              onChange={(e) => setRevisionNotes(e.target.value)}
              placeholder="e.g. Please enlarge the athlete name by 2pt and shift the emergency contact 3mm upward..."
              className="w-full bg-industrial-950 border border-industrial-700 rounded-xl p-3 text-xs text-white outline-none focus:border-terracotta-500 font-sans"
            />
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setRevisionModalOpen(false)}
                className="px-4 py-2 bg-industrial-800 text-slate-300 rounded-lg text-xs"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitRevision}
                disabled={actionLoading || !revisionNotes.trim()}
                className="px-4 py-2 bg-terracotta-500 hover:bg-terracotta-600 disabled:opacity-50 text-white rounded-lg text-xs font-medium flex items-center space-x-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit & Generate v{selectedProofOrder ? selectedProofOrder.proof.currentVersion + 1 : 2}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CustomerDashboard() {
  return (
    <Suspense fallback={
      <div className="max-w-7xl mx-auto px-4 py-20 text-center font-mono text-xs text-slate-500">
        Loading Customer Portal...
      </div>
    }>
      <DashboardContent />
    </Suspense>
  );
}
