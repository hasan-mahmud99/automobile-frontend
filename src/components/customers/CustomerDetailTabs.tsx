import { CreditCard, FileClock, FileText, LayoutGrid, ShoppingCart } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type CustomerDetailTab = "overview" | "purchase-history" | "due-invoices" | "payments" | "notes";

interface TabOption {
  id: CustomerDetailTab;
  label: string;
  icon: LucideIcon;
}

const tabs: TabOption[] = [
  { id: "overview", label: "Overview", icon: LayoutGrid },
  { id: "purchase-history", label: "Purchase History", icon: ShoppingCart },
  { id: "due-invoices", label: "Due Invoices", icon: FileText },
  { id: "payments", label: "Payments", icon: CreditCard },
  { id: "notes", label: "Notes", icon: FileClock },
];

interface CustomerDetailTabsProps {
  activeTab: CustomerDetailTab;
  onTabChange: (tab: CustomerDetailTab) => void;
}

export default function CustomerDetailTabs({ activeTab, onTabChange }: CustomerDetailTabsProps) {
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
