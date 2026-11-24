"use client";

import { useEffect, useState } from "react";
import { Calendar, ChevronDown } from "lucide-react";

export const PERIOD_OPTIONS = [
  "Today",
  "Yesterday",
  "This Week",
  "This Month",
  "This Year",
] as const;

export type DashboardPeriod = (typeof PERIOD_OPTIONS)[number];

interface DashboardPageHeaderProps {
  period: DashboardPeriod;
  onPeriodChange: (period: DashboardPeriod) => void;
}

export default function DashboardPageHeader({
  period,
  onPeriodChange,
}: DashboardPageHeaderProps) {
  const [currentDateStr, setCurrentDateStr] = useState("Sunday, Nov 24, 2024");

  useEffect(() => {
    const now = new Date();
    setCurrentDateStr(
      now.toLocaleDateString("en-US", {
        weekday: "long",
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    );
  }, []);

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">
          Welcome back! Here&apos;s what&apos;s happening in your business {period.toLowerCase()}.
        </p>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-3">
        <div className="relative">
          <Calendar
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            strokeWidth={2}
          />
          <select
            value={period}
            onChange={(e) => onPeriodChange(e.target.value as DashboardPeriod)}
            aria-label="Selected period"
            className="appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-9 text-sm font-semibold text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 cursor-pointer shadow-2xs hover:border-slate-300 transition"
          >
            {PERIOD_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            strokeWidth={2}
          />
        </div>

        <p className="text-sm font-semibold text-slate-500">{currentDateStr}</p>
      </div>
    </div>
  );
}
