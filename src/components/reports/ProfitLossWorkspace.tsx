"use client";

import { useEffect, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  DollarSign,
  Percent,
  RefreshCw,
  Tag,
  TrendingUp,
  UserCheck,
  Wallet,
} from "lucide-react";
import Breadcrumb from "@/components/common/Breadcrumb";
import ExportMenu from "@/components/common/ExportMenu";
import StatCard from "@/components/common/StatCard";
import { calculateDynamicProfitLoss, initialDynamicPLSummary, type DynamicPLSummary } from "@/data/profitLoss";
import ProfitLossChart from "@/components/reports/ProfitLossChart";
import { formatCurrency } from "@/lib/currency";

export default function ProfitLossWorkspace() {
  const [summary, setSummary] = useState<DynamicPLSummary>(initialDynamicPLSummary);
  const [lastUpdated, setLastUpdated] = useState<string>("");

  function refresh() {
    const fresh = calculateDynamicProfitLoss();
    setSummary(fresh);
    setLastUpdated(new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
  }

  useEffect(() => {
    refresh();

    function handleSync() {
      refresh();
    }

    window.addEventListener("erp_sales_invoices_updated", handleSync);
    window.addEventListener("erp_sales_returns_updated", handleSync);
    window.addEventListener("erp_expenses_updated", handleSync);

    return () => {
      window.removeEventListener("erp_sales_invoices_updated", handleSync);
      window.removeEventListener("erp_sales_returns_updated", handleSync);
      window.removeEventListener("erp_expenses_updated", handleSync);
    };
  }, []);

  const s = summary;

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <TrendingUp className="h-5 w-5" strokeWidth={2.25} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Profit &amp; Loss Report (লাভ-ক্ষতির হিসাব)</h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                  <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                  Dynamic Real-Time P&amp;L
                </span>
              </div>
              <p className="mt-0.5 text-sm text-slate-500">
                Gross sales, discounts, customer returns, true Cost of Goods Sold (COGS), operating expenses and net profit.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-start gap-3 lg:items-end">
          <Breadcrumb
            items={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "Reports" },
              { label: "Profit & Loss" },
            ]}
          />
          <div className="flex items-center gap-2">
            {lastUpdated && (
              <span className="text-xs text-slate-400">
                Updated at {lastUpdated}
              </span>
            )}
            <button
              type="button"
              onClick={refresh}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5 text-slate-500" />
              Recalculate P&amp;L
            </button>
            <ExportMenu
              filename="profit-and-loss-report.csv"
              title="Profit and Loss Financial Statement"
              getCsvRows={() => [
                ["Financial Line Item", "Amount (BDT)"],
                ["Gross Sales Revenue", s.grossSales],
                ["Less: Invoice Discounts", -s.discountsGiven],
                ["Less: Sales Returns", -s.salesReturns],
                ["Net Sales Revenue", s.netSales],
                ["Cost of Goods Sold (COGS)", -s.costOfGoodsSold],
                ["Gross Profit", s.grossProfit],
                ["Operating Expenses", -s.operatingExpenses.totalExpenses],
                ["Net Operating Profit", s.netProfit],
                ["Less: Owner Personal Drawings", -s.ownerPersonalDrawings],
                ["Retained Earnings", s.retainedEarnings],
              ]}
            />
          </div>
        </div>
      </div>

      {/* KPI Stats Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={DollarSign}
          iconClassName="bg-blue-500 text-white"
          label="Net Sales Revenue"
          value={formatCurrency(s.netSales)}
          caption={`After ৳${s.discountsGiven.toLocaleString()} discount & ৳${s.salesReturns.toLocaleString()} returns`}
          href="/reports/sales"
          title="Click to view full Sales Report"
        />
        <StatCard
          icon={TrendingUp}
          iconClassName="bg-emerald-500 text-white"
          label="Gross Profit"
          value={formatCurrency(s.grossProfit)}
          caption={`${s.grossMarginPct}% gross margin on parts`}
          onClick={() => document.getElementById("income-statement-card")?.scrollIntoView({ behavior: "smooth" })}
          title="Click to view Gross Profit breakdown in Income Statement"
        />
        <StatCard
          icon={Wallet}
          iconClassName="bg-rose-500 text-white"
          label="Operating Overhead"
          value={formatCurrency(s.operatingExpenses.totalExpenses)}
          caption="Rent, utilities, salary, courier, dispatch"
          href="/expenses"
          title="Click to view all Operating Expenses"
        />
        <StatCard
          icon={CheckCircle2}
          iconClassName="bg-violet-500 text-white"
          label="Net Business Profit"
          value={formatCurrency(s.netProfit)}
          caption={`${s.netMarginPct}% net profit margin`}
          onClick={() => document.getElementById("income-statement-card")?.scrollIntoView({ behavior: "smooth" })}
          title="Click to view Net Profit statement"
        />
      </div>

      {/* Chart */}
      <ProfitLossChart />

      {/* Income Statement Table Card */}
      <div id="income-statement-card" className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-slate-100 mb-5">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Automobile Parts Business Income Statement (বাস্তব লাভ-ক্ষতি বিবরণী)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Comprehensive financial audit computed from customer invoices, sales returns, true purchase cost, and store expenses.
            </p>
          </div>
          <span className="mt-2 sm:mt-0 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-xl">
            Net Margin: {s.netMarginPct}%
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold text-slate-500">
                <th className="py-3 px-4">Financial Line Item</th>
                <th className="py-3 px-4 text-slate-400">Account Classification</th>
                <th className="py-3 px-4 text-right">Debit / Deduction (৳)</th>
                <th className="py-3 px-4 text-right">Credit / Total (৳)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {/* 1. REVENUE */}
              <tr className="bg-slate-50/70 font-bold text-slate-900">
                <td className="py-3 px-4" colSpan={3}>
                  1. REVENUE FROM SALES (মোট বিক্রয় আয়)
                </td>
                <td className="py-3 px-4 text-right"></td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 pl-8 text-slate-700">Gross Parts Sales (কাউন্টার ও পাইকারি বিক্রয়)</td>
                <td className="py-2.5 px-4 text-xs text-slate-400">Operating Revenue</td>
                <td className="py-2.5 px-4 text-right text-slate-500">—</td>
                <td className="py-2.5 px-4 text-right font-medium text-slate-900">
                  {formatCurrency(s.grossSales)}
                </td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 pl-8 text-slate-700">Less: Invoice Discounts Given (কাস্টমার ছাড় / ডিসকাউন্ট)</td>
                <td className="py-2.5 px-4 text-xs text-slate-400">Contra Revenue</td>
                <td className="py-2.5 px-4 text-right text-rose-600 font-medium">
                  -{formatCurrency(s.discountsGiven)}
                </td>
                <td className="py-2.5 px-4 text-right text-slate-500">—</td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 pl-8 text-slate-700">Less: Customer Sales Returns (পণ্য ফেরত / সেলস রিটার্ন)</td>
                <td className="py-2.5 px-4 text-xs text-slate-400">Contra Revenue</td>
                <td className="py-2.5 px-4 text-right text-rose-600 font-medium">
                  -{formatCurrency(s.salesReturns)}
                </td>
                <td className="py-2.5 px-4 text-right text-slate-500">—</td>
              </tr>
              <tr className="border-t border-slate-200 font-semibold text-blue-700 bg-blue-50/40">
                <td className="py-3 px-4 pl-8">Net Sales Revenue (প্রকৃত বিক্রয় আয়)</td>
                <td className="py-3 px-4 text-xs text-blue-600">Net Sales</td>
                <td className="py-3 px-4 text-right">—</td>
                <td className="py-3 px-4 text-right font-bold text-blue-700 text-base">
                  {formatCurrency(s.netSales)}
                </td>
              </tr>

              {/* 2. COGS */}
              <tr className="bg-slate-50/70 font-bold text-slate-900">
                <td className="py-3 px-4" colSpan={3}>
                  2. COST OF GOODS SOLD (বিক্রিত পণ্যের ক্রয়মূল্য / COGS)
                </td>
                <td className="py-3 px-4 text-right"></td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 pl-8 text-slate-700">
                  Cost of Parts Sold (বিক্রিত মালামালের পাইকারি কেনাদাম)
                </td>
                <td className="py-2.5 px-4 text-xs text-slate-400">Purchase Procurement Cost</td>
                <td className="py-2.5 px-4 text-right text-slate-600 font-medium">
                  {formatCurrency(s.costOfGoodsSold)}
                </td>
                <td className="py-2.5 px-4 text-right text-slate-500">—</td>
              </tr>
              <tr className="border-t border-slate-200 font-semibold text-emerald-700 bg-emerald-50/40">
                <td className="py-3 px-4 pl-8">GROSS PROFIT (মোট লাভ)</td>
                <td className="py-3 px-4 text-xs text-emerald-600">
                  Gross Margin: {s.grossMarginPct}%
                </td>
                <td className="py-3 px-4 text-right">—</td>
                <td className="py-3 px-4 text-right font-bold text-emerald-700 text-base">
                  {formatCurrency(s.grossProfit)}
                </td>
              </tr>

              {/* 3. OPERATING EXPENSES */}
              <tr className="bg-slate-50/70 font-bold text-slate-900">
                <td className="py-3 px-4" colSpan={3}>
                  3. STORE OPERATING EXPENSES (দোকানের ব্যবসায়িক পরিচালনা খরচ)
                </td>
                <td className="py-3 px-4 text-right"></td>
              </tr>
              <tr>
                <td className="py-2 px-4 pl-8 text-slate-700">দোকান / শোরুম ভাড়া (Shop Rent)</td>
                <td className="py-2 px-4 text-xs text-slate-400">Fixed Occupancy</td>
                <td className="py-2 px-4 text-right text-slate-600">
                  {formatCurrency(s.operatingExpenses.rent)}
                </td>
                <td className="py-2 px-4 text-right text-slate-500">—</td>
              </tr>
              <tr>
                <td className="py-2 px-4 pl-8 text-slate-700">বিদ্যুৎ ও ইউটিলিটি বিল (Electricity &amp; Utilities)</td>
                <td className="py-2 px-4 text-xs text-slate-400">Utilities</td>
                <td className="py-2 px-4 text-right text-slate-600">
                  {formatCurrency(s.operatingExpenses.utilities)}
                </td>
                <td className="py-2 px-4 text-right text-slate-500">—</td>
              </tr>
              <tr>
                <td className="py-2 px-4 pl-8 text-slate-700">কর্মচারীদের বেতন ও মজুরি (Staff Wages &amp; Salary)</td>
                <td className="py-2 px-4 text-xs text-slate-400">Payroll</td>
                <td className="py-2 px-4 text-right text-slate-600">
                  {formatCurrency(s.operatingExpenses.wages)}
                </td>
                <td className="py-2 px-4 text-right text-slate-500">—</td>
              </tr>
              <tr>
                <td className="py-2 px-4 pl-8 text-slate-700">কুরিয়ার ও পরিবহন খরচ (Transport &amp; Courier)</td>
                <td className="py-2 px-4 text-xs text-slate-400">Logistics Freight</td>
                <td className="py-2 px-4 text-right text-slate-600">
                  {formatCurrency(s.operatingExpenses.transport)}
                </td>
                <td className="py-2 px-4 text-right text-slate-500">—</td>
              </tr>
              <tr>
                <td className="py-2 px-4 pl-8 text-slate-700">প্যাকেজিং, চা-নাস্তা ও রক্ষণাবেক্ষণ (General Overhead)</td>
                <td className="py-2 px-4 text-xs text-slate-400">General Overhead</td>
                <td className="py-2 px-4 text-right text-slate-600">
                  {formatCurrency(
                    s.operatingExpenses.packaging +
                      s.operatingExpenses.maintenance +
                      s.operatingExpenses.refreshments +
                      s.operatingExpenses.internet +
                      s.operatingExpenses.other
                  )}
                </td>
                <td className="py-2 px-4 text-right text-slate-500">—</td>
              </tr>
              <tr className="border-t border-slate-200 font-semibold text-rose-700 bg-rose-50/30">
                <td className="py-2.5 px-4 pl-8">Total Operating Overhead (মোট পরিচালনা ব্যয়)</td>
                <td className="py-2.5 px-4 text-xs text-rose-600">Operating Expenses</td>
                <td className="py-2.5 px-4 text-right">—</td>
                <td className="py-2.5 px-4 text-right font-bold text-rose-700">
                  -{formatCurrency(s.operatingExpenses.totalExpenses)}
                </td>
              </tr>

              {/* 4. NET OPERATING PROFIT */}
              <tr className="border-t-2 border-slate-300 font-bold text-slate-900 bg-slate-100 text-base">
                <td className="py-3.5 px-4 pl-8">NET BUSINESS OPERATING PROFIT (নিট ব্যবসায়িক লাভ)</td>
                <td className="py-3.5 px-4 text-xs font-semibold text-emerald-700">
                  Net Margin: {s.netMarginPct}%
                </td>
                <td className="py-3.5 px-4 text-right">—</td>
                <td className="py-3.5 px-4 text-right text-emerald-700 text-lg">
                  {formatCurrency(s.netProfit)}
                </td>
              </tr>

              {/* 5. MEMORANDUM: OWNER DRAWINGS */}
              <tr className="bg-purple-50/40 text-xs">
                <td className="py-2.5 px-4 pl-8 text-purple-900 font-medium">
                  মালিকের ব্যক্তিগত উত্তোলন (Owner Personal Drawings - Separate from Operating P&amp;L)
                </td>
                <td className="py-2.5 px-4 text-purple-600">Equity Withdrawal</td>
                <td className="py-2.5 px-4 text-right text-purple-700 font-semibold">
                  -{formatCurrency(s.ownerPersonalDrawings)}
                </td>
                <td className="py-2.5 px-4 text-right text-slate-500">—</td>
              </tr>
              <tr className="bg-purple-50/70 font-semibold text-purple-900 text-xs border-b border-purple-100">
                <td className="py-2.5 px-4 pl-8">অবশিষ্ট ব্যবসায়িক তহবিল (Net Retained Business Cash)</td>
                <td className="py-2.5 px-4 text-purple-700">Retained Cash Flow</td>
                <td className="py-2.5 px-4 text-right">—</td>
                <td className="py-2.5 px-4 text-right font-bold text-purple-900 text-sm">
                  {formatCurrency(s.retainedEarnings)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
