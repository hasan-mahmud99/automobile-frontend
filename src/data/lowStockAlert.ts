import type { LucideIcon } from "lucide-react";
import { AlertTriangle, Boxes, CheckCircle2, Clock } from "lucide-react";
import { getInventoryStatus } from "@/data/inventory";
import {
  getStockTone,
  initialProducts,
  loadStoredProducts,
  type Product,
  type StockTone,
} from "@/data/products";
import { formatCurrency, formatNumber } from "@/lib/currency";
import type { Trend } from "@/lib/trend";

export interface LowStockAlertStat {
  id: string;
  label: string;
  value: string;
  icon: LucideIcon;
  iconClassName: string;
  trend?: Trend;
  comparisonLabel?: string;
  caption?: string;
}

export const lowStockStatusOptions = [
  "All Shortages",
  "Out of Stock (0)",
  "Critical (≤ 5)",
  "Low Stock (≤ Min Reorder)",
] as const;

export type LowStockStatusOption = (typeof lowStockStatusOptions)[number];

export interface LowStockRow {
  product: Product;
  shortage: number;
  tone: StockTone;
  estimatedValue: number;
  urgency: "Out of Stock" | "Critical" | "Warning";
  leadTimeDays: number;
  suggestedReorderQty: number;
}

export function getLiveLowStockRows(): LowStockRow[] {
  const products = typeof window !== "undefined" ? loadStoredProducts() : initialProducts;

  return products
    .filter((product) => product.stock <= product.reorderLevel)
    .map((product) => {
      const shortage = Math.max(0, product.reorderLevel - product.stock);
      const tone = getStockTone(product.stock);

      let urgency: "Out of Stock" | "Critical" | "Warning" = "Warning";
      if (product.stock === 0) {
        urgency = "Out of Stock";
      } else if (product.stock <= 5) {
        urgency = "Critical";
      }

      // Suggested reorder = (reorderLevel * 2) - currentStock
      const suggestedReorderQty = Math.max(10, product.reorderLevel * 2 - product.stock);
      const leadTimeDays = product.category === "Engine Parts" ? 5 : 3;

      return {
        product,
        shortage,
        tone,
        estimatedValue: product.stock * product.purchasePrice,
        urgency,
        leadTimeDays,
        suggestedReorderQty,
      };
    })
    .sort((a, b) => a.product.stock - b.product.stock);
}

export function computeLiveLowStockStats(rows?: LowStockRow[]): LowStockAlertStat[] {
  const currentRows = rows || getLiveLowStockRows();
  const outOfStockCount = currentRows.filter((r) => r.product.stock === 0).length;
  const criticalCount = currentRows.filter((r) => r.urgency === "Critical").length;
  const totalValueAtRisk = currentRows.reduce((sum, r) => sum + r.estimatedValue, 0);

  return [
    {
      id: "total-low-stock-items",
      label: "Total Low Stock Items",
      value: formatNumber(currentRows.length),
      icon: AlertTriangle,
      iconClassName: "bg-rose-500 text-white",
      caption: `${outOfStockCount} out of stock items`,
    },
    {
      id: "critical-items",
      label: "Critical Shortage (≤ 5)",
      value: formatNumber(criticalCount),
      icon: Boxes,
      iconClassName: "bg-amber-500 text-white",
      caption: "Urgent procurement required",
    },
    {
      id: "out-of-stock-items",
      label: "Out of Stock Items",
      value: formatNumber(outOfStockCount),
      icon: AlertTriangle,
      iconClassName: "bg-red-600 text-white",
      caption: "Immediate customer loss risk",
    },
    {
      id: "total-value-at-risk",
      label: "Low Stock Inventory Value",
      value: formatCurrency(totalValueAtRisk),
      icon: CheckCircle2,
      iconClassName: "bg-emerald-500 text-white",
      caption: "Remaining stock valuation",
    },
  ];
}

// Fallbacks for static components
export const lowStockRows: LowStockRow[] = initialProducts
  .filter((product) => product.stock <= product.reorderLevel)
  .map((product) => ({
    product,
    shortage: Math.max(0, product.reorderLevel - product.stock),
    tone: getStockTone(product.stock),
    estimatedValue: product.stock * product.purchasePrice,
    urgency: product.stock === 0 ? "Out of Stock" : product.stock <= 5 ? "Critical" : "Warning",
    leadTimeDays: 3,
    suggestedReorderQty: Math.max(10, product.reorderLevel * 2 - product.stock),
  }));

export const lowStockAlertStats: LowStockAlertStat[] = computeLiveLowStockStats(lowStockRows);
export const criticalItemsCount = lowStockRows.filter((r) => r.urgency === "Critical").length;
export const warningItemsCount = lowStockRows.filter((r) => r.urgency === "Warning").length;
export const totalValueAtRisk = lowStockRows.reduce((sum, r) => sum + r.estimatedValue, 0);
