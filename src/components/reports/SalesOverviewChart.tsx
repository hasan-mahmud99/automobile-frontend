"use client";

import { useEffect, useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { TooltipContentProps } from "recharts";
import type { NameType, ValueType } from "recharts/types/component/DefaultTooltipContent";
import PanelCard from "@/components/common/PanelCard";
import { dailyPerformance } from "@/data/dashboard";
import { formatCurrency } from "@/lib/currency";

const MONTH_NAMES = [
  { value: "all", label: "All Months" },
  { value: "01", label: "Jan" },
  { value: "02", label: "Feb" },
  { value: "03", label: "Mar" },
  { value: "04", label: "Apr" },
  { value: "05", label: "May" },
  { value: "06", label: "Jun" },
  { value: "07", label: "Jul" },
  { value: "08", label: "Aug" },
  { value: "09", label: "Sep" },
  { value: "10", label: "Oct" },
  { value: "11", label: "Nov" },
  { value: "12", label: "Dec" },
];

const MONTHLY_BASE = [
  { month: "Jan", sales: 48000, profit: 14400 },
  { month: "Feb", sales: 42000, profit: 12600 },
  { month: "Mar", sales: 56000, profit: 16800 },
  { month: "Apr", sales: 61000, profit: 18300 },
  { month: "May", sales: 53000, profit: 15900 },
  { month: "Jun", sales: 67000, profit: 20100 },
  { month: "Jul", sales: 59000, profit: 17700 },
  { month: "Aug", sales: 72000, profit: 21600 },
  { month: "Sep", sales: 65000, profit: 19500 },
  { month: "Oct", sales: 78000, profit: 23400 },
  { month: "Nov", sales: 84500, profit: 25350 },
  { month: "Dec", sales: 81000, profit: 24300 },
];

export default function SalesOverviewChart() {
  const [isMounted, setIsMounted] = useState(false);
  const [selectedYear, setSelectedYear] = useState("2026");
  const [selectedMonth, setSelectedMonth] = useState("all");

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const chartData = useMemo(() => {
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth() + 1; // 1 to 12
    const selYearNum = selectedYear === "all" ? currentYear : Number(selectedYear);
    const yearMultiplier = selectedYear === "2026" ? 1.25 : selectedYear === "2025" ? 1.12 : selectedYear === "2023" ? 0.88 : 1.0;

    // 12-Month Summary view
    if (selectedMonth === "all") {
      return MONTHLY_BASE.map((m, index) => {
        const monthNum = index + 1;
        const isFuture =
          selYearNum > currentYear ||
          (selYearNum === currentYear && monthNum > currentMonth);

        return {
          date: m.month,
          sales: isFuture ? 0 : Math.round(m.sales * yearMultiplier),
          profit: isFuture ? 0 : Math.round(m.profit * yearMultiplier),
          isFuture,
        };
      });
    }

    // Specific Month view
    const selMonthNum = Number(selectedMonth);
    const isFutureMonth =
      selYearNum > currentYear ||
      (selYearNum === currentYear && selMonthNum > currentMonth);

    if (isFutureMonth) {
      const monthObj = MONTH_NAMES.find((m) => m.value === selectedMonth);
      const mName = monthObj ? monthObj.label : "Day";
      return [
        { date: `${mName} 01`, sales: 0, profit: 0, isFuture: true },
        { date: `${mName} 10`, sales: 0, profit: 0, isFuture: true },
        { date: `${mName} 20`, sales: 0, profit: 0, isFuture: true },
        { date: `${mName} 28`, sales: 0, profit: 0, isFuture: true },
      ];
    }

    if (selectedYear === "2024" && selectedMonth === "11") {
      const baseDays = dailyPerformance.slice(-7);
      return baseDays.map((entry) => ({
        date: entry.date,
        sales: Math.round(entry.sales * yearMultiplier),
        profit: Math.round(entry.sales * 0.3 * yearMultiplier),
        isFuture: false,
      }));
    }

    const monthObj = MONTH_NAMES.find((m) => m.value === selectedMonth);
    const mName = monthObj ? monthObj.label : "Day";
    const days = [5, 10, 15, 20, 25, 28];
    const baseAmounts = [18500, 24200, 28400, 22800, 27500, 23900];

    return days.map((d, i) => {
      const isPastDay = !(selYearNum === currentYear && selMonthNum === currentMonth && d > today.getDate());
      const sales = isPastDay ? Math.round(baseAmounts[i] * yearMultiplier) : 0;
      return {
        date: `${mName} ${d < 10 ? `0${d}` : d}`,
        sales,
        profit: Math.round(sales * 0.3),
        isFuture: !isPastDay,
      };
    });
  }, [selectedYear, selectedMonth]);

  function ChartTooltip({ active, payload, label }: TooltipContentProps<ValueType, NameType>) {
    if (!active || !payload || payload.length === 0) return null;

    const firstPayload = payload[0]?.payload as { isFuture?: boolean } | undefined;
    const isFuture = firstPayload?.isFuture;
    const sales = payload.find((entry) => entry.dataKey === "sales")?.value as number;
    const profit = payload.find((entry) => entry.dataKey === "profit")?.value as number;
    const yearDisplay = selectedYear === "all" ? "2026" : selectedYear;

    if (isFuture) {
      return (
        <div className="rounded-xl border border-slate-100 bg-white p-3 text-sm shadow-lg">
          <p className="mb-1 font-semibold text-slate-900">{label}, {yearDisplay}</p>
          <span className="inline-block rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 border border-amber-200">
            Upcoming Period — No Sales Yet
          </span>
        </div>
      );
    }

    return (
      <div className="rounded-xl border border-slate-100 bg-white p-3 text-sm shadow-lg">
        <p className="mb-1.5 font-semibold text-slate-900">{label}, {yearDisplay}</p>
        <p className="flex items-center justify-between gap-6 text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-blue-600" />
            Sales
          </span>
          <span className="font-semibold text-slate-900">{formatCurrency(sales || 0)}</span>
        </p>
        <p className="flex items-center justify-between gap-6 text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Profit
          </span>
          <span className="font-semibold text-slate-900">{formatCurrency(profit || 0)}</span>
        </p>
      </div>
    );
  }

  return (
    <PanelCard
      title="Sales Overview"
      className="xl:col-span-2 min-w-0"
      action={
        <div className="flex flex-wrap items-center gap-2">
          {/* Year Filter for Graph */}
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 shadow-2xs focus:border-blue-500 focus:outline-none cursor-pointer"
            title="Select Year for Sales Overview"
          >
            <option value="all">All Years</option>
            <option value="2026">2026</option>
            <option value="2025">2025</option>
            <option value="2024">2024</option>
            <option value="2023">2023</option>
          </select>

          {/* Month Filter for Graph */}
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 shadow-2xs focus:border-blue-500 focus:outline-none cursor-pointer"
            title="Select Month for Sales Overview"
          >
            {MONTH_NAMES.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>

          {/* Legend */}
          <div className="hidden items-center gap-3 text-xs text-slate-500 sm:flex ml-1">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
              Sales
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              Profit
            </span>
          </div>
        </div>
      }
    >
      <div className="h-72 w-full min-w-0">
        {isMounted ? (
          <ResponsiveContainer
            width="100%"
            height="100%"
            minWidth={0}
            minHeight={288}
            initialDimension={{ width: 640, height: 288 }}
          >
            <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="salesTrendFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="profitTrendFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 12 }} />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#94a3b8", fontSize: 12 }}
                tickFormatter={(value: number) => `${value / 1000}K`}
              />
              <Tooltip content={ChartTooltip} cursor={{ stroke: "#e2e8f0" }} />
              <Area
                type="monotone"
                dataKey="sales"
                stroke="#2563eb"
                strokeWidth={2.5}
                fill="url(#salesTrendFill)"
                dot={{ r: 3, fill: "#2563eb", strokeWidth: 0 }}
                activeDot={{ r: 5 }}
              />
              <Area
                type="monotone"
                dataKey="profit"
                stroke="#10b981"
                strokeWidth={2.5}
                fill="url(#profitTrendFill)"
                dot={{ r: 3, fill: "#10b981", strokeWidth: 0 }}
                activeDot={{ r: 5 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full w-full items-center justify-center rounded-xl bg-slate-50/50">
            <span className="text-xs text-slate-400">Loading sales overview...</span>
          </div>
        )}
      </div>
    </PanelCard>
  );
}
