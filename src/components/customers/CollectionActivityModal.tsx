"use client";

import { useMemo, useState } from "react";
import { X, Search, TrendingUp, CreditCard, Calendar } from "lucide-react";
import { formatCurrency } from "@/lib/currency";

interface CollectionActivityEntry {
  date: string;
  amount: number;
  ref: string;
}

interface CollectionActivityModalProps {
  isOpen: boolean;
  customerName: string;
  customerCode: string;
  entries: CollectionActivityEntry[];
  onClose: () => void;
}

export default function CollectionActivityModal({
  isOpen,
  customerName,
  customerCode,
  entries,
  onClose,
}: CollectionActivityModalProps) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (e) =>
        e.ref.toLowerCase().includes(q) ||
        e.date.toLowerCase().includes(q) ||
        e.amount.toString().includes(q)
    );
  }, [entries, search]);

  const totalCollected = useMemo(() => entries.reduce((s, e) => s + e.amount, 0), [entries]);
  const highestPayment = useMemo(() => Math.max(0, ...entries.map((e) => e.amount)), [entries]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 px-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white px-6 py-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Collection Activity</h2>
            <p className="mt-0.5 text-sm text-slate-500">
              {customerName}{" "}
              <span className="ml-1 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-500">
                {customerCode}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close"
          >
            <X className="h-4 w-4" strokeWidth={2.25} />
          </button>
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-3 divide-x divide-slate-100 border-b border-slate-100 bg-slate-50">
          <div className="flex flex-col items-center gap-0.5 py-4">
            <TrendingUp className="h-4 w-4 text-emerald-500" strokeWidth={2} />
            <p className="mt-1 text-xs text-slate-500">Total Collected</p>
            <p className="text-base font-bold text-emerald-600">{formatCurrency(totalCollected)}</p>
          </div>
          <div className="flex flex-col items-center gap-0.5 py-4">
            <CreditCard className="h-4 w-4 text-blue-500" strokeWidth={2} />
            <p className="mt-1 text-xs text-slate-500">Transactions</p>
            <p className="text-base font-bold text-slate-800">{entries.length}</p>
          </div>
          <div className="flex flex-col items-center gap-0.5 py-4">
            <Calendar className="h-4 w-4 text-violet-500" strokeWidth={2} />
            <p className="mt-1 text-xs text-slate-500">Highest Payment</p>
            <p className="text-base font-bold text-violet-600">{formatCurrency(highestPayment)}</p>
          </div>
        </div>

        {/* Search */}
        <div className="border-b border-slate-100 px-6 py-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by ref, date, or amount…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-4 text-sm text-slate-700 placeholder-slate-400 outline-none ring-0 transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        {/* Timeline list */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
                <CreditCard className="h-6 w-6 text-slate-400" />
              </span>
              <p className="text-sm font-medium text-slate-500">
                {search ? "No matching activity found." : "No collection activity yet."}
              </p>
            </div>
          ) : (
            <ol className="relative border-l-2 border-slate-100">
              {filtered.map((entry, idx) => (
                <li key={`${entry.ref}-${idx}`} className="mb-6 ml-5 last:mb-0">
                  <span className="absolute -left-[9px] flex h-4 w-4 items-center justify-center rounded-full border-2 border-emerald-400 bg-white">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  </span>
                  <div className="rounded-xl border border-slate-100 bg-slate-50/60 px-4 py-3 transition hover:border-emerald-200 hover:bg-white hover:shadow-sm">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-base font-bold text-emerald-600">{formatCurrency(entry.amount)}</p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          Payment received &bull;{" "}
                          <span className="font-mono text-slate-500">{entry.ref}</span>
                        </p>
                      </div>
                      <span className="shrink-0 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-100">
                        {entry.date}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 px-6 py-3">
          <p className="text-xs text-slate-400">
            Showing <strong className="text-slate-600">{filtered.length}</strong> of{" "}
            <strong className="text-slate-600">{entries.length}</strong> entries
          </p>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
