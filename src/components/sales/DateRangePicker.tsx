"use client";

import { Calendar, ChevronDown } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

function formatDisplayDate(isoDate: string): string {
  try {
    const date = new Date(`${isoDate}T00:00:00`);
    return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  } catch {
    return isoDate;
  }
}

const MONTHS = [
  { value: "01", label: "January" },
  { value: "02", label: "February" },
  { value: "03", label: "March" },
  { value: "04", label: "April" },
  { value: "05", label: "May" },
  { value: "06", label: "June" },
  { value: "07", label: "July" },
  { value: "08", label: "August" },
  { value: "09", label: "September" },
  { value: "10", label: "October" },
  { value: "11", label: "November" },
  { value: "12", label: "December" },
];

interface DateRangePickerProps {
  from: string;
  to: string;
  onFromChange: (value: string) => void;
  onToChange: (value: string) => void;
}

export default function DateRangePicker({ from, to, onFromChange, onToChange }: DateRangePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const currentYear = useMemo(() => {
    if (!from && !to) return "all";
    const fromY = from ? from.slice(0, 4) : "";
    const toY = to ? to.slice(0, 4) : "";
    if (fromY && toY && fromY === toY) return fromY;
    if (fromY && !toY) return fromY;
    return "all";
  }, [from, to]);

  const currentMonth = useMemo(() => {
    if (!from || !to) return "all";
    const fromY = from.slice(0, 4);
    const toY = to.slice(0, 4);
    const fromM = from.slice(5, 7);
    const toM = to.slice(5, 7);
    if (fromY === toY && fromM === toM) return fromM;
    return "all";
  }, [from, to]);

  function handleYearChange(year: string) {
    if (year === "all") {
      onFromChange("");
      onToChange("");
      return;
    }
    const mo = currentMonth !== "all" ? currentMonth : null;
    if (mo) {
      const lastDay = new Date(Number(year), Number(mo), 0).getDate();
      onFromChange(`${year}-${mo}-01`);
      onToChange(`${year}-${mo}-${String(lastDay).padStart(2, "0")}`);
    } else {
      onFromChange(`${year}-01-01`);
      onToChange(`${year}-12-31`);
    }
  }

  function handleMonthChange(month: string) {
    if (month === "all") {
      if (currentYear !== "all") {
        onFromChange(`${currentYear}-01-01`);
        onToChange(`${currentYear}-12-31`);
      } else {
        onFromChange("");
        onToChange("");
      }
      return;
    }
    const yr = currentYear !== "all" ? currentYear : String(new Date().getFullYear());
    const lastDay = new Date(Number(yr), Number(month), 0).getDate();
    onFromChange(`${yr}-${month}-01`);
    onToChange(`${yr}-${month}-${String(lastDay).padStart(2, "0")}`);
  }

  function applyPreset(preset: "all" | "today" | "yesterday" | "this-month" | "last-month" | "this-year") {
    const today = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    const todayISO = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;

    if (preset === "all") {
      onFromChange("");
      onToChange("");
    } else if (preset === "today") {
      onFromChange(todayISO);
      onToChange(todayISO);
    } else if (preset === "yesterday") {
      const y = new Date(today);
      y.setDate(y.getDate() - 1);
      const yISO = `${y.getFullYear()}-${pad(y.getMonth() + 1)}-${pad(y.getDate())}`;
      onFromChange(yISO);
      onToChange(yISO);
    } else if (preset === "this-month") {
      const yr = today.getFullYear();
      const mo = pad(today.getMonth() + 1);
      const lastDay = new Date(yr, today.getMonth() + 1, 0).getDate();
      onFromChange(`${yr}-${mo}-01`);
      onToChange(`${yr}-${mo}-${pad(lastDay)}`);
    } else if (preset === "last-month") {
      const lm = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      const yr = lm.getFullYear();
      const mo = pad(lm.getMonth() + 1);
      const lastDay = new Date(yr, lm.getMonth() + 1, 0).getDate();
      onFromChange(`${yr}-${mo}-01`);
      onToChange(`${yr}-${mo}-${pad(lastDay)}`);
    } else if (preset === "this-year") {
      const yr = today.getFullYear();
      onFromChange(`${yr}-01-01`);
      onToChange(`${yr}-12-31`);
    }
    setIsOpen(false);
  }

  function getButtonText() {
    if (!from && !to) return "All Dates";
    if (from && to) {
      if (from === to) return formatDisplayDate(from);
      return `${formatDisplayDate(from)} - ${formatDisplayDate(to)}`;
    }
    if (from) return `From ${formatDisplayDate(from)}`;
    if (to) return `Until ${formatDisplayDate(to)}`;
    return "Select Date";
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((value) => !value)}
        aria-expanded={isOpen}
        className={`flex w-full items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 transition hover:border-slate-300 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 cursor-pointer ${
          from || to ? "border-blue-300 bg-blue-50/40 text-blue-900" : ""
        }`}
      >
        <Calendar className={`h-4 w-4 shrink-0 ${from || to ? "text-blue-600" : "text-slate-400"}`} strokeWidth={2} />
        <span className="flex-1 truncate text-left">{getButtonText()}</span>
        <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" strokeWidth={2} />
      </button>

      {isOpen && (
        <div className="absolute left-0 z-30 mt-2 w-80 rounded-2xl border border-slate-100 bg-white p-4 shadow-xl">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Date &amp; Period Filter
              </span>
              {(from || to) && (
                <button
                  type="button"
                  onClick={() => applyPreset("all")}
                  className="text-[11px] font-semibold text-rose-600 hover:underline cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Quick Year & Month Selectors */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Year
                </label>
                <select
                  value={currentYear}
                  onChange={(e) => handleYearChange(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
                >
                  <option value="all">All Years</option>
                  <option value="2026">2026</option>
                  <option value="2025">2025</option>
                  <option value="2024">2024</option>
                  <option value="2023">2023</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Month
                </label>
                <select
                  value={currentMonth}
                  onChange={(e) => handleMonthChange(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
                >
                  <option value="all">All Months</option>
                  {MONTHS.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Quick Presets Grid */}
            <div>
              <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Quick Presets
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => applyPreset("today")}
                  className="rounded-lg border border-slate-200 bg-slate-50 py-1 text-center text-xs font-medium text-slate-700 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition cursor-pointer"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset("yesterday")}
                  className="rounded-lg border border-slate-200 bg-slate-50 py-1 text-center text-xs font-medium text-slate-700 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition cursor-pointer"
                >
                  Yesterday
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset("this-month")}
                  className="rounded-lg border border-slate-200 bg-slate-50 py-1 text-center text-xs font-medium text-slate-700 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition cursor-pointer"
                >
                  This Month
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset("last-month")}
                  className="rounded-lg border border-slate-200 bg-slate-50 py-1 text-center text-xs font-medium text-slate-700 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition cursor-pointer"
                >
                  Last Month
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset("this-year")}
                  className="rounded-lg border border-slate-200 bg-slate-50 py-1 text-center text-xs font-medium text-slate-700 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition cursor-pointer"
                >
                  This Year
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset("all")}
                  className="rounded-lg border border-slate-200 bg-slate-50 py-1 text-center text-xs font-medium text-slate-700 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition cursor-pointer"
                >
                  All Time
                </button>
              </div>
            </div>

            {/* Custom Exact Date Range */}
            <div className="border-t border-slate-100 pt-2">
              <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Custom Exact Dates
              </span>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="date-from" className="mb-1 block text-xs font-medium text-slate-500">
                    From
                  </label>
                  <input
                    id="date-from"
                    type="date"
                    value={from}
                    max={to || undefined}
                    onChange={(event) => onFromChange(event.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <div>
                  <label htmlFor="date-to" className="mb-1 block text-xs font-medium text-slate-500">
                    To
                  </label>
                  <input
                    id="date-to"
                    type="date"
                    value={to}
                    min={from || undefined}
                    onChange={(event) => onToChange(event.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 pt-2">
              <button
                type="button"
                onClick={() => {
                  onFromChange("");
                  onToChange("");
                  setIsOpen(false);
                }}
                className="text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700 cursor-pointer shadow-2xs"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
