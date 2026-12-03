import { ShieldCheck } from "lucide-react";
import CustomerPicker from "@/components/pos/CustomerPicker";
import type { PriceTier } from "@/data/customers";
import type { Customer } from "@/data/pos";

interface PosPageHeaderProps {
  customers: Customer[];
  customerId: string;
  onSelectCustomer: (customerId: string) => void;
  onAddNewCustomerClick: (initialQuery?: string) => void;
  onQuickAddCustomer?: (name: string) => void;
  priceTier: PriceTier;
  onPriceTierChange: (tier: PriceTier) => void;
  managerOverride: boolean;
  onRequestManagerUnlock: () => void;
}

export default function PosPageHeader({
  customers,
  customerId,
  onSelectCustomer,
  onAddNewCustomerClick,
  onQuickAddCustomer,
  priceTier,
  onPriceTierChange,
  managerOverride,
  onRequestManagerUnlock,
}: PosPageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">POS - New Sale</h1>
          <p className="mt-1 text-sm text-slate-500">
            Unified Retail, Wholesale & Dealer billing with real-time stock sync.
          </p>
        </div>

        {/* Sales Channel / Pricing Tier Switcher */}
        <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-2xs">
          {(
            [
              { id: "retail", label: "Retail" },
              { id: "wholesale", label: "Wholesale" },
              { id: "dealer", label: "Dealer" },
            ] as const
          ).map((tier) => (
            <button
              key={tier.id}
              type="button"
              onClick={() => onPriceTierChange(tier.id)}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                priceTier === tier.id
                  ? tier.id === "dealer"
                    ? "bg-violet-600 text-white shadow-xs"
                    : tier.id === "wholesale"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "bg-emerald-600 text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {tier.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onRequestManagerUnlock}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
            managerOverride
              ? "border-amber-300 bg-amber-50 text-amber-800"
              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          }`}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          {managerOverride ? "Manager Override Active" : "Manager Unlock"}
        </button>
      </div>

      <CustomerPicker
        customers={customers}
        customerId={customerId}
        onSelect={onSelectCustomer}
        onAddNewClick={onAddNewCustomerClick}
        onQuickAddCustomer={onQuickAddCustomer}
      />
    </div>
  );
}
