import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  FileText,
  Home,
  Layers,
  Package,
  Settings,
  ShoppingBag,
  ShoppingCart,
  Truck,
  User,
  UserCog,
  Wallet,
} from "lucide-react";

export interface NavChild {
  id: string;
  label: string;
  href?: string;
}

export interface NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  href?: string;
  children?: NavChild[];
}

export const navItems: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: Home, href: "/dashboard" },
  {
    id: "sales",
    label: "Sales",
    icon: ShoppingCart,
    children: [
      { id: "sales-pos-new", label: "POS (New Sale)", href: "/pos" },
      { id: "sales-list", label: "Sales List", href: "/sales" },
      { id: "sales-return", label: "Sales Return", href: "/sales/returns" },
    ],
  },
  {
    id: "purchase",
    label: "Purchase",
    icon: ShoppingBag,
    children: [
      { id: "purchase-create", label: "Create Purchase Order", href: "/purchase" },
      { id: "purchase-orders", label: "Purchase Orders", href: "/purchase/orders" },
      { id: "purchase-goods-received", label: "Goods Received", href: "/purchase/goods-received" },
      { id: "purchase-returns", label: "Purchase Returns", href: "/purchase/returns" },
      { id: "purchase-supplier-bills", label: "Supplier Bills", href: "/purchase/supplier-bills" },
    ],
  },
  {
    id: "products",
    label: "Products",
    icon: Package,
    children: [
      { id: "products-management", label: "Product Management", href: "/products" },
      { id: "products-categories", label: "Product Categories", href: "/products/categories" },
      { id: "products-brands", label: "Brands", href: "/products/brands" },
      { id: "products-low-stock", label: "Low Stock Products", href: "/inventory/low-stock-alert" },
      { id: "products-reports", label: "Product Reports", href: "/inventory/reports" },
    ],
  },
  {
    id: "inventory",
    label: "Inventory",
    icon: Layers,
    children: [
      { id: "inventory-stock-management", label: "Stock Management", href: "/inventory" },
      { id: "inventory-stock-in", label: "Stock In", href: "/inventory/stock-in" },
      { id: "inventory-stock-out", label: "Stock Out", href: "/inventory/stock-out" },
      { id: "inventory-stock-adjustment", label: "Stock Adjustment", href: "/inventory/stock-adjustment" },
      { id: "inventory-stock-transfer", label: "Stock Transfer", href: "/inventory/stock-transfer" },
      { id: "inventory-low-stock-alert", label: "Low Stock Alert", href: "/inventory/low-stock-alert" },
      { id: "inventory-reports", label: "Inventory Reports", href: "/inventory/reports" },
    ],
  },
  {
    id: "customers",
    label: "Customers",
    icon: User,
    children: [
      { id: "customers-management", label: "Customer Management", href: "/customers" },
      { id: "customers-receivables", label: "Receivables (Due)", href: "/customers/receivables" },
    ],
  },
  {
    id: "suppliers",
    label: "Suppliers",
    icon: Truck,
    children: [
      { id: "suppliers-management", label: "Supplier Management", href: "/suppliers" },
      { id: "suppliers-pending-payments", label: "Pending Payments (Due)", href: "/suppliers/pending-payments" },
    ],
  },
  {
    id: "accounts",
    label: "Accounts",
    icon: FileText,
    children: [
      { id: "accounts-overview", label: "Overview", href: "/accounts" },
      { id: "accounts-payments", label: "Cash Book", href: "/accounts/payments" },
      { id: "accounts-ledger", label: "General Ledger", href: "/accounts/ledger" },
    ],
  },
  { id: "expenses", label: "Expenses", icon: Wallet, href: "/expenses" },
  {
    id: "reports",
    label: "Reports",
    icon: BarChart3,
    children: [
      { id: "reports-sales", label: "Sales Report", href: "/reports/sales" },
      { id: "reports-purchase", label: "Purchase Report", href: "/reports/purchase" },
      { id: "reports-inventory", label: "Inventory Report", href: "/inventory/reports" },
      { id: "reports-profit-loss", label: "Profit & Loss", href: "/reports/profit-loss" },
    ],
  },
  { id: "users", label: "Users & Roles", icon: UserCog, href: "/users" },
  { id: "settings", label: "Settings", icon: Settings, href: "/settings" },
];
