import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  Boxes,
  Building2,
  CreditCard,
  Landmark,
  LayoutDashboard,
  Package,
  Settings2,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Users,
} from "lucide-react";

export interface FeatureHighlight {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  iconBgColor: string;
  iconColor: string;
  borderColor?: string;
  badge?: string;
}

export const erpModules: FeatureHighlight[] = [
  {
    id: "dashboard",
    title: "Dashboard",
    description: "Real-time metrics, analytics & daily sales overview.",
    icon: LayoutDashboard,
    iconBgColor: "bg-blue-100/80",
    iconColor: "text-blue-600",
    borderColor: "hover:border-blue-300",
  },
  {
    id: "sales",
    title: "Sales & POS",
    description: "Fast counter billing, invoice printing & customer receipts.",
    icon: ShoppingCart,
    iconBgColor: "bg-emerald-100/80",
    iconColor: "text-emerald-600",
    borderColor: "hover:border-emerald-300",
  },
  {
    id: "purchase",
    title: "Purchase",
    description: "Vendor orders, receiving shipments & stock-in records.",
    icon: ShoppingBag,
    iconBgColor: "bg-indigo-100/80",
    iconColor: "text-indigo-600",
    borderColor: "hover:border-indigo-300",
  },
  {
    id: "products",
    title: "Products",
    description: "Spare parts catalog, OEM codes, brands & barcodes.",
    icon: Boxes,
    iconBgColor: "bg-sky-100/80",
    iconColor: "text-sky-600",
    borderColor: "hover:border-sky-300",
  },
  {
    id: "inventory",
    title: "Inventory",
    description: "Live stock tracking, low stock alerts & warehouse bins.",
    icon: Package,
    iconBgColor: "bg-teal-100/80",
    iconColor: "text-teal-600",
    borderColor: "hover:border-teal-300",
  },
  {
    id: "customers",
    title: "Customers",
    description: "Client profiles, credit dues & instant transaction logs.",
    icon: Users,
    iconBgColor: "bg-amber-100/80",
    iconColor: "text-amber-600",
    borderColor: "hover:border-amber-300",
  },
  {
    id: "suppliers",
    title: "Suppliers",
    description: "Supplier profiles, payables & shipment histories.",
    icon: Building2,
    iconBgColor: "bg-purple-100/80",
    iconColor: "text-purple-600",
    borderColor: "hover:border-purple-300",
  },
  {
    id: "accounts",
    title: "Accounts",
    description: "Double-entry bookkeeping, cash & bank ledger balances.",
    icon: Landmark,
    iconBgColor: "bg-cyan-100/80",
    iconColor: "text-cyan-600",
    borderColor: "hover:border-cyan-300",
  },
  {
    id: "expenses",
    title: "Expenses",
    description: "Daily shop expenditures, utility bills & petty cash.",
    icon: CreditCard,
    iconBgColor: "bg-rose-100/80",
    iconColor: "text-rose-600",
    borderColor: "hover:border-rose-300",
  },
  {
    id: "reports",
    title: "Reports",
    description: "Profit & loss, sales summary & stock valuation reports.",
    icon: BarChart3,
    iconBgColor: "bg-violet-100/80",
    iconColor: "text-violet-600",
    borderColor: "hover:border-violet-300",
  },
  {
    id: "users-roles",
    title: "Users & Roles",
    description: "Granular access control, salesman & manager rights.",
    icon: ShieldCheck,
    iconBgColor: "bg-blue-100/80",
    iconColor: "text-blue-700",
    borderColor: "hover:border-blue-300",
  },
  {
    id: "settings",
    title: "Settings",
    description: "Company details, invoice layout & system setup.",
    icon: Settings2,
    iconBgColor: "bg-slate-200/80",
    iconColor: "text-slate-700",
    borderColor: "hover:border-slate-400",
  },
];



