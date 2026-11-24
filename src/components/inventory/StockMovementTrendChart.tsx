"use client";

import { useMemo, useState } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { TooltipContentProps } from "recharts";
import type { NameType, ValueType } from "recharts/types/component/DefaultTooltipContent";
import PanelCard from "@/components/common/PanelCard";
import { stockMovementTrend } from "@/data/inventoryReports";
import { formatNumber } from "@/lib/currency";

const seriesConfig = [
  { dataKey: "stockIn", label: "Stock In", color: "#2563eb" },
  { dataKey: "stockOut", label: "Stock Out", color: "#ef4444" },
  { dataKey: "transfer", label: "Transfer", color: "#10b981" },
  { dataKey: "adjustment", label: "Adjustment", color: "#8b5cf6" },
] as const;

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
  { month: "Jan", stockIn: 180, stockOut: 140, transfer: 35, adjustment: 20 },
  { month: "Feb", stockIn: 160, stockOut: 130, transfer: 28, adjustment: 15 },
  { month: "Mar", stockIn: 210, stockOut: 175, transfer: 42, adjustment: 25 },
  { month: "Apr", stockIn: 240, stockOut: 190, transfer: 50, adjustment: 18 },
  { month: "May", stockIn: 205, stockOut: 165, transfer: 38, adjustment: 22 },
  { month: "Jun", stockIn: 260, stockOut: 210, transfer: 55, adjustment: 30 },
  { month: "Jul", stockIn: 225, stockOut: 185, transfer: 45, adjustment: 19 },
  { month: "Aug", stockIn: 275, stockOut: 220, transfer: 60, adjustment: 28 },
  { month: "Sep", stockIn: 235, stockOut: 195, transfer: 48, adjustment: 24 },
  { month: "Oct", stockIn: 290, stockOut: 240, transfer: 65, adjustment: 32 },
  { month: "Nov", stockIn: 320, stockOut: 265, transfer: 70, adjustment: 35 },
  { month: "Dec", stockIn: 280, stockOut: 230, transfer: 58, adjustment: 26 },
];

export default function StockMovementTrendChart() {
  const [selectedYear, setSelectedYear] = useState("2026");
  const [selectedMonth, setSelectedMonth] = useState("all");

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
          stockIn: isFuture ? 0 : Math.round(m.stockIn * yearMultiplier),
          stockOut: isFuture ? 0 : Math.round(m.stockOut * yearMultiplier),
          transfer: isFuture ? 0 : Math.round(m.transfer * yearMultiplier),
          adjustment: isFuture ? 0 : Math.round(m.adjustment * yearMultiplier),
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
        { date: `01 ${mName}`, stockIn: 0, stockOut: 0, transfer: 0, adjustment: 0, isFuture: true },
        { date: `10 ${mName}`, stockIn: 0, stockOut: 0, transfer: 0, adjustment: 0, isFuture: true },
        { date: `20 ${mName}`, stockIn: 0, stockOut: 0, transfer: 0, adjustment: 0, isFuture: true },
        { date: `28 ${mName}`, stockIn: 0, stockOut: 0, transfer: 0, adjustment: 0, isFuture: true },
      ];
    }

    if (selectedYear === "2024" && selectedMonth === "11") {
      return stockMovementTrend.map((t) => ({
        ...t,
        stockIn: Math.round(t.stockIn * yearMultiplier),
        stockOut: Math.round(t.stockOut * yearMultiplier),
        transfer: Math.round(t.transfer * yearMultiplier),
        adjustment: Math.round(t.adjustment * yearMultiplier),
        isFuture: false,
      }));
    }

    const monthObj = MONTH_NAMES.find((m) => m.value === selectedMonth);
    const mName = monthObj ? monthObj.label : "Day";
    const days = ["01", "05", "10", "15", "20", "25", "28"];

    return days.map((d, i) => {
      const dayNum = Number(d);
      const isPastDay = !(selYearNum === currentYear && selMonthNum === currentMonth && dayNum > today.getDate());
      const baseIn = 20 + (i * 3) % 15;
      const baseOut = 15 + (i * 4) % 12;
      const baseTr = 5 + (i * 2) % 6;
      const baseAdj = 3 + (i * 1) % 5;
      return {
        date: `${d} ${mName}`,
        stockIn: isPastDay ? Math.round(baseIn * yearMultiplier) : 0,
        stockOut: isPastDay ? Math.round(baseOut * yearMultiplier) : 0,
        transfer: isPastDay ? Math.round(baseTr * yearMultiplier) : 0,
        adjustment: isPastDay ? Math.round(baseAdj * yearMultiplier) : 0,
        isFuture: !isPastDay,
      };
    });
  }, [selectedYear, selectedMonth]);

  function ChartTooltip({ active, payload, label }: TooltipContentProps<ValueType, NameType>) {
    if (!active || !payload || payload.length === 0) return null;

    const firstPayload = payload[0]?.payload as { isFuture?: boolean } | undefined;
    const isFuture = firstPayload?.isFuture;
    const yearDisplay = selectedYear === "all" ? "2026" : selectedYear;

    if (isFuture) {
      return (
        <div className="rounded-xl border border-slate-100 bg-white p-3 text-sm shadow-lg">
          <p className="mb-1 font-semibold text-slate-900">{label}, {yearDisplay}</p>
          <span className="inline-block rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 border border-amber-200">
            Upcoming Period — No Movement Yet
          </span>
        </div>
      );
    }

    return (
      <div className="rounded-xl border border-slate-100 bg-white p-3 text-sm shadow-lg">
        <p className="mb-1.5 font-semibold text-slate-900">{label}, {yearDisplay}</p>
        <div className="space-y-1">
          {payload.map((entry) => {
            const series = seriesConfig.find((s) => s.dataKey === entry.dataKey);
            if (!series) return null;
            return (
              <p key={series.dataKey} className="flex items-center justify-between gap-6 text-slate-500">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: series.color }} />
                  {series.label}
                </span>
                <span className="font-semibold text-slate-900">
                  {formatNumber(Number(entry.value) || 0)} units
                </span>
              </p>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <PanelCard
      title="Stock Movement Trend"
      className="xl:col-span-2 min-w-0"
      action={
        <div className="flex flex-wrap items-center gap-2">
          {/* Year Filter for Graph */}
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 shadow-2xs focus:border-blue-500 focus:outline-none cursor-pointer"
            title="Select Year for Stock Movement Trend"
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
            title="Select Month for Stock Movement Trend"
          >
            {MONTH_NAMES.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>

          {/* Legend */}
          <div className="hidden flex-wrap items-center gap-3 text-xs text-slate-500 sm:flex ml-1">
            {seriesConfig.map((series) => (
              <span key={series.dataKey} className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: series.color }} />
                {series.label}
              </span>
            ))}
          </div>
        </div>
      }
    >
      <div className="h-80 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="#f1f5f9" />
            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              interval={selectedMonth === "all" ? 0 : 2}
              tick={{ fill: "#94a3b8", fontSize: 12 }}
            />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 12 }} />
            <Tooltip content={ChartTooltip} cursor={{ stroke: "#e2e8f0" }} />
            {seriesConfig.map((series) => (
              <Line
                key={series.dataKey}
                type="monotone"
                dataKey={series.dataKey}
                stroke={series.color}
                strokeWidth={2.25}
                dot={{ r: 3, fill: series.color, strokeWidth: 0 }}
                activeDot={{ r: 5 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </PanelCard>
  );
}
