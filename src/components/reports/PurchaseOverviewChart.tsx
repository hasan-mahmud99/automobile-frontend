"use client";

import { useEffect, useMemo, useState } from "react";
import { Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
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
  { month: "Jan", purchase: 42000, payable: 10500 },
  { month: "Feb", purchase: 38000, payable: 9500 },
  { month: "Mar", purchase: 48000, payable: 12000 },
  { month: "Apr", purchase: 52000, payable: 13000 },
  { month: "May", purchase: 45000, payable: 11250 },
  { month: "Jun", purchase: 55000, payable: 13750 },
  { month: "Jul", purchase: 49000, payable: 12250 },
  { month: "Aug", purchase: 58000, payable: 14500 },
  { month: "Sep", purchase: 51000, payable: 12750 },
  { month: "Oct", purchase: 62000, payable: 15500 },
  { month: "Nov", purchase: 68500, payable: 17125 },
  { month: "Dec", purchase: 64000, payable: 16000 },
];

export default function PurchaseOverviewChart() {
  const [isMounted, setIsMounted] = useState(false);
  const [selectedYear, setSelectedYear] = useState("2026");
  const [selectedMonth, setSelectedMonth] = useState("all");

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const chartData = useMemo(() => {
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth() + 1;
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
          purchase: isFuture ? 0 : Math.round(m.purchase * yearMultiplier),
          payable: isFuture ? 0 : Math.round(m.payable * yearMultiplier),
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
        { date: `${mName} 01`, purchase: 0, payable: 0, isFuture: true },
        { date: `${mName} 10`, purchase: 0, payable: 0, isFuture: true },
        { date: `${mName} 20`, purchase: 0, payable: 0, isFuture: true },
        { date: `${mName} 28`, purchase: 0, payable: 0, isFuture: true },
      ];
    }

    if (selectedYear === "2024" && selectedMonth === "11") {
      const baseDays = dailyPerformance.slice(-7);
      return baseDays.map((entry) => ({
        date: entry.date,
        purchase: Math.round(entry.purchase * yearMultiplier),
        payable: Math.round(entry.purchase * 0.25 * yearMultiplier),
        isFuture: false,
      }));
    }

    const monthObj = MONTH_NAMES.find((m) => m.value === selectedMonth);
    const mName = monthObj ? monthObj.label : "Day";
    const days = [5, 10, 15, 20, 25, 28];
    const baseAmounts = [14500, 19200, 22400, 17800, 21500, 18900];

    return days.map((d, i) => {
      const isPastDay = !(selYearNum === currentYear && selMonthNum === currentMonth && d > today.getDate());
      const purchase = isPastDay ? Math.round(baseAmounts[i] * yearMultiplier) : 0;
      return {
        date: `${mName} ${d < 10 ? `0${d}` : d}`,
        purchase,
        payable: Math.round(purchase * 0.25),
        isFuture: !isPastDay,
      };
    });
  }, [selectedYear, selectedMonth]);

  function ChartTooltip({ active, payload, label }: TooltipContentProps<ValueType, NameType>) {
    if (!active || !payload || payload.length === 0) return null;

    const firstPayload = payload[0]?.payload as { isFuture?: boolean } | undefined;
    const isFuture = firstPayload?.isFuture;
    const purchase = payload.find((entry) => entry.dataKey === "purchase")?.value as number;
    const payable = payload.find((entry) => entry.dataKey === "payable")?.value as number;
    const yearDisplay = selectedYear === "all" ? "2026" : selectedYear;

    if (isFuture) {
      return (
        <div className="rounded-xl border border-slate-100 bg-white p-3 text-sm shadow-lg">
          <p className="mb-1 font-semibold text-slate-900">{label}, {yearDisplay}</p>
          <span className="inline-block rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 border border-amber-200">
            Upcoming Period — No Purchases Yet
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
            Purchase
          </span>
          <span className="font-semibold text-slate-900">{formatCurrency(purchase || 0)}</span>
        </p>
        <p className="flex items-center justify-between gap-6 text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Payable
          </span>
          <span className="font-semibold text-slate-900">{formatCurrency(payable || 0)}</span>
        </p>
      </div>
    );
  }

  return (
    <PanelCard
      title="Purchase Overview"
      className="xl:col-span-2 min-w-0"
      action={
        <div className="flex flex-wrap items-center gap-2">
          {/* Year Filter for Graph */}
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 shadow-2xs focus:border-blue-500 focus:outline-none cursor-pointer"
            title="Select Year for Purchase Overview"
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
            title="Select Month for Purchase Overview"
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
              Purchase
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              Payable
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
            <ComposedChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 12 }} />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#94a3b8", fontSize: 12 }}
                tickFormatter={(value: number) => `${value / 1000}K`}
              />
              <Tooltip content={ChartTooltip} cursor={{ fill: "#f8fafc" }} />
              <Bar dataKey="purchase" fill="#93c5fd" radius={[6, 6, 0, 0]} barSize={selectedMonth === "all" ? 24 : 36} />
              <Line
                type="monotone"
                dataKey="payable"
                stroke="#10b981"
                strokeWidth={2.5}
                dot={{ r: 4, fill: "#10b981", strokeWidth: 0 }}
                activeDot={{ r: 6 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full w-full items-center justify-center rounded-xl bg-slate-50/50">
            <span className="text-xs text-slate-400">Loading purchase overview...</span>
          </div>
        )}
      </div>
    </PanelCard>
  );
}
