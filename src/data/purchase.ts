import type { LucideIcon } from "lucide-react";
import { initialProducts, type ProductCategory } from "@/data/products";

export const paymentTermsOptions = ["Due on Receipt", "Net 15 Days", "Net 30 Days", "Net 45 Days", "Net 60 Days"];

export interface PurchaseLineItem {
  id: string;
  productId: string;
  name: string;
  code: string;
  category: ProductCategory;
  icon: LucideIcon;
  iconClassName: string;
  currentStock: number;
  quantity: number;
  unitPrice: number;
}

let lineIdCounter = 0;
function nextLineId(): string {
  lineIdCounter += 1;
  return `po-line-${lineIdCounter}`;
}

export function createLineFromProduct(productId: string): PurchaseLineItem | null {
  const product = initialProducts.find((item) => item.id === productId);
  if (!product) return null;

  return {
    id: nextLineId(),
    productId: product.id,
    name: product.name,
    code: product.code,
    category: product.category,
    icon: product.icon,
    iconClassName: product.iconClassName,
    currentStock: product.stock,
    quantity: 1,
    unitPrice: product.purchasePrice,
  };
}

export const initialPurchaseLines: PurchaseLineItem[] = [
  { productId: "eo-005", quantity: 30 },
  { productId: "bp-001", quantity: 20 },
  { productId: "sp-003", quantity: 10 },
  { productId: "af-006", quantity: 15 },
  { productId: "cb-004", quantity: 5 },
]
  .map((seed) => {
    const line = createLineFromProduct(seed.productId);
    return line ? { ...line, quantity: seed.quantity } : null;
  })
  .filter((line): line is PurchaseLineItem => line !== null);

export function generatePoNumber(sequence: number): string {
  return `PO-2024-${String(sequence).padStart(4, "0")}`;
}

export function toDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
