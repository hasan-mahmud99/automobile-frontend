"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  Archive,
  ArrowUpRight,
  Boxes,
  Clock,
  DollarSign,
  PackageCheck,
  Search,
  Zap,
} from "lucide-react";
import {
  computeProductMovementAnalysis,
  type MovementVelocity,
  type ProductMovementAnalysis,
} from "@/data/analyticsReports";
import { formatCurrency, formatNumber } from "@/lib/currency";

export default function FastAndDeadStockTable() {
  const [filterVelocity, setFilterVelocity] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");

  const analysis = useMemo(() => computeProductMovementAnalysis(), []);

  const filteredItems = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return analysis.items.filter((item) => {
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q);

      let matchesFilter = true;
      if (filterVelocity === "fast") matchesFilter = item.velocity === "Fast Moving (বেশি বিক্রি)";
      else if (filterVelocity === "slow") matchesFilter = item.velocity === "Slow Moving (ধীর গতির)";
      else if (filterVelocity === "dead") matchesFilter = item.isDeadStock;

      return matchesSearch && matchesFilter;
    });
  }, [analysis, searchTerm, filterVelocity]);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
      {/* Header */}
      <div className="border-b border-slate-100 bg-slate-50/70 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              ফাস্ট-মুভিং ও ডেড স্টক বিশ্লেষণ (Fast vs Slow &amp; Dead Stock Analysis)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              শনাক্ত করুন কোন পণ্য দ্রুত বিক্রি হচ্ছে এবং কোন মালামাল দীর্ঘদিন অবিক্রিত পড়ে থেকে মূলধন আটকে রেখেছে।
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-xl bg-rose-50 border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-800">
              <Archive className="h-3.5 w-3.5 text-rose-600" />
              ডেড স্টকে আটকে থাকা মূলধন: {formatCurrency(analysis.totalDeadStockCapital)}
            </span>
          </div>
        </div>

        {/* 3 Metric Pills */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => setFilterVelocity("fast")}
            className={`flex items-center justify-between rounded-xl border p-3 text-left transition cursor-pointer ${
              filterVelocity === "fast"
                ? "border-emerald-500 bg-emerald-50 shadow-2xs"
                : "border-slate-200 bg-white hover:bg-slate-50"
            }`}
          >
            <div>
              <span className="text-[11px] font-semibold text-emerald-700 block">বেশি বিক্রি (Fast Moving)</span>
              <span className="text-base font-bold text-slate-900">{analysis.fastMovingCount}টি পণ্য</span>
            </div>
            <Zap className="h-5 w-5 text-emerald-600" />
          </button>

          <button
            type="button"
            onClick={() => setFilterVelocity("slow")}
            className={`flex items-center justify-between rounded-xl border p-3 text-left transition cursor-pointer ${
              filterVelocity === "slow"
                ? "border-amber-500 bg-amber-50 shadow-2xs"
                : "border-slate-200 bg-white hover:bg-slate-50"
            }`}
          >
            <div>
              <span className="text-[11px] font-semibold text-amber-700 block">ধীর গতির (Slow Moving)</span>
              <span className="text-base font-bold text-slate-900">{analysis.slowMovingCount}টি পণ্য</span>
            </div>
            <Clock className="h-5 w-5 text-amber-600" />
          </button>

          <button
            type="button"
            onClick={() => setFilterVelocity("dead")}
            className={`flex items-center justify-between rounded-xl border p-3 text-left transition cursor-pointer ${
              filterVelocity === "dead"
                ? "border-rose-500 bg-rose-50 shadow-2xs"
                : "border-slate-200 bg-white hover:bg-slate-50"
            }`}
          >
            <div>
              <span className="text-[11px] font-semibold text-rose-700 block">অচল / ডেড স্টক (Dead Stock)</span>
              <span className="text-base font-bold text-slate-900">{analysis.deadStockCount}টি পণ্য</span>
            </div>
            <Archive className="h-5 w-5 text-rose-600" />
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 border-b border-slate-100 bg-white">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by part name, SKU, brand..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-xl border border-slate-200 py-1.5 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          {filterVelocity !== "all" && (
            <button
              type="button"
              onClick={() => setFilterVelocity("all")}
              className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
            >
              সব পণ্য দেখুন (Show All {analysis.items.length})
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[840px] text-sm text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50 text-xs font-semibold text-slate-500">
              <th className="py-3 px-4">পণ্য ও পার্টস নম্বর</th>
              <th className="py-3 px-4">ক্যাটাগরি ও ব্র্যান্ড</th>
              <th className="py-3 px-4 text-center">বর্তমান স্টক</th>
              <th className="py-3 px-4 text-center">গত ৩০ দিনের বিক্রি</th>
              <th className="py-3 px-4">টার্নওভার স্ট্যাটাস</th>
              <th className="py-3 px-4 text-right">আটকে থাকা মূলধন (৳)</th>
              <th className="py-3 px-4 text-right">মজুদের মেয়াদ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {filteredItems.map((item) => (
              <tr key={item.productId} className="hover:bg-slate-50/80 transition">
                <td className="py-3 px-4">
                  <span className="font-bold text-slate-900 block">{item.name}</span>
                  <span className="text-[11px] font-mono text-slate-400">SKU: {item.sku}</span>
                </td>
                <td className="py-3 px-4 text-xs text-slate-600">
                  <span className="font-medium text-slate-800">{item.category}</span>
                  <span className="text-slate-400 block">{item.brand}</span>
                </td>
                <td className="py-3 px-4 text-center">
                  <span className="font-bold text-slate-900">{item.stock} pcs</span>
                </td>
                <td className="py-3 px-4 text-center font-bold text-blue-700">
                  {item.unitsSold30Days} pcs
                </td>
                <td className="py-3 px-4">
                  {item.velocity === "Fast Moving (বেশি বিক্রি)" ? (
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                      <Zap className="h-3 w-3" /> দ্রুত বিক্রি
                    </span>
                  ) : item.velocity === "Slow Moving (ধীর গতির)" ? (
                    <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                      <Clock className="h-3 w-3" /> ধীর গতির
                    </span>
                  ) : item.isDeadStock ? (
                    <span className="inline-flex items-center gap-1 rounded-md bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-800">
                      <Archive className="h-3 w-3" /> অচল / ডেড স্টক
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                      স্বাভাবিক
                    </span>
                  )}
                </td>
                <td className="py-3 px-4 text-right">
                  {item.isDeadStock ? (
                    <span className="font-bold text-rose-600">
                      {formatCurrency(item.tiedUpCapital)}
                    </span>
                  ) : (
                    <span className="text-xs text-slate-400">সক্রিয়</span>
                  )}
                </td>
                <td className="py-3 px-4 text-right text-xs text-slate-500">
                  {item.daysOfInventoryRemaining >= 365
                    ? "৩৬৫+ দিন (অচল)"
                    : `~${item.daysOfInventoryRemaining} দিনের মজুদ`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
