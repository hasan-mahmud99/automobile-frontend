import type { LucideIcon } from "lucide-react";
import { initialProducts, loadStoredProducts, type Product } from "@/data/products";
import type { PurchaseOrderRecord } from "@/data/purchaseOrders";
import { warehouses, type Warehouse } from "@/data/stockMovement";

export { warehouses };
export type { Warehouse };

export const receivedByOptions = ["Admin", "Store Manager", "Sales Executive"];

export interface StockInReceiveLine {
  id: string;
  productId: string;
  name: string;
  code: string;
  icon: LucideIcon;
  iconClassName: string;
  orderedQty: number;
  alreadyReceivedQty: number;
  receiveQty: number;
  unitCost: number;
}

export function createReceiveLinesFromPurchaseOrder(purchaseOrder: PurchaseOrderRecord): StockInReceiveLine[] {
  return purchaseOrder.lines.map((line, index) => ({
    id: `stockin-${purchaseOrder.id}-line-${index}`,
    productId: line.productId,
    name: line.name,
    code: line.code,
    icon: line.icon,
    iconClassName: line.iconClassName,
    orderedQty: line.orderedQty,
    alreadyReceivedQty: line.alreadyReceivedQty,
    receiveQty: Math.max(line.orderedQty - line.alreadyReceivedQty, 0),
    unitCost: line.unitCost,
  }));
}

let extraLineIdCounter = 0;

export function createReceiveLineFromProduct(productId: string): StockInReceiveLine | null {
  const allProducts = typeof window !== "undefined" ? loadStoredProducts() : initialProducts;
  const product =
    allProducts.find((item) => item.id === productId || item.code.toLowerCase() === productId.toLowerCase()) ||
    initialProducts.find((item) => item.id === productId);
  if (!product) return null;

  extraLineIdCounter += 1;

  return {
    id: `stockin-extra-line-${extraLineIdCounter}-${Date.now()}`,
    productId: product.id,
    name: product.name,
    code: product.code,
    icon: product.icon,
    iconClassName: product.iconClassName,
    orderedQty: 0,
    alreadyReceivedQty: 0,
    receiveQty: 1,
    unitCost: product.purchasePrice || 500,
  };
}

