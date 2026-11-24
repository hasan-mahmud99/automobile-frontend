import type { LucideIcon } from "lucide-react";
import { FileText, ShoppingCart, Users, Wallet } from "lucide-react";
import { dailyPerformance } from "@/data/dashboard";
import { supplierByProductId } from "@/data/productDetails";
import { initialProducts, type ProductCategory } from "@/data/products";
import { formatCurrency, formatNumber } from "@/lib/currency";
import type { Trend } from "@/lib/trend";

export const totalPurchase = 582300;
export const totalPurchaseOrders = 52;
export const avgPurchaseValue = Math.round(totalPurchase / totalPurchaseOrders);
export const pendingPayable = 145800;

export interface PurchaseReportStat {
  id: string;
  label: string;
  value: string;
  icon: LucideIcon;
  iconClassName: string;
  trend: Trend;
}

export const purchaseReportStats: PurchaseReportStat[] = [
  {
    id: "total-purchase",
    label: "Total Purchase",
    value: formatCurrency(totalPurchase),
    icon: ShoppingCart,
    iconClassName: "bg-blue-500 text-white",
    trend: { direction: "up", value: "+14%", sentiment: "good" },
  },
  {
    id: "total-purchase-orders",
    label: "Total Purchase Orders",
    value: formatNumber(totalPurchaseOrders),
    icon: FileText,
    iconClassName: "bg-emerald-500 text-white",
    trend: { direction: "up", value: "+8%", sentiment: "good" },
  },
  {
    id: "avg-purchase-value",
    label: "Avg. Purchase Value",
    value: formatCurrency(avgPurchaseValue),
    icon: Users,
    iconClassName: "bg-violet-500 text-white",
    trend: { direction: "up", value: "+6%", sentiment: "good" },
  },
  {
    id: "pending-payable",
    label: "Pending Payable",
    value: formatCurrency(pendingPayable),
    icon: Wallet,
    iconClassName: "bg-orange-500 text-white",
    trend: { direction: "up", value: "+18%", sentiment: "bad" },
  },
];

export interface PurchaseTrendPoint {
  date: string;
  purchase: number;
  payable: number;
}

export const purchaseTrend: PurchaseTrendPoint[] = dailyPerformance.slice(-7).map((entry) => ({
  date: entry.date,
  purchase: entry.purchase,
  payable: Math.round(entry.purchase * 0.25),
}));

export interface PurchaseCategorySlice {
  category: string;
  value: number;
  percentage: number;
  colorHex: string;
}

export const purchaseByCategory: PurchaseCategorySlice[] = [
  { category: "Engine Parts", value: 163040, percentage: 28, colorHex: "#f59e0b" },
  { category: "Brake Parts", value: 127060, percentage: 22, colorHex: "#06b6d4" },
  { category: "Electrical Parts", value: 104814, percentage: 18, colorHex: "#f43f5e" },
  { category: "Lubricants", value: 69876, percentage: 12, colorHex: "#6366f1" },
  { category: "Body Parts", value: 58230, percentage: 10, colorHex: "#8b5cf6" },
  { category: "Others", value: 59280, percentage: 10, colorHex: "#64748b" },
];

export type PurchaseReportStatus = "Received" | "Pending" | "Processing" | "Completed";

export const purchaseReportStatusOptions: PurchaseReportStatus[] = ["Received", "Pending", "Processing", "Completed"];

const statusCycle: PurchaseReportStatus[] = ["Received", "Completed", "Pending", "Received", "Processing"];

function formatReportDate(date: Date): string {
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export interface PurchaseReportRow {
  id: string;
  dateISO: string;
  date: string;
  billNo: string;
  supplierName: string;
  productName: string;
  category: ProductCategory;
  quantity: number;
  unitPrice: number;
  total: number;
  status: PurchaseReportStatus;
}

export const totalPurchaseReportEntries = totalPurchaseOrders;

export const purchaseReportRows: PurchaseReportRow[] = Array.from({ length: totalPurchaseReportEntries }, (_, index) => {
  const product = initialProducts[index % initialProducts.length];
  const dayOffset = index % 24;
  const date = new Date(2024, 10, 24 - dayOffset);
  const quantity = 3 + ((index * 2 + 5) % 20);
  const unitPrice = product.purchasePrice;
  const billNumber = totalPurchaseOrders - index;

  return {
    id: `pr-${index + 1}`,
    dateISO: date.toISOString().slice(0, 10),
    date: formatReportDate(date),
    billNo: `PUR-2024-${String(billNumber).padStart(4, "0")}`,
    supplierName: supplierByProductId[product.id] ?? "RFL Auto Parts",
    productName: product.name,
    category: product.category,
    quantity,
    unitPrice,
    total: quantity * unitPrice,
    status: statusCycle[index % statusCycle.length],
  };
});

export const defaultPurchaseReportDateFrom = "2024-11-01";
export const defaultPurchaseReportDateTo = "2024-11-24";
