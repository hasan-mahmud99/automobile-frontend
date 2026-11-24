"use client";

import { useMemo } from "react";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  DollarSign,
  FileText,
  Percent,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
import {
  computeSalesmanPerformance,
  type SalesmanPerformanceItem,
} from "@/data/analyticsReports";
import { formatCurrency, formatNumber } from "@/lib/currency";

export default function SalesmanPerformanceTable() {
  const staff = useMemo(() => computeSalesmanPerformance(), []);

  const totalGrossSales = staff.reduce((sum, s) => sum + s.grossSales, 0);
  const totalDiscounts = staff.reduce((sum, s) => sum + s.discountsAllowed, 0);
  const totalCollected = staff.reduce((sum, s) => sum + s.cashCollected, 0);
  const totalDue = staff.reduce((sum, s) => sum + s.dueIncurred, 0);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
      {/* Header */}
      <div className="border-b border-slate-100 bg-slate-50/70 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              বিক্রেতাকর্মী পারফরম্যান্স ও ডিসকাউন্ট অডিট (Salesman Performance &amp; Discount Control)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              কর্মচারী ও সেলসম্যানদের বিক্রির পরিমাণ, কে কত ছাড় দিচ্ছে এবং কার কালেকশন রেশিও কত তা ট্র্যাক করুন।
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-xl bg-blue-50 border border-blue-200 px-3 py-1.5 text-xs font-semibold text-blue-800">
            <Users className="h-3.5 w-3.5 text-blue-600" />
            {staff.length} জন বিক্রয়কর্মী নিরীক্ষিত
          </span>
        </div>

        {/* Aggregate KPI Strip */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <span className="text-[11px] font-semibold text-slate-500 block">মোট যৌথ বিক্রি</span>
            <span className="text-base font-bold text-slate-900">{formatCurrency(totalGrossSales)}</span>
          </div>
          <div className="rounded-xl border border-rose-200 bg-white p-3">
            <span className="text-[11px] font-semibold text-rose-600 block">মোট ছাড় / ডিসকাউন্ট</span>
            <span className="text-base font-bold text-rose-700">{formatCurrency(totalDiscounts)}</span>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-white p-3">
            <span className="text-[11px] font-semibold text-emerald-600 block">মোট নগদ ও ডিজিটাল আদায়</span>
            <span className="text-base font-bold text-emerald-700">{formatCurrency(totalCollected)}</span>
          </div>
          <div className="rounded-xl border border-amber-200 bg-white p-3">
            <span className="text-[11px] font-semibold text-amber-700 block">মোট অনুমোদিত বাকি</span>
            <span className="text-base font-bold text-amber-800">{formatCurrency(totalDue)}</span>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[840px] text-sm text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50 text-xs font-semibold text-slate-500">
              <th className="py-3 px-4">বিক্রয়কর্মী (Salesman)</th>
              <th className="py-3 px-4">পদবি / রোল</th>
              <th className="py-3 px-4 text-center">চালান সংখ্যা</th>
              <th className="py-3 px-4 text-right">মোট বিক্রি (৳)</th>
              <th className="py-3 px-4 text-right">অনুমোদিত ছাড় / ডিসকাউন্ট</th>
              <th className="py-3 px-4 text-right">আদায়কৃত ক্যাশ (৳)</th>
              <th className="py-3 px-4 text-right">বাকি সৃষ্টি (৳)</th>
              <th className="py-3 px-4 text-center">কালেকশন দক্ষতা</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {staff.map((s) => {
              const isHighDiscount = s.discountsAllowed > 4000;

              return (
                <tr key={s.salesmanId} className="hover:bg-slate-50/80 transition">
                  <td className="py-3 px-4">
                    <span className="font-bold text-slate-900 block">{s.name}</span>
                    <span className="text-[11px] text-slate-400">ID: {s.salesmanId}</span>
                  </td>
                  <td className="py-3 px-4 text-xs font-medium text-slate-600">
                    {s.role}
                  </td>
                  <td className="py-3 px-4 text-center font-bold text-slate-800">
                    {s.invoicesCount}টি
                  </td>
                  <td className="py-3 px-4 text-right font-bold text-slate-900">
                    {formatCurrency(s.grossSales)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <span className="font-bold text-rose-600 block">
                      {formatCurrency(s.discountsAllowed)}
                    </span>
                    {isHighDiscount && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-amber-700 bg-amber-50 px-1.5 py-0.2 rounded-md">
                        <AlertTriangle className="h-2.5 w-2.5" /> অতিরিক্ত ছাড়
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right font-bold text-emerald-700">
                    {formatCurrency(s.cashCollected)}
                  </td>
                  <td className="py-3 px-4 text-right text-xs font-semibold text-amber-800">
                    {formatCurrency(s.dueIncurred)}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                      {s.collectionRatePct}%
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
