"use client";

import { Box, CheckCircle2, Eye, Package, Tag, X } from "lucide-react";
import type { StockInReceiveLine } from "@/data/stockIn";
import { formatCurrency, formatNumber } from "@/lib/currency";

interface StockInLineDetailsModalProps {
  line: StockInReceiveLine | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function StockInLineDetailsModal({
  line,
  isOpen,
  onClose,
}: StockInLineDetailsModalProps) {
  if (!isOpen || !line) return null;

  const Icon = typeof line.icon === "function" || typeof line.icon === "object" ? line.icon : Box;
  const lineTotal = line.receiveQty * line.unitCost;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Details for ${line.name}`}
        className="relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl animate-in fade-in"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${line.iconClassName}`}>
              <Icon className="h-5 w-5" strokeWidth={1.75} />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">Received Item Details</h2>
              <p className="text-xs text-slate-500 font-mono">{line.code}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Part Description
            </span>
            <p className="text-base font-extrabold text-slate-900">{line.name}</p>
            <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
              <span className="font-mono bg-white border border-slate-200 px-1.5 py-0.5 rounded font-bold text-slate-700">
                {line.code}
              </span>
              <span>•</span>
              <span className="font-semibold text-emerald-700">Active PO Receiving Item</span>
            </div>
          </div>

          {/* Quantities grid */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-slate-100 bg-white p-3 text-center">
              <span className="text-[11px] font-medium text-slate-400 block">Ordered</span>
              <span className="text-sm font-bold text-slate-700 mt-0.5 block">
                {formatNumber(line.orderedQty)}
              </span>
            </div>
            <div className="rounded-xl border border-slate-100 bg-white p-3 text-center">
              <span className="text-[11px] font-medium text-slate-400 block">Already Rcvd</span>
              <span className="text-sm font-bold text-slate-500 mt-0.5 block">
                {formatNumber(line.alreadyReceivedQty)}
              </span>
            </div>
            <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-3 text-center">
              <span className="text-[11px] font-semibold text-emerald-600 block">Receiving Now</span>
              <span className="text-base font-extrabold text-emerald-700 mt-0.5 block">
                +{formatNumber(line.receiveQty)}
              </span>
            </div>
          </div>

          {/* Pricing grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-100 bg-white p-3.5">
              <span className="text-[11px] font-medium text-slate-400 block uppercase">
                Unit Purchase Cost
              </span>
              <span className="text-sm font-bold text-slate-800 mt-1 block">
                {formatCurrency(line.unitCost)}
              </span>
            </div>
            <div className="rounded-xl border border-slate-100 bg-white p-3.5">
              <span className="text-[11px] font-medium text-slate-400 block uppercase">
                Line Subtotal
              </span>
              <span className="text-sm font-bold text-blue-600 mt-1 block">
                {formatCurrency(lineTotal)}
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end border-t border-slate-100 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-slate-800 cursor-pointer transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
