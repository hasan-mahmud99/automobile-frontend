import type { LucideIcon } from "lucide-react";
import {
  AlertTriangle,
  Box,
  ShoppingBag,
  ShoppingCart,
  TrendingUp,
  Truck,
  Users,
  Wallet,
} from "lucide-react";
import { formatCurrency } from "@/lib/currency";
import type { Trend } from "@/lib/trend";

export interface PrimaryStat {
  id: string;
  label: string;
  value: string;
  icon: LucideIcon;
  iconClassName: string;
  trend: Trend;
  href?: string;
  title?: string;
}

export const primaryStats: PrimaryStat[] = [
  {
    id: "todays-sales",
    label: "Today's Sales",
    value: formatCurrency(12450),
    icon: ShoppingCart,
    iconClassName: "bg-emerald-500 text-white",
    trend: { direction: "up", value: "+12%", sentiment: "good" },
    href: "/sales",
    title: "Click to view Sales Invoices",
  },
  {
    id: "todays-purchase",
    label: "Today's Purchase",
    value: formatCurrency(8200),
    icon: ShoppingBag,
    iconClassName: "bg-blue-500 text-white",
    trend: { direction: "down", value: "-5%", sentiment: "good" },
    href: "/purchase",
    title: "Click to view Purchase Orders",
  },
  {
    id: "todays-expenses",
    label: "Today's Expenses",
    value: formatCurrency(1380),
    icon: Wallet,
    iconClassName: "bg-rose-500 text-white",
    trend: { direction: "up", value: "+8%", sentiment: "bad" },
    href: "/expenses",
    title: "Click to view Expenses",
  },
  {
    id: "todays-profit",
    label: "Today's Profit",
    value: formatCurrency(3870),
    icon: TrendingUp,
    iconClassName: "bg-violet-500 text-white",
    trend: { direction: "up", value: "+18%", sentiment: "good" },
    href: "/reports/profit-loss",
    title: "Click to view Profit & Loss Report",
  },
];

export interface SecondaryStat {
  id: string;
  label: string;
  value: string;
  icon: LucideIcon;
  iconClassName: string;
  href?: string;
  title?: string;
}

export const secondaryStats: SecondaryStat[] = [
  {
    id: "total-products",
    label: "Total Products",
    value: "1,250",
    icon: Box,
    iconClassName: "bg-blue-100 text-blue-600",
    href: "/inventory",
    title: "Click to view Products & Inventory",
  },
  {
    id: "low-stock-products",
    label: "Low Stock Products",
    value: "28",
    icon: AlertTriangle,
    iconClassName: "bg-rose-100 text-rose-600",
    href: "/inventory/low-stock-alert",
    title: "Click to view Low Stock Alerts",
  },
  {
    id: "total-customers",
    label: "Total Customers",
    value: "320",
    icon: Users,
    iconClassName: "bg-violet-100 text-violet-600",
    href: "/customers",
    title: "Click to view Customers Directory",
  },
  {
    id: "total-suppliers",
    label: "Total Suppliers",
    value: "85",
    icon: Truck,
    iconClassName: "bg-blue-100 text-blue-600",
    href: "/suppliers",
    title: "Click to view Suppliers Directory",
  },
  {
    id: "cash-balance",
    label: "Cash Balance",
    value: formatCurrency(45620),
    icon: Wallet,
    iconClassName: "bg-emerald-100 text-emerald-600",
    href: "/accounts",
    title: "Click to view Accounts & Cash Ledger",
  },
];

export interface DailyPerformance {
  date: string;
  sales: number;
  purchase: number;
}

export const dailyPerformance: DailyPerformance[] = [
  { date: "Nov 01", sales: 15200, purchase: 8400 },
  { date: "Nov 02", sales: 12800, purchase: 9100 },
  { date: "Nov 03", sales: 9600, purchase: 6200 },
  { date: "Nov 04", sales: 18400, purchase: 11200 },
  { date: "Nov 05", sales: 14300, purchase: 7800 },
  { date: "Nov 06", sales: 11200, purchase: 9600 },
  { date: "Nov 07", sales: 16800, purchase: 12400 },
  { date: "Nov 08", sales: 13400, purchase: 8900 },
  { date: "Nov 09", sales: 20600, purchase: 14200 },
  { date: "Nov 10", sales: 17200, purchase: 10800 },
  { date: "Nov 11", sales: 14800, purchase: 9400 },
  { date: "Nov 12", sales: 19200, purchase: 13600 },
  { date: "Nov 13", sales: 16400, purchase: 11800 },
  { date: "Nov 14", sales: 13800, purchase: 8600 },
  { date: "Nov 15", sales: 21400, purchase: 15200 },
  { date: "Nov 16", sales: 18600, purchase: 12200 },
  { date: "Nov 17", sales: 15600, purchase: 10400 },
  { date: "Nov 18", sales: 24800, purchase: 16800 },
  { date: "Nov 19", sales: 28400, purchase: 19600 },
  { date: "Nov 20", sales: 34200, purchase: 23800 },
  { date: "Nov 21", sales: 29600, purchase: 20400 },
  { date: "Nov 22", sales: 25200, purchase: 17600 },
  { date: "Nov 23", sales: 31800, purchase: 22200 },
  { date: "Nov 24", sales: 20400, purchase: 18200 },
];

export interface StockCategory {
  id: string;
  label: string;
  percentage: number;
  colorClassName: string;
  colorHex: string;
}

export const stockCategories: StockCategory[] = [
  { id: "bike-parts", label: "Bike Parts", percentage: 35, colorClassName: "bg-blue-600", colorHex: "#2563eb" },
  {
    id: "automobile-parts",
    label: "Automobile Parts",
    percentage: 28,
    colorClassName: "bg-emerald-500",
    colorHex: "#10b981",
  },
  { id: "engine-parts", label: "Engine Parts", percentage: 12, colorClassName: "bg-amber-400", colorHex: "#fbbf24" },
  { id: "electrical-parts", label: "Electrical Parts", percentage: 10, colorClassName: "bg-rose-500", colorHex: "#f43f5e" },
  { id: "body-parts", label: "Body Parts", percentage: 8, colorClassName: "bg-violet-500", colorHex: "#8b5cf6" },
  { id: "lubricants", label: "Lubricants", percentage: 5, colorClassName: "bg-indigo-800", colorHex: "#3730a3" },
  { id: "accessories", label: "Accessories", percentage: 2, colorClassName: "bg-slate-300", colorHex: "#cbd5e1" },
];

export const totalStockProducts = "1,250";

export type OrderStatus = "Paid" | "Due" | "Partial";

export interface RecentSale {
  id: string;
  serial: number;
  invoiceNo: string;
  customer: string;
  items: number;
  total: string;
  status: OrderStatus;
}

export const recentSales: RecentSale[] = [
  { id: "s1", serial: 1, invoiceNo: "SL-000125", customer: "Rahim Autos", items: 3, total: formatCurrency(2450), status: "Paid" },
  { id: "s2", serial: 2, invoiceNo: "SL-000124", customer: "Karim Bike Parts", items: 5, total: formatCurrency(3200), status: "Paid" },
  { id: "s3", serial: 3, invoiceNo: "SL-000123", customer: "Walk-in Customer", items: 2, total: formatCurrency(1180), status: "Paid" },
  { id: "s4", serial: 4, invoiceNo: "SL-000122", customer: "Sohan Motors", items: 4, total: formatCurrency(2960), status: "Due" },
  { id: "s5", serial: 5, invoiceNo: "SL-000121", customer: "Mizan Auto", items: 1, total: formatCurrency(850), status: "Paid" },
];

export interface RecentPurchase {
  id: string;
  serial: number;
  billNo: string;
  supplier: string;
  items: number;
  total: string;
  status: OrderStatus;
}

export const recentPurchases: RecentPurchase[] = [
  { id: "p1", serial: 1, billNo: "PR-000058", supplier: "RFL Auto Parts", items: 10, total: formatCurrency(8200), status: "Paid" },
  { id: "p2", serial: 2, billNo: "PR-000057", supplier: "Yamaha Distributor", items: 15, total: formatCurrency(12500), status: "Due" },
  { id: "p3", serial: 3, billNo: "PR-000056", supplier: "S.K. Traders", items: 8, total: formatCurrency(6800), status: "Paid" },
  { id: "p4", serial: 4, billNo: "PR-000055", supplier: "Honda Parts BD", items: 12, total: formatCurrency(9400), status: "Paid" },
  { id: "p5", serial: 5, billNo: "PR-000054", supplier: "Amin Corporation", items: 6, total: formatCurrency(4200), status: "Due" },
];
