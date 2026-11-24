"use client";

import { AlertTriangle, Ban, X } from "lucide-react";
import type { GoodsReceivedRecord } from "@/data/goodsReceived";
import { formatCurrency } from "@/lib/currency";

interface CancelGrnModalProps {
  record: GoodsReceivedRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirmCancel: (id: string) => void;
}

export default function CancelGrnModal({
  record,
  isOpen,
  onClose,
  onConfirmCancel,
}: CancelGrnModalProps) {
  if (!isOpen || !record) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="flex items-start justify-between">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 shadow-inner">
            <AlertTriangle className="h-6 w-6" strokeWidth={2} />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4">
          <h3 className="text-lg font-bold text-slate-900">Cancel Goods Received Note?</h3>
          <p className="mt-1 text-sm text-slate-500">
            Are you sure you want to cancel goods received note{" "}
            <strong className="font-mono font-semibold text-slate-800">{record.grnNo}</strong>? This will mark the record as cancelled.
          </p>

          <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50 p-3.5 text-xs space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-500">Purchase Order:</span>
              <span className="font-mono font-semibold text-blue-600">{record.poNo}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Supplier:</span>
              <span className="font-semibold text-slate-800">{record.supplierName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Received Items:</span>
              <span className="font-semibold text-slate-800">{record.itemsCount} items</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Total Value:</span>
              <span className="font-bold text-slate-900">{formatCurrency(record.totalValue)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Warehouse:</span>
              <span className="font-semibold text-slate-800">{record.warehouse}</span>
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          >
            Keep GRN
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirmCancel(record.id);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-rose-200 hover:bg-rose-700 active:scale-95"
          >
            <Ban className="h-4 w-4" />
            <span>Cancel GRN</span>
          </button>
        </div>
      </div>
    </div>
  );
}
