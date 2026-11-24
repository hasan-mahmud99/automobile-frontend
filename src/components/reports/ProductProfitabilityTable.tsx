"use client";

import { useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  DollarSign,
  Percent,
  Search,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  computeProductProfitability,
  type MarginTier,
  type ProductProfitabilityItem,
} from "@/data/analyticsReports";
import { formatCurrency, formatNumber } from "@/lib/currency";

export default function ProductProfitabilityTable() {
  const [filterTier, setFilterTier] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");

  const items = useMemo(() => computeProductProfitability(), []);

  const filteredItems = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return items.filter((item) => {
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q);

      let matchesTier = true;
      if (filterTier === "high") matchesTier = item.marginTier === "High Margin (উচ্চ লাভ)";
      else if (filterTier === "moderate") matchesTier = item.marginTier === "Moderate Margin (মধ্যম লাভ)";
      else if (filterTier === "low") matchesTier = item.marginTier === "Low Margin (স্বল্প লাভ)";

      return matchesSearch && matchesTier;
    });
  }, [items, searchTerm, filterTier]);

  const highMarginCount = items.filter((i) => i.marginTier === "High Margin (উচ্চ লাভ)").length;
  const lowMarginCount = items.filter((i) => i.marginTier === "Low Margin (স্বল্প লাভ)").length;

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
      {/* Header */}
      <div className="border-b border-slate-100 bg-slate-50/70 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              পণ্যের লাভজনকতা ও মার্জিন র্যাংকিং (Product-wise Profitability &amp; Margin Ranking)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              ক্রয়মূল্য ও বিক্রয়মূল্যের পার্থক্যের ভিত্তিতে কোন পণ্যে বেশি লাভ ও কোনটিতে কম লাভ হচ্ছে তা নিখুঁতভাবে পর্যবেক্ষণ করুন।
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-emerald-800">
              <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
              {highMarginCount}টি উচ্চ লাভজনক পার্টস চিহ্নিত
            </span>
          </div>
        </div>

        {/* 3 Metric Pills */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => setFilterTier("high")}
            className={`flex items-center justify-between rounded-xl border p-3 text-left transition cursor-pointer ${
              filterTier === "high"
                ? "border-emerald-500 bg-emerald-50 shadow-2xs"
                : "border-slate-200 bg-white hover:bg-slate-50"
            }`}
          >
            <div>
              <span className="text-[11px] font-semibold text-emerald-700 block">উচ্চ মার্জিন (≥ ৩০% লাভ)</span>
              <span className="text-base font-bold text-slate-900">{highMarginCount}টি পণ্য</span>
            </div>
            <ArrowUpRight className="h-5 w-5 text-emerald-600" />
          </button>

          <button
            type="button"
            onClick={() => setFilterTier("moderate")}
            className={`flex items-center justify-between rounded-xl border p-3 text-left transition cursor-pointer ${
              filterTier === "moderate"
                ? "border-blue-500 bg-blue-50 shadow-2xs"
                : "border-slate-200 bg-white hover:bg-slate-50"
            }`}
          >
            <div>
              <span className="text-[11px] font-semibold text-blue-700 block">মধ্যম মার্জিন (১৮% - ২৯% লাভ)</span>
              <span className="text-base font-bold text-slate-900">
                {items.filter((i) => i.marginTier === "Moderate Margin (মধ্যম লাভ)").length}টি পণ্য
              </span>
            </div>
            <Percent className="h-5 w-5 text-blue-600" />
          </button>

          <button
            type="button"
            onClick={() => setFilterTier("low")}
            className={`flex items-center justify-between rounded-xl border p-3 text-left transition cursor-pointer ${
              filterTier === "low"
                ? "border-amber-500 bg-amber-50 shadow-2xs"
                : "border-slate-200 bg-white hover:bg-slate-50"
            }`}
          >
            <div>
              <span className="text-[11px] font-semibold text-amber-700 block">স্বল্প মার্জিন (&lt; ১৮% লাভ)</span>
              <span className="text-base font-bold text-slate-900">{lowMarginCount}টি পণ্য</span>
            </div>
            <ArrowDownRight className="h-5 w-5 text-amber-600" />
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
          {filterTier !== "all" && (
            <button
              type="button"
              onClick={() => setFilterTier("all")}
              className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
            >
              সব পণ্য দেখুন (Show All {items.length})
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[840px] text-sm text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50 text-xs font-semibold text-slate-500">
              <th className="py-3 px-4">পণ্য ও পার্টস কোড</th>
              <th className="py-3 px-4">ক্যাটাগরি</th>
              <th className="py-3 px-4 text-right">ক্রয়মূল্য (৳)</th>
              <th className="py-3 px-4 text-right">বিক্রয়মূল্য (৳)</th>
              <th className="py-3 px-4 text-right">প্রতি পিসে লাভ (৳)</th>
              <th className="py-3 px-4 text-center">লাভের শতকরা মার্জিন (%)</th>
              <th className="py-3 px-4">মার্জিন ক্যাটাগরি</th>
              <th className="py-3 px-4 text-right">মোট অর্জিত মুনাফা</th>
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
                  <span>{item.category}</span>
                  <span className="text-slate-400 block">{item.brand}</span>
                </td>
                <td className="py-3 px-4 text-right text-xs text-slate-600">
                  {formatCurrency(item.purchasePrice)}
                </td>
                <td className="py-3 px-4 text-right font-medium text-slate-900">
                  {formatCurrency(item.sellingPrice)}
                </td>
                <td className="py-3 px-4 text-right font-bold text-emerald-700">
                  +{formatCurrency(item.unitProfit)}
                </td>
                <td className="py-3 px-4 text-center font-bold text-blue-700">
                  {item.marginPct}%
                </td>
                <td className="py-3 px-4">
                  {item.marginTier === "High Margin (উচ্চ লাভ)" ? (
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                      <ArrowUpRight className="h-3 w-3" /> উচ্চ লাভ
                    </span>
                  ) : item.marginTier === "Moderate Margin (মধ্যম লাভ)" ? (
                    <span className="inline-flex items-center gap-1 rounded-md bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-800">
                      <Percent className="h-3 w-3" /> মধ্যম লাভ
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                      <ArrowDownRight className="h-3 w-3" /> স্বল্প লাভ
                    </span>
                  )}
                </td>
                <td className="py-3 px-4 text-right font-bold text-slate-900">
                  {formatCurrency(item.totalProfitContribution)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
