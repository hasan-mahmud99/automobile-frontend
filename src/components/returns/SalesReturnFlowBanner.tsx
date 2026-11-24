"use client";

import { useState } from "react";
import {
  ArrowRight,
  Banknote,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileText,
  HelpCircle,
  Package,
  Printer,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";

export default function SalesReturnFlowBanner({ onOpenNewReturn }: { onOpenNewReturn: () => void }) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [activeTab, setActiveTab] = useState<"flow" | "types" | "downstream">("flow");

  const returnTypes = [
    { id: 1, title: "Full Return", desc: "পুরো invoice এর সব product ফেরত" },
    { id: 2, title: "Partial Return", desc: "কিছু product বা quantity ফেরত" },
    { id: 3, title: "Damaged Product Return", desc: "নষ্ট/ভাঙা product ফেরত (Damaged Stock-এ যাবে)" },
    { id: 4, title: "Wrong Product Return", desc: "ভুল product ডেলিভারি দেওয়া হয়েছে" },
    { id: 5, title: "Wrong Size/Model Return", desc: "ভুল সাইজ বা মডেল দেওয়া হয়েছিল" },
    { id: 6, title: "Defective Product Return", desc: "product ঠিকমতো কাজ করছে না" },
    { id: 7, title: "Warranty Return", desc: "ওয়ারেন্টির আওতায় পরিবর্তন বা দাবি" },
    { id: 8, title: "Exchange", desc: "পুরোনো পণ্য ফেরত নিয়ে নতুন পণ্য প্রদান" },
    { id: 9, title: "Over-delivery Return", desc: "ভুল করে অতিরিক্ত quantity ডেলিভারি দেওয়া হয়েছিল" },
    { id: 10, title: "Customer Cancellation", desc: "চালান তৈরির পর কাস্টমার অর্ডার বাতিল করেছে" },
  ];

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 text-white shadow-lg">
      {/* Top Banner Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-6 py-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/20 text-blue-400 ring-1 ring-blue-500/30">
            <RotateCcw className="h-5 w-5" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white sm:text-lg">
                Customer Return Process &bull; Interconnected Update Chain
              </h2>
              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[11px] font-semibold text-emerald-300 ring-1 ring-emerald-500/30">
                100% Automated ERP Flow
              </span>
            </div>
            <p className="text-xs text-slate-300">
              When a return occurs, Stock, Sales Invoices, Customer Due, Accounts, Cash Book &amp; Reports update together.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenNewReturn}
            className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-500 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>+ Create Return</span>
          </button>
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-1 rounded-xl bg-white/10 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/20 transition cursor-pointer"
          >
            {isExpanded ? (
              <>
                <span>Collapse Flow</span>
                <ChevronUp className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                <span>View Process Diagram</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Expandable Flow Visualizer */}
      {isExpanded && (
        <div className="p-6 space-y-6 animate-in fade-in duration-200">
          {/* Sub tabs */}
          <div className="flex items-center gap-2 border-b border-white/10 pb-3 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab("flow")}
              className={`rounded-lg px-3 py-1.5 font-semibold transition cursor-pointer ${
                activeTab === "flow"
                  ? "bg-blue-600 text-white"
                  : "bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              1. Step-by-Step Return Entry
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("downstream")}
              className={`rounded-lg px-3 py-1.5 font-semibold transition cursor-pointer ${
                activeTab === "downstream"
                  ? "bg-blue-600 text-white"
                  : "bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              2. What Happens After Return? (5 Modules)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("types")}
              className={`rounded-lg px-3 py-1.5 font-semibold transition cursor-pointer ${
                activeTab === "types"
                  ? "bg-blue-600 text-white"
                  : "bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              3. Types of Customer Return (10 Types)
            </button>
          </div>

          {/* TAB 1: Step-by-step entry flow */}
          {activeTab === "flow" && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {/* Step 1 */}
              <div className="rounded-xl border border-white/10 bg-white/5 p-4 relative">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500 text-xs font-bold text-white mb-3">
                  1
                </span>
                <h3 className="font-bold text-sm text-white mb-1">Open Sales Return</h3>
                <p className="text-xs text-slate-300 mb-3">
                  Go to <strong>Sales &gt; Sales Return</strong> and click <strong>&quot;+ New Return&quot;</strong>.
                </p>
                <div className="rounded-lg bg-slate-900/60 p-2.5 text-[11px] text-slate-300 font-mono">
                  &bull; View previous returns log<br />
                  &bull; Instant stats on restocked vs damaged<br />
                  &bull; Real-time customer balance overview
                </div>
              </div>

              {/* Step 2 */}
              <div className="rounded-xl border border-white/10 bg-white/5 p-4 relative">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500 text-xs font-bold text-white mb-3">
                  2
                </span>
                <h3 className="font-bold text-sm text-white mb-1">Select Original Invoice</h3>
                <p className="text-xs text-slate-300 mb-3">
                  Choose the invoice from which customer is returning products.
                </p>
                <div className="rounded-lg bg-slate-900/60 p-2.5 text-[11px] text-slate-300 font-mono">
                  &bull; Invoice is <strong>NEVER deleted</strong><br />
                  &bull; Net Sale = Original Sale &minus; Return<br />
                  &bull; Customer due balance fetched live
                </div>
              </div>

              {/* Step 3 */}
              <div className="rounded-xl border border-white/10 bg-white/5 p-4 relative">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500 text-xs font-bold text-white mb-3">
                  3
                </span>
                <h3 className="font-bold text-sm text-white mb-1">Select Product &amp; Routing</h3>
                <p className="text-xs text-slate-300 mb-3">
                  Choose quantity, quality condition, and refund settlement.
                </p>
                <div className="rounded-lg bg-slate-900/60 p-2.5 text-[11px] text-slate-300 font-mono">
                  &bull; <strong>Sellable</strong> &rarr; +Stock in Main Warehouse<br />
                  &bull; <strong>Damaged</strong> &rarr; Quarantined; not resold<br />
                  &bull; <strong>Settlement</strong> &rarr; Cash / Due / bKash / Credit / Exchange
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Downstream multi-module ripple effect */}
          {activeTab === "downstream" && (
            <div>
              <div className="mb-3 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-200">
                  Confirmed Return &bull; Automated Multi-Module Synchronization:
                </span>
                <span className="text-emerald-400 font-medium flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  No manual ledger adjustments needed
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {/* 1. Stock */}
                <div className="rounded-xl border border-blue-500/30 bg-blue-950/40 p-3.5">
                  <div className="flex items-center gap-2 mb-2 text-blue-400 font-bold text-xs">
                    <Package className="h-4 w-4" />
                    <span>1. Stock Update</span>
                  </div>
                  <div className="rounded-lg bg-black/40 p-2 text-[11px] space-y-1">
                    <div className="text-slate-300">
                      Brake Pad (Good): <strong className="text-emerald-400">+2 pcs</strong>
                    </div>
                    <div className="text-slate-400">
                      Stock: 20 &rarr; <span className="text-white font-bold">22 pcs</span>
                    </div>
                    <div className="text-[10px] text-amber-300 pt-1 border-t border-white/10">
                      Damaged items go to Damaged Quarantine; safe from resale.
                    </div>
                  </div>
                </div>

                {/* 2. Sales Invoice */}
                <div className="rounded-xl border border-indigo-500/30 bg-indigo-950/40 p-3.5">
                  <div className="flex items-center gap-2 mb-2 text-indigo-400 font-bold text-xs">
                    <RotateCcw className="h-4 w-4" />
                    <span>2. Sales Invoice</span>
                  </div>
                  <div className="rounded-lg bg-black/40 p-2 text-[11px] space-y-1">
                    <div className="text-slate-300">
                      Original: <strong>৳3,500</strong>
                    </div>
                    <div className="text-rose-400">
                      Return: <strong>-৳1,400</strong>
                    </div>
                    <div className="text-blue-300 font-bold border-t border-white/10 pt-1">
                      Net Sale: ৳2,100
                    </div>
                    <div className="text-[10px] text-slate-400">
                      Linked Return SR-0001 shown in invoice history.
                    </div>
                  </div>
                </div>

                {/* 3. Customer Due */}
                <div className="rounded-xl border border-purple-500/30 bg-purple-950/40 p-3.5">
                  <div className="flex items-center gap-2 mb-2 text-purple-400 font-bold text-xs">
                    <Users className="h-4 w-4" />
                    <span>3. Customer Balance</span>
                  </div>
                  <div className="rounded-lg bg-black/40 p-2 text-[11px] space-y-1">
                    <div className="text-slate-300">
                      Previous Due: <strong>৳5,000</strong>
                    </div>
                    <div className="text-emerald-400">
                      Adjustment: <strong>-৳1,400</strong>
                    </div>
                    <div className="text-purple-300 font-bold border-t border-white/10 pt-1">
                      New Due: ৳3,600
                    </div>
                    <div className="text-[10px] text-slate-400">
                      Customer receivable automatically reduced.
                    </div>
                  </div>
                </div>

                {/* 4. Accounts */}
                <div className="rounded-xl border border-amber-500/30 bg-amber-950/40 p-3.5">
                  <div className="flex items-center gap-2 mb-2 text-amber-400 font-bold text-xs">
                    <Banknote className="h-4 w-4" />
                    <span>4. Accounts &amp; Cash</span>
                  </div>
                  <div className="rounded-lg bg-black/40 p-2 text-[11px] space-y-1">
                    <div className="text-slate-300">
                      Cash Refund: <strong className="text-rose-400">Cash &darr;</strong>
                    </div>
                    <div className="text-slate-300">
                      bKash Refund: <strong className="text-rose-400">Bank &darr;</strong>
                    </div>
                    <div className="text-amber-300 border-t border-white/10 pt-1">
                      Credit Note: Cash untouched &bull; Store credit saved
                    </div>
                  </div>
                </div>

                {/* 5. Reports & Vouchers */}
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/40 p-3.5">
                  <div className="flex items-center gap-2 mb-2 text-emerald-400 font-bold text-xs">
                    <FileText className="h-4 w-4" />
                    <span>5. Audit Voucher</span>
                  </div>
                  <div className="rounded-lg bg-black/40 p-2 text-[11px] space-y-1">
                    <div className="text-emerald-300 font-bold">
                      &check; Sales Return Voucher
                    </div>
                    <div className="text-slate-300">
                      &check; Linked to INV-1001
                    </div>
                    <div className="text-slate-300">
                      &check; Visible in Sales Report
                    </div>
                    <div className="text-[10px] text-slate-400 pt-1 border-t border-white/10">
                      Printable A4 / Thermal format ready.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: 10 Types of return */}
          {activeTab === "types" && (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
              {returnTypes.map((t) => (
                <div
                  key={t.id}
                  className="rounded-xl border border-white/10 bg-white/5 p-3 hover:bg-white/10 transition"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-500/30 text-blue-300 text-[10px] font-bold">
                      {t.id}
                    </span>
                    <span className="font-semibold text-xs text-white">{t.title}</span>
                  </div>
                  <p className="text-[11px] text-slate-300">{t.desc}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
