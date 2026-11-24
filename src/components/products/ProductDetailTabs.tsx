import { ArrowLeftRight, History, PackageMinus, PackagePlus, SlidersHorizontal } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type ProductDetailTab = "transaction-history" | "stock-in" | "stock-out" | "adjustments" | "transfers";

interface TabOption {
  id: ProductDetailTab;
  label: string;
  icon: LucideIcon;
}

const tabs: TabOption[] = [
  { id: "transaction-history", label: "Transaction History", icon: History },
  { id: "stock-in", label: "Stock In", icon: PackagePlus },
  { id: "stock-out", label: "Stock Out", icon: PackageMinus },
  { id: "adjustments", label: "Adjustments", icon: SlidersHorizontal },
  { id: "transfers", label: "Transfers", icon: ArrowLeftRight },
];

interface ProductDetailTabsProps {
  activeTab: ProductDetailTab;
  onTabChange: (tab: ProductDetailTab) => void;
}

export default function ProductDetailTabs({ activeTab, onTabChange }: ProductDetailTabsProps) {
  return (
    <div className="flex flex-wrap gap-2 overflow-x-auto rounded-2xl border border-slate-100 bg-white p-2 shadow-sm">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = tab.id === activeTab;

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
            aria-current={isActive ? "page" : undefined}
            className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              isActive ? "bg-blue-600 text-white shadow-sm shadow-blue-200" : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            <Icon className="h-4 w-4" strokeWidth={2} />
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
