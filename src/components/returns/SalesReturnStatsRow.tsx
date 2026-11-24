"use client";

import { CheckCircle2, RotateCcw, ShieldAlert, Wallet } from "lucide-react";
import StatCard from "@/components/common/StatCard";
import type { SalesReturnRecord } from "@/data/returns";
import { formatCurrency } from "@/lib/currency";

interface SalesReturnStatsRowProps {
  returns: SalesReturnRecord[];
  onFilterAll?: () => void;
  onFilterRestocked?: () => void;
  onFilterDamaged?: () => void;
  onFilterDueDeductions?: () => void;
}

export default function SalesReturnStatsRow({
  returns,
  onFilterAll,
  onFilterRestocked,
  onFilterDamaged,
  onFilterDueDeductions,
}: SalesReturnStatsRowProps) {
  const totalValue = returns.reduce((acc, r) => acc + r.totalRefundAmount, 0);
  const totalItemsCount = returns.reduce(
    (acc, r) => acc + r.items.reduce((s, it) => s + it.returnQuantity, 0),
    0
  );
  const restockedCount = returns
    .filter((r) => r.restocked)
    .reduce((acc, r) => acc + r.items.reduce((s, it) => s + it.returnQuantity, 0), 0);

  const quarantinedCount = totalItemsCount - restockedCount;

  const dueDeductionsTotal = returns
    .filter((r) => r.settlementType === "Due Deduction")
    .reduce((acc, r) => acc + r.totalRefundAmount, 0);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        icon={RotateCcw}
        iconClassName="bg-rose-500 text-white"
        label="Total Sales Returns"
        value={formatCurrency(totalValue)}
        caption={`${returns.length} vouchers • Net sales auto-adjusted`}
        title="Click to view all sales return vouchers"
        onClick={onFilterAll}
      />
      <StatCard
        icon={CheckCircle2}
        iconClassName="bg-emerald-500 text-white"
        label="Restocked (Sellable)"
        value={`${restockedCount} pcs`}
        caption="Restored into Main Warehouse stock"
        title="Click to view restocked approved returns"
        onClick={onFilterRestocked}
      />
      <StatCard
        icon={ShieldAlert}
        iconClassName="bg-amber-500 text-white"
        label="Damaged / Quarantine"
        value={`${quarantinedCount} pcs`}
        caption="Isolated • Not available for sale"
        title="Click to view damaged/quarantine returns"
        onClick={onFilterDamaged}
      />
      <StatCard
        icon={Wallet}
        iconClassName="bg-purple-500 text-white"
        label="Customer Due Deductions"
        value={formatCurrency(dueDeductionsTotal)}
        caption="Outstanding receivable balances adjusted"
        title="Click to filter returns settled by customer due deduction"
        onClick={onFilterDueDeductions}
      />
    </div>
  );
}
