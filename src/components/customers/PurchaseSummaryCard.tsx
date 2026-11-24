import { Clock, CreditCard, FileText, ShoppingCart } from "lucide-react";
import PeriodSelect from "@/components/common/PeriodSelect";
import { formatCurrency } from "@/lib/currency";

interface PurchaseSummaryCardProps {
  totalPurchases: number;
  totalOrders: number;
  dueAmount: number;
  paidAmount: number;
}

const miniCards = [
  {
    id: "total-purchases",
    label: "Total Purchases",
    icon: ShoppingCart,
    className: "bg-blue-50 text-blue-600",
  },
  {
    id: "total-orders",
    label: "Total Orders",
    icon: FileText,
    className: "bg-emerald-50 text-emerald-600",
  },
  {
    id: "due",
    label: "Due",
    icon: Clock,
    className: "bg-amber-50 text-amber-600",
  },
  {
    id: "paid",
    label: "Paid",
    icon: CreditCard,
    className: "bg-rose-50 text-rose-600",
  },
] as const;

export default function PurchaseSummaryCard({
  totalPurchases,
  totalOrders,
  dueAmount,
  paidAmount,
}: PurchaseSummaryCardProps) {
  const values: Record<(typeof miniCards)[number]["id"], string> = {
    "total-purchases": formatCurrency(totalPurchases),
    "total-orders": String(totalOrders),
    due: formatCurrency(dueAmount),
    paid: formatCurrency(paidAmount),
  };

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-bold text-slate-900">Purchase Summary</h2>
        <PeriodSelect options={["Last 6 Months", "Last 3 Months", "Last 12 Months", "All Time"]} defaultValue="Last 6 Months" label="Purchase summary period" />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        {miniCards.map((card) => {
          const Icon = card.icon;

          return (
            <div key={card.id} className={`rounded-xl p-4 ${card.className}`}>
              <Icon className="h-5 w-5" strokeWidth={2} />
              <p className="mt-2 text-sm font-medium">{card.label}</p>
              <p className="text-lg font-bold">{values[card.id]}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
