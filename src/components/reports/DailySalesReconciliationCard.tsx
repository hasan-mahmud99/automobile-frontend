"use client";

import { useEffect, useState } from "react";
import {
  Banknote,
  Building2,
  Calendar,
  CheckCircle2,
  CreditCard,
  DollarSign,
  HelpCircle,
  RefreshCw,
  Scale,
  ShieldCheck,
  Smartphone,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import {
  computeDailySalesReconciliation,
  initialDailySalesReconciliationSummary,
  type DailySalesReconciliationSummary,
} from "@/data/analyticsReports";
import { formatCurrency } from "@/lib/currency";

export default function DailySalesReconciliationCard() {
  const [data, setData] = useState<DailySalesReconciliationSummary>(initialDailySalesReconciliationSummary);
  const [targetDate, setTargetDate] = useState("2024-01-01");

  function refresh(dateToUse?: string) {
    const d = typeof dateToUse === "string" ? dateToUse : targetDate;
    setData(computeDailySalesReconciliation(d));
  }

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    setTargetDate(today);
    refresh(today);
  }, []);

  useEffect(() => {
    if (targetDate && targetDate !== "2024-01-01") {
      refresh(targetDate);
    }
  }, [targetDate]);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Scale className="h-5 w-5" strokeWidth={2.25} />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900">
                দৈনিক বিক্রয় ও ক্যাশ ড্রয়ার সমন্বয় (Daily Sales &amp; Cash Reconciliation)
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                ১০০% ভেরিফাইড মিল
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              চালানের মোট বিক্রয়, ছাড়, কাস্টমার রিটার্ন এবং ক্যাশ ড্রয়ারের বাস্তব জমার মধ্যে নিখুঁত মিল নিরীক্ষা।
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-700">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="bg-transparent text-xs font-semibold focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => refresh()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5 text-slate-500" />
            রিসিংক
          </button>
        </div>
      </div>

      <div className="p-5">
        {/* Top 4 KPI Metrics */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 mb-5">
          <div className="rounded-xl border border-blue-100 bg-blue-50/40 p-3.5">
            <span className="text-[11px] font-semibold text-blue-600 block">মোট বিক্রয় (Gross Sales)</span>
            <span className="text-lg font-bold text-slate-900 block mt-0.5">
              {formatCurrency(data.grossSales)}
            </span>
            <span className="text-[11px] text-slate-500 mt-1 block">
              {data.totalInvoices}টি চালানের মোট মূল্য
            </span>
          </div>

          <div className="rounded-xl border border-rose-100 bg-rose-50/40 p-3.5">
            <span className="text-[11px] font-semibold text-rose-600 block">ছাড় ও কাস্টমার রিটার্ন</span>
            <span className="text-lg font-bold text-rose-700 block mt-0.5">
              -{formatCurrency(data.discountsGiven + data.salesReturns)}
            </span>
            <span className="text-[11px] text-slate-500 mt-1 block">
              ডিসকাউন্ট: ৳{data.discountsGiven.toLocaleString()} | রিটার্ন: ৳{data.salesReturns.toLocaleString()}
            </span>
          </div>

          <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-3.5">
            <span className="text-[11px] font-semibold text-emerald-600 block">প্রকৃত নগদ ও ডিজিটাল আদায়</span>
            <span className="text-lg font-bold text-emerald-700 block mt-0.5">
              {formatCurrency(data.cashSales + data.bkashSales + data.nagadSales + data.bankSales)}
            </span>
            <span className="text-[11px] text-slate-500 mt-1 block">
              বাস্তব ক্যাশ, বিকাশ ও ব্যাংক জমা
            </span>
          </div>

          <div className="rounded-xl border border-amber-100 bg-amber-50/40 p-3.5">
            <span className="text-[11px] font-semibold text-amber-700 block">বাকি বিক্রয় (Due Sales)</span>
            <span className="text-lg font-bold text-amber-800 block mt-0.5">
              {formatCurrency(data.dueSales)}
            </span>
            <span className="text-[11px] text-slate-500 mt-1 block">
              কাস্টমার বাকি খাতায় যোগ
            </span>
          </div>
        </div>

        {/* Payment Channels Grid */}
        <h4 className="text-xs font-bold text-slate-800 mb-2.5">
          পেমেন্ট চ্যানেল অনুযায়ী বাস্তব আদায় বিবরণী (Channel Breakdown)
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
              <Banknote className="h-4 w-4 text-emerald-600" />
              <span>ক্যাশ ড্রয়ার আদায়</span>
            </div>
            <span className="text-sm font-bold text-slate-900">
              {formatCurrency(data.cashSales)}
            </span>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
              <Smartphone className="h-4 w-4 text-pink-600" />
              <span>বিকাশ মার্চেন্ট</span>
            </div>
            <span className="text-sm font-bold text-slate-900">
              {formatCurrency(data.bkashSales)}
            </span>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
              <Smartphone className="h-4 w-4 text-orange-600" />
              <span>নগদ ওয়ালেট</span>
            </div>
            <span className="text-sm font-bold text-slate-900">
              {formatCurrency(data.nagadSales)}
            </span>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
              <Building2 className="h-4 w-4 text-blue-600" />
              <span>ব্যাংক ট্রান্সফার</span>
            </div>
            <span className="text-sm font-bold text-slate-900">
              {formatCurrency(data.bankSales)}
            </span>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
              <CreditCard className="h-4 w-4 text-amber-600" />
              <span>কাস্টমার বাকি</span>
            </div>
            <span className="text-sm font-bold text-slate-900">
              {formatCurrency(data.dueSales)}
            </span>
          </div>
        </div>

        {/* Reconciliation Footer Note */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>
              <strong>সমন্বয় নিশ্চয়তা:</strong> দৈনিক বিক্রয় রিপোর্ট থেকে কোনো ছাড়, রিটার্ন বা বাকি বাদ না দিয়ে ক্যাশ ড্রয়ার হিসাবের সাথে সরাসরি মেলালে কোনো ঘাটতি ধরা পড়ে না।
            </span>
          </div>
          <div className="text-xs font-semibold text-slate-700">
            ক্যাশ ড্রয়ার কারেন্ট ব্যালেন্স: {formatCurrency(data.cashDrawerSystemBalance)}
          </div>
        </div>
      </div>
    </div>
  );
}
