import { Boxes, ClipboardList, TrendingDown, TrendingUp } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { initialProducts, loadStoredProducts, type Product, type ProductUnit } from "@/data/products";
import { warehouses, type Warehouse } from "@/data/stockMovement";
import type { Trend } from "@/lib/trend";
import { formatCurrency, formatNumber } from "@/lib/currency";

export { warehouses };
export type { Warehouse };

export type AdjustmentType = "Stock Increase" | "Stock Decrease";

export const adjustmentTypes: AdjustmentType[] = ["Stock Increase", "Stock Decrease"];

export type AdjustmentReason =
  | "Stock Count Correction"
  | "Damaged Goods"
  | "Expired Product"
  | "Theft / Loss"
  | "Found Stock"
  | "Other";

export const adjustmentReasons: AdjustmentReason[] = [
  "Stock Count Correction",
  "Damaged Goods",
  "Expired Product",
  "Theft / Loss",
  "Found Stock",
  "Other",
];

export interface StockAdjustmentLineItem {
  id: string;
  productId: string;
  name: string;
  code: string;
  icon: LucideIcon;
  iconClassName: string;
  currentStock: number;
  unit: ProductUnit;
  adjustmentQty: number;
  unitCost: number;
  reason?: AdjustmentReason | string;
  category?: string;
  brand?: string;
}

let lineIdCounter = 0;
export function nextLineId(): string {
  lineIdCounter += 1;
  return `adj-line-${Date.now()}-${lineIdCounter}`;
}

export function createStockAdjustmentLineFromProduct(
  productId: string,
  adjustmentQty: number = 1,
  reason: AdjustmentReason = "Stock Count Correction"
): StockAdjustmentLineItem | null {
  const allProducts = typeof window !== "undefined" ? loadStoredProducts() : initialProducts;
  const product =
    allProducts.find((item) => item.id === productId) ||
    initialProducts.find((item) => item.id === productId);
  if (!product) return null;

  return {
    id: nextLineId(),
    productId: product.id,
    name: product.name,
    code: product.code,
    icon: product.icon,
    iconClassName: product.iconClassName,
    currentStock: product.stock,
    unit: product.unit,
    adjustmentQty,
    unitCost: product.purchasePrice,
    reason,
    category: product.category,
    brand: product.brand,
  };
}

export const initialStockAdjustmentLines: StockAdjustmentLineItem[] = [
  { productId: "eo-005", adjustmentQty: -5, reason: "Stock Count Correction" },
  { productId: "bp-001", adjustmentQty: -3, reason: "Damaged Goods" },
  { productId: "sp-003", adjustmentQty: 10, reason: "Found Stock" },
  { productId: "af-006", adjustmentQty: -2, reason: "Expired Product" },
  { productId: "cb-004", adjustmentQty: 5, reason: "Stock Count Correction" },
]
  .map((seed) =>
    createStockAdjustmentLineFromProduct(
      seed.productId,
      seed.adjustmentQty,
      seed.reason as AdjustmentReason
    )
  )
  .filter((line): line is StockAdjustmentLineItem => line !== null);

export function generateStockAdjustmentReferenceNo(sequence: number): string {
  return `ADJ-2024-${String(sequence).padStart(4, "0")}`;
}

export const totalAdjustmentCount = 12;
export const totalStockIncreasedCount = 8;
export const totalStockDecreasedCount = 4;
export const totalValueAdjusted = 18650;

export interface StockAdjustmentStat {
  id: string;
  label: string;
  value: string;
  icon: LucideIcon;
  iconClassName: string;
  trend: Trend;
}

export const stockAdjustmentStats: StockAdjustmentStat[] = [
  {
    id: "total-adjustments",
    label: "Total Adjustments",
    value: formatNumber(totalAdjustmentCount),
    icon: ClipboardList,
    iconClassName: "bg-blue-500 text-white",
    trend: { direction: "up", value: "+3", sentiment: "good" },
  },
  {
    id: "stock-increased",
    label: "Stock Increased",
    value: formatNumber(totalStockIncreasedCount),
    icon: TrendingUp,
    iconClassName: "bg-emerald-500 text-white",
    trend: { direction: "up", value: "+2", sentiment: "good" },
  },
  {
    id: "stock-decreased",
    label: "Stock Decreased",
    value: formatNumber(totalStockDecreasedCount),
    icon: TrendingDown,
    iconClassName: "bg-rose-500 text-white",
    trend: { direction: "down", value: "-1", sentiment: "bad" },
  },
  {
    id: "total-value-adjusted",
    label: "Total Value Adjusted",
    value: formatCurrency(totalValueAdjusted),
    icon: Boxes,
    iconClassName: "bg-violet-500 text-white",
    trend: { direction: "up", value: "+12%", sentiment: "good" },
  },
];
