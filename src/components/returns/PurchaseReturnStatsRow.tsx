"use client";

import { CheckCircle2, FileCheck, Truck, Undo2 } from "lucide-react";
import StatCard from "@/components/common/StatCard";
import type { PurchaseReturnRecord } from "@/data/returns";
import { formatCurrency } from "@/lib/currency";

interface PurchaseReturnStatsRowProps {
  returns: PurchaseReturnRecord[];
  onFilterAll?: () => void;
  onFilterApproved?: () => void;
  onFilterPending?: () => void;
}

export default function PurchaseReturnStatsRow({
  returns,
  onFilterAll,
  onFilterApproved,
  onFilterPending,
}: PurchaseReturnStatsRowProps) {
  const totalDebit = returns.reduce((acc, r) => acc + r.totalDebitAmount, 0);
  const totalQty = returns.reduce(
    (acc, r) => acc + r.items.reduce((s, it) => s + it.returnQuantity, 0),
    0
  );

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        icon={Undo2}
        iconClassName="bg-amber-500 text-white"
        label="Total Debit Notes"
        value={formatCurrency(totalDebit)}
        caption={`${returns.length} return vouchers issued`}
        title="Click to view all debit notes"
        onClick={onFilterAll}
      />
      <StatCard
        icon={Truck}
        iconClassName="bg-blue-500 text-white"
        label="Returned Items"
        value={`${totalQty} pcs`}
        caption="Dispatched back to vendors"
        title="Click to view returned items"
        onClick={onFilterAll}
      />
      <StatCard
        icon={FileCheck}
        iconClassName="bg-emerald-500 text-white"
        label="Payables Adjusted"
        value={formatCurrency(totalDebit)}
        caption="Supplier balances reduced"
        title="Click to filter approved returns"
        onClick={onFilterApproved}
      />
      <StatCard
        icon={CheckCircle2}
        iconClassName="bg-indigo-500 text-white"
        label="Completed Rate"
        value="100%"
        caption="All verified with suppliers"
        title="Click to view completed debit notes"
        onClick={onFilterApproved}
      />
    </div>
  );
}
