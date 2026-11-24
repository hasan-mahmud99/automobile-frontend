"use client";

import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from "recharts";
import type { NameType, ValueType } from "recharts/types/component/DefaultTooltipContent";
import PanelCard from "@/components/common/PanelCard";
import PeriodSelect from "@/components/common/PeriodSelect";
import { dailyPerformance } from "@/data/dashboard";
import { formatCurrency } from "@/lib/currency";

function ChartTooltip({ active, payload, label }: TooltipContentProps<ValueType, NameType>) {
  if (!active || !payload || payload.length === 0) return null;

  const sales = payload.find((entry) => entry.dataKey === "sales")?.value as number;
  const purchase = payload.find((entry) => entry.dataKey === "purchase")?.value as number;

  return (
    <div className="rounded-xl border border-slate-100 bg-white p-3 text-sm shadow-lg">
      <p className="mb-1.5 font-semibold text-slate-900">{label}, 2024</p>
      <p className="flex items-center justify-between gap-6 text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-blue-600" />
          Sales
        </span>
        <span className="font-semibold text-slate-900">{formatCurrency(sales)}</span>
      </p>
      <p className="flex items-center justify-between gap-6 text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          Purchase
        </span>
        <span className="font-semibold text-slate-900">{formatCurrency(purchase)}</span>
      </p>
    </div>
  );
}

export default function SalesPurchaseChart() {
  const [chartPeriod, setChartPeriod] = useState("This Month");

  const chartData = useMemo(() => {
    if (chartPeriod === "Last Month") {
      return dailyPerformance.map((d, i) => ({
        date: d.date.replace("Nov", "Oct"),
        sales: Math.round(d.sales * 0.88 + (i % 3) * 800),
        purchase: Math.round(d.purchase * 0.92 + (i % 2) * 600),
      }));
    }
    return dailyPerformance;
  }, [chartPeriod]);

  return (
    <PanelCard
      title="Sales & Purchase Overview"
      className="xl:col-span-2"
      action={
        <div className="flex items-center gap-4">
          <div className="hidden items-center gap-4 text-sm text-slate-500 sm:flex">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
              Sales
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              Purchase
            </span>
          </div>
          <PeriodSelect
            label="Sales and purchase period"
            value={chartPeriod}
            onChange={setChartPeriod}
            options={["This Month", "Last Month"]}
          />
        </div>
      }
    >
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="#f1f5f9" />
            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              interval={4}
              tick={{ fill: "#94a3b8", fontSize: 12 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#94a3b8", fontSize: 12 }}
              tickFormatter={(value: number) => `${value / 1000}K`}
            />
            <Tooltip content={ChartTooltip} cursor={{ fill: "#f8fafc" }} />
            <Bar dataKey="sales" fill="#2563eb" radius={[4, 4, 0, 0]} barSize={10} />
            <Bar dataKey="purchase" fill="#10b981" radius={[4, 4, 0, 0]} barSize={10} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </PanelCard>
  );
}
