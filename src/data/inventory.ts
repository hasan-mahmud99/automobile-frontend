import type { LucideIcon } from "lucide-react";
import { AlertTriangle, Box, PackageX, Wallet } from "lucide-react";
import {
  initialProducts,
  lowStockProductCount,
  outOfStockProductCount,
  totalProductCount,
  type Product,
} from "@/data/products";
import type { Trend } from "@/lib/trend";
import { formatCurrency, formatNumber } from "@/lib/currency";

export type InventoryStatus = "In Stock" | "Low Stock" | "Out of Stock";

export function getInventoryStatus(stock: number, reorderLevel: number): InventoryStatus {
  if (stock <= 0) return "Out of Stock";
  if (stock <= reorderLevel) return "Low Stock";
  return "In Stock";
}

export interface LastUpdatedEntry {
  dateISO: string;
  date: string;
  time: string;
}

export const lastUpdatedByProductId: Record<string, LastUpdatedEntry> = {
  "bp-001": { dateISO: "2024-11-24", date: "24 Nov 2024", time: "10:45 AM" },
  "of-002": { dateISO: "2024-11-24", date: "24 Nov 2024", time: "09:20 AM" },
  "sp-003": { dateISO: "2024-11-23", date: "23 Nov 2024", time: "06:15 PM" },
  "cb-004": { dateISO: "2024-11-23", date: "23 Nov 2024", time: "03:40 PM" },
  "eo-005": { dateISO: "2024-11-22", date: "22 Nov 2024", time: "11:22 AM" },
  "af-006": { dateISO: "2024-11-22", date: "22 Nov 2024", time: "10:10 PM" },
  "sa-007": { dateISO: "2024-11-21", date: "21 Nov 2024", time: "05:30 PM" },
  "cp-008": { dateISO: "2024-11-21", date: "21 Nov 2024", time: "01:15 PM" },
  "lh-009": { dateISO: "2024-11-20", date: "20 Nov 2024", time: "04:20 PM" },
  "bd-010": { dateISO: "2024-11-20", date: "20 Nov 2024", time: "11:05 AM" },
  "af-011": { dateISO: "2024-11-19", date: "19 Nov 2024", time: "02:30 PM" },
  "cs-012": { dateISO: "2024-11-19", date: "19 Nov 2024", time: "09:50 AM" },
};

export interface InventoryItem {
  product: Product;
  status: InventoryStatus;
  lastUpdated: LastUpdatedEntry;
}

export const initialInventoryItems: InventoryItem[] = initialProducts.map((product) => ({
  product,
  status: getInventoryStatus(product.stock, product.reorderLevel),
  lastUpdated:
    lastUpdatedByProductId[product.id] ?? { dateISO: "2024-11-19", date: "19 Nov 2024", time: "12:00 PM" },
}));

export interface InventoryStat {
  id: string;
  label: string;
  value: string;
  icon: LucideIcon;
  iconClassName: string;
  trend: Trend;
}

export const totalStockValue = 2480500;

export const inventoryStats: InventoryStat[] = [
  {
    id: "total-stock-items",
    label: "Total Stock Items",
    value: formatNumber(totalProductCount),
    icon: Box,
    iconClassName: "bg-blue-500 text-white",
    trend: { direction: "up", value: "+12%", sentiment: "good" },
  },
  {
    id: "total-stock-value",
    label: "Total Stock Value",
    value: formatCurrency(totalStockValue),
    icon: Wallet,
    iconClassName: "bg-emerald-500 text-white",
    trend: { direction: "up", value: "+8%", sentiment: "good" },
  },
  {
    id: "low-stock-items",
    label: "Low Stock Items",
    value: formatNumber(lowStockProductCount),
    icon: AlertTriangle,
    iconClassName: "bg-orange-500 text-white",
    trend: { direction: "up", value: "+12", sentiment: "bad" },
  },
  {
    id: "out-of-stock",
    label: "Out of Stock",
    value: formatNumber(outOfStockProductCount),
    icon: PackageX,
    iconClassName: "bg-rose-500 text-white",
    trend: { direction: "down", value: "-5%", sentiment: "good" },
  },
];

export const inventoryStatusOptions: InventoryStatus[] = ["In Stock", "Low Stock", "Out of Stock"];

export function computeDynamicInventoryStats(products: Product[]): InventoryStat[] {
  const totalCount = products.length;
  const totalValue = products.reduce((acc, p) => acc + (p.stock || 0) * (p.purchasePrice || 0), 0);
  const lowCount = products.filter((p) => (p.stock || 0) > 0 && (p.stock || 0) <= (p.reorderLevel || 10)).length;
  const outCount = products.filter((p) => (p.stock || 0) <= 0).length;

  return [
    {
      id: "total-stock-items",
      label: "Total Stock Items",
      value: formatNumber(totalCount),
      icon: Box,
      iconClassName: "bg-blue-500 text-white",
      trend: { direction: "up", value: "+12%", sentiment: "good" },
    },
    {
      id: "total-stock-value",
      label: "Total Stock Value",
      value: formatCurrency(totalValue),
      icon: Wallet,
      iconClassName: "bg-emerald-500 text-white",
      trend: { direction: "up", value: "+8%", sentiment: "good" },
    },
    {
      id: "low-stock-items",
      label: "Low Stock Items",
      value: formatNumber(lowCount),
      icon: AlertTriangle,
      iconClassName: "bg-orange-500 text-white",
      trend: { direction: "up", value: "+12", sentiment: "bad" },
    },
    {
      id: "out-of-stock",
      label: "Out of Stock",
      value: formatNumber(outCount),
      icon: PackageX,
      iconClassName: "bg-rose-500 text-white",
      trend: { direction: "down", value: "-5%", sentiment: "good" },
    },
  ];
}
