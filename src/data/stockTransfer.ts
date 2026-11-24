import type { LucideIcon } from "lucide-react";
import { initialProducts, loadStoredProducts, type Product, type ProductUnit } from "@/data/products";
import { warehouses, type Warehouse } from "@/data/stockMovement";

export { warehouses };
export type { Warehouse };

export type TransferStatus = "Draft" | "In Transit" | "Completed" | "Cancelled";

export const transferStatusOptions: TransferStatus[] = ["Draft", "In Transit", "Completed", "Cancelled"];

export interface StockTransferLineItem {
  id: string;
  productId: string;
  name: string;
  code: string;
  icon: LucideIcon;
  iconClassName: string;
  availableStock: number;
  quantity: number;
  unitCost: number;
  category?: string;
  brand?: string;
  unit?: ProductUnit | string;
}

let lineIdCounter = 0;
export function nextLineId(): string {
  lineIdCounter += 1;
  return `transfer-line-${Date.now()}-${lineIdCounter}`;
}

export function createStockTransferLineFromProduct(
  productId: string,
  quantity: number = 1
): StockTransferLineItem | null {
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
    availableStock: product.stock,
    quantity,
    unitCost: product.purchasePrice,
    category: product.category,
    brand: product.brand,
    unit: product.unit,
  };
}

export const initialStockTransferLines: StockTransferLineItem[] = [
  { productId: "eo-005", quantity: 15 },
  { productId: "bp-001", quantity: 10 },
  { productId: "sp-003", quantity: 3 },
  { productId: "af-006", quantity: 8 },
  { productId: "cb-004", quantity: 2 },
]
  .map((seed) => createStockTransferLineFromProduct(seed.productId, seed.quantity))
  .filter((line): line is StockTransferLineItem => line !== null);

export function generateStockTransferReferenceNo(sequence: number): string {
  return `TRF-2024-${String(sequence).padStart(4, "0")}`;
}
