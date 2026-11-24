import type { LucideIcon } from "lucide-react";
import { initialProducts, loadStoredProducts, type Product, type ProductUnit } from "@/data/products";

export const warehouses = [
  "Main Warehouse",
  "Showroom Warehouse",
  "Service Center Warehouse",
  "Outlet Warehouse",
] as const;

export type Warehouse = (typeof warehouses)[number];

export interface StockMovementLineItem {
  id: string;
  productId: string;
  name: string;
  code: string;
  icon: LucideIcon;
  iconClassName: string;
  currentStock: number;
  unit: ProductUnit;
  quantity: number;
  unitPrice: number;
}

let lineIdCounter = 0;
function nextLineId(prefix: string): string {
  lineIdCounter += 1;
  return `${prefix}-line-${lineIdCounter}`;
}

export function createStockMovementLine(productId: string, prefix: string): StockMovementLineItem | null {
  const products = typeof window !== "undefined" ? loadStoredProducts() : initialProducts;
  const list = products && products.length > 0 ? products : initialProducts;
  const product = list.find((item) => item.id === productId || item.code.toLowerCase() === productId.toLowerCase());
  if (!product) return null;

  const isStockOut = prefix.toLowerCase().includes("out");

  return {
    id: nextLineId(prefix),
    productId: product.id,
    name: product.name,
    code: product.code,
    icon: product.icon,
    iconClassName: product.iconClassName,
    currentStock: product.stock,
    unit: product.unit,
    quantity: 1,
    unitPrice: isStockOut ? product.sellingPrice : product.purchasePrice,
  };
}

export function computeStockMovementSubtotal(lines: StockMovementLineItem[]): number {
  return lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0);
}
