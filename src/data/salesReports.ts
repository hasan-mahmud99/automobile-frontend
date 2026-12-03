import type { LucideIcon } from "lucide-react";
import { FileText, PieChart, ShoppingCart, Users } from "lucide-react";
import { getCustomerPriceTier, initialCustomers } from "@/data/customers";
import { dailyPerformance } from "@/data/dashboard";
import {
  getEffectiveDealerPrice,
  getEffectiveWholesalePrice,
  initialProducts,
  type ProductCategory,
} from "@/data/products";
import { formatCurrency, formatNumber } from "@/lib/currency";
import type { Trend } from "@/lib/trend";

export const totalSales = 435750;
export const totalOrders = 48;
export const avgOrderValue = Math.round(totalSales / totalOrders);
export const totalProfit = 128450;

export interface SalesReportStat {
  id: string;
  label: string;
  value: string;
  icon: LucideIcon;
  iconClassName: string;
  trend: Trend;
}

export const salesReportStats: SalesReportStat[] = [
  {
    id: "total-sales",
    label: "Total Sales",
    value: formatCurrency(totalSales),
    icon: ShoppingCart,
    iconClassName: "bg-blue-500 text-white",
    trend: { direction: "up", value: "+12%", sentiment: "good" },
  },
  {
    id: "total-orders",
    label: "Total Orders",
    value: formatNumber(totalOrders),
    icon: FileText,
    iconClassName: "bg-emerald-500 text-white",
    trend: { direction: "up", value: "+8%", sentiment: "good" },
  },
  {
    id: "avg-order-value",
    label: "Avg. Order Value",
    value: formatCurrency(avgOrderValue),
    icon: Users,
    iconClassName: "bg-violet-500 text-white",
    trend: { direction: "up", value: "+5%", sentiment: "good" },
  },
  {
    id: "total-profit",
    label: "Total Profit",
    value: formatCurrency(totalProfit),
    icon: PieChart,
    iconClassName: "bg-orange-500 text-white",
    trend: { direction: "up", value: "+15%", sentiment: "good" },
  },
];

export interface SalesTrendPoint {
  date: string;
  sales: number;
  profit: number;
}

export const salesTrend: SalesTrendPoint[] = dailyPerformance.slice(-7).map((entry) => ({
  date: entry.date,
  sales: entry.sales,
  profit: Math.round(entry.sales * 0.295),
}));

export interface SalesCategorySlice {
  category: string;
  value: number;
  percentage: number;
  colorHex: string;
}

export const salesByCategory: SalesCategorySlice[] = [
  { category: "Engine Parts", value: 143500, percentage: 33, colorHex: "#f59e0b" },
  { category: "Brake Parts", value: 87150, percentage: 20, colorHex: "#06b6d4" },
  { category: "Electrical Parts", value: 65363, percentage: 15, colorHex: "#f43f5e" },
  { category: "Body Parts", value: 43575, percentage: 10, colorHex: "#8b5cf6" },
  { category: "Others", value: 96162, percentage: 22, colorHex: "#64748b" },
];

export type SalesReportStatus = "Completed" | "Pending" | "Processing";

export const salesReportStatusOptions: SalesReportStatus[] = ["Completed", "Pending", "Processing"];

const statusCycle: SalesReportStatus[] = ["Completed", "Completed", "Pending", "Completed", "Processing"];

function formatReportDate(date: Date): string {
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export interface SalesReportRow {
  id: string;
  dateISO: string;
  date: string;
  invoiceNo: string;
  customerName: string;
  salesChannel?: "Retail" | "Wholesale" | "Dealer";
  productName: string;
  category: ProductCategory;
  quantity: number;
  unitPrice: number;
  total: number;
  status: SalesReportStatus;
}

export const totalSalesReportEntries = 48;

export const salesReportRows: SalesReportRow[] = Array.from({ length: totalSalesReportEntries }, (_, index) => {
  const product = initialProducts[index % initialProducts.length];
  const customer = initialCustomers[(index + 3) % initialCustomers.length];
  const tier = getCustomerPriceTier(customer.type, customer.group);
  const salesChannel: "Retail" | "Wholesale" | "Dealer" =
    tier === "dealer" ? "Dealer" : tier === "wholesale" ? "Wholesale" : "Retail";
  const dayOffset = index % 24;
  const date = new Date(2024, 10, 24 - dayOffset);
  const quantity =
    salesChannel === "Retail"
      ? 1 + ((index * 3 + 2) % 6)
      : 10 + ((index * 3 + 2) % 15);
  const unitPrice =
    salesChannel === "Dealer"
      ? getEffectiveDealerPrice(product)
      : salesChannel === "Wholesale"
      ? getEffectiveWholesalePrice(product)
      : product.sellingPrice;
  const invoiceNumber = 125 - index;

  return {
    id: `sr-${index + 1}`,
    dateISO: date.toISOString().slice(0, 10),
    date: formatReportDate(date),
    invoiceNo: `INV-2024-${String(invoiceNumber).padStart(5, "0")}`,
    customerName: customer.name,
    salesChannel,
    productName: product.name,
    category: product.category,
    quantity,
    unitPrice,
    total: quantity * unitPrice,
    status: statusCycle[index % statusCycle.length],
  };
});

export const defaultSalesReportDateFrom = "2024-11-01";
export const defaultSalesReportDateTo = new Date().toISOString().slice(0, 10);
