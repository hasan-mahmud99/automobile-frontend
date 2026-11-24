"use client";

import { ArrowDownLeft, ArrowUpRight, Building2, Wallet } from "lucide-react";
import StatCard from "@/components/common/StatCard";
import type { AccountBalance, CashTransaction } from "@/data/accounts";
import { formatCurrency } from "@/lib/currency";

interface AccountsStatsRowProps {
  balances: AccountBalance[];
  transactions: CashTransaction[];
  onLiquidFundsClick?: () => void;
  onInflowsClick?: () => void;
  onOutflowsClick?: () => void;
  onNetCashClick?: () => void;
}

export default function AccountsStatsRow({
  balances,
  transactions,
  onLiquidFundsClick,
  onInflowsClick,
  onOutflowsClick,
  onNetCashClick,
}: AccountsStatsRowProps) {
  const totalLiquidCash = balances.reduce((acc, b) => acc + b.balance, 0);
  const totalInflows = transactions
    .filter((t) => t.type === "Inflow")
    .reduce((acc, t) => acc + t.amount, 0);
  const totalOutflows = transactions
    .filter((t) => t.type === "Outflow")
    .reduce((acc, t) => acc + t.amount, 0);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        icon={Wallet}
        iconClassName="bg-emerald-500 text-white"
        label="Total Liquid Funds"
        value={formatCurrency(totalLiquidCash)}
        caption="Cash in hand + bank + mobile wallets"
        onClick={onLiquidFundsClick}
        title="Click to view all account balances"
      />
      <StatCard
        icon={ArrowDownLeft}
        iconClassName="bg-blue-500 text-white"
        label="Total Inflows (This Period)"
        value={formatCurrency(totalInflows)}
        caption="Sales + due collections"
        onClick={onInflowsClick}
        title="Click to filter by Inflow transactions"
      />
      <StatCard
        icon={ArrowUpRight}
        iconClassName="bg-rose-500 text-white"
        label="Total Outflows (This Period)"
        value={formatCurrency(totalOutflows)}
        caption="Supplier bills + store overheads"
        onClick={onOutflowsClick}
        title="Click to filter by Outflow transactions"
      />
      <StatCard
        icon={Building2}
        iconClassName="bg-violet-500 text-white"
        label="Net Cash Movement"
        value={formatCurrency(totalInflows - totalOutflows)}
        caption="Positive operational cashflow"
        onClick={onNetCashClick}
        title="Click to view all cash movements"
      />
    </div>
  );
}
