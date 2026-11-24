"use client";

import { useMemo } from "react";
import type { PurchaseOrderRecord } from "@/data/purchaseOrders";

interface PurchaseOrderPickerProps {
  purchaseOrders: PurchaseOrderRecord[];
  selectedPurchaseOrder: PurchaseOrderRecord;
  onSelect: (purchaseOrder: PurchaseOrderRecord) => void;
}

export default function PurchaseOrderPicker({
  purchaseOrders,
  selectedPurchaseOrder,
  onSelect,
}: PurchaseOrderPickerProps) {
  // Candidate orders formatted like the purchase received section (remaining items prioritized)
  const receivableOrders = useMemo(() => {
    return [...purchaseOrders]
      .filter((o) => o.status !== "Cancelled")
      .sort((a, b) => {
        const aOrdered = a.lines.reduce((s, l) => s + l.orderedQty, 0);
        const aReceived = a.lines.reduce((s, l) => s + (l.alreadyReceivedQty || 0), 0);
        const aRemaining = Math.max(0, aOrdered - aReceived);

        const bOrdered = b.lines.reduce((s, l) => s + l.orderedQty, 0);
        const bReceived = b.lines.reduce((s, l) => s + (l.alreadyReceivedQty || 0), 0);
        const bRemaining = Math.max(0, bOrdered - bReceived);

        if (aRemaining > 0 && bRemaining === 0) return -1;
        if (aRemaining === 0 && bRemaining > 0) return 1;
        return 0;
      });
  }, [purchaseOrders]);

  return (
    <div className="relative">
      <select
        id="po-select"
        value={selectedPurchaseOrder?.id || ""}
        onChange={(e) => {
          const target = purchaseOrders.find((p) => p.id === e.target.value);
          if (target) onSelect(target);
        }}
        aria-label="Select Purchase Order"
        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-800 shadow-2xs transition hover:border-slate-300 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 cursor-pointer"
      >
        {receivableOrders.map((po) => {
          const totalOrdered = po.lines.reduce((s, l) => s + l.orderedQty, 0);
          const totalPrevReceived = po.lines.reduce((s, l) => s + (l.alreadyReceivedQty || 0), 0);
          const totalRemaining = Math.max(0, totalOrdered - totalPrevReceived);

          return (
            <option key={po.id} value={po.id}>
              {po.poNo} — {po.supplierName} ({po.status} • {totalRemaining > 0 ? `${totalRemaining} items remaining` : "Completed"})
            </option>
          );
        })}
      </select>
    </div>
  );
}
