"use client";

import { CreditCard, DollarSign, UserCheck, Wallet } from "lucide-react";
import StatCard from "@/components/common/StatCard";
import type { ExpenseRecord } from "@/data/expenses";
import { formatCurrency } from "@/lib/currency";

interface ExpensesStatsRowProps {
  expenses: ExpenseRecord[];
  onBusinessClick?: () => void;
  onPersonalClick?: () => void;
  onCashClick?: () => void;
  onDigitalClick?: () => void;
}

export default function ExpensesStatsRow({
  expenses,
  onBusinessClick,
  onPersonalClick,
  onCashClick,
  onDigitalClick,
}: ExpensesStatsRowProps) {
  const businessExpenses = expenses.filter(
    (e) => e.expenseType !== "Owner Drawing / Personal" && e.category !== "Owner Personal Drawing"
  );
  const totalBusiness = businessExpenses.reduce((acc, e) => acc + e.amount, 0);

  const personalDrawings = expenses.filter(
    (e) => e.expenseType === "Owner Drawing / Personal" || e.category === "Owner Personal Drawing"
  );
  const totalPersonal = personalDrawings.reduce((acc, e) => acc + e.amount, 0);

  const cashTotal = expenses
    .filter((e) => e.paymentMethod === "Cash")
    .reduce((acc, e) => acc + e.amount, 0);
  const digitalTotal = expenses
    .filter((e) => e.paymentMethod !== "Cash")
    .reduce((acc, e) => acc + e.amount, 0);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        icon={Wallet}
        iconClassName="bg-rose-500 text-white"
        label="Business Operating Overhead"
        value={formatCurrency(totalBusiness)}
        caption={`${businessExpenses.length} operational expense vouchers`}
        onClick={onBusinessClick}
        title="Click to view all business operating overhead"
      />
      <StatCard
        icon={UserCheck}
        iconClassName="bg-purple-500 text-white"
        label="Owner Personal Drawings"
        value={formatCurrency(totalPersonal)}
        caption={`${personalDrawings.length} personal withdrawals (Not in P&L)`}
        onClick={onPersonalClick}
        title="Click to filter by Owner Personal Drawings"
      />
      <StatCard
        icon={DollarSign}
        iconClassName="bg-amber-500 text-white"
        label="Cash Drawer Outflow"
        value={formatCurrency(cashTotal)}
        caption="Direct cash paid from drawer"
        onClick={onCashClick}
        title="Click to filter by Cash Drawer Outflows"
      />
      <StatCard
        icon={CreditCard}
        iconClassName="bg-blue-500 text-white"
        label="Bank & Digital Outflows"
        value={formatCurrency(digitalTotal)}
        caption="bKash, Nagad & Bank payments"
        onClick={onDigitalClick}
        title="Click to filter by Bank & Digital payments"
      />
    </div>
  );
}
