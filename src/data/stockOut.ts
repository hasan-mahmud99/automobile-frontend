import {
  createStockMovementLine,
  warehouses,
  type StockMovementLineItem,
  type Warehouse,
} from "@/data/stockMovement";
import { initialCustomers, loadStoredCustomers, type Customer } from "@/data/customers";
import { initialProducts, loadStoredProducts } from "@/data/products";

export { warehouses };
export type { Warehouse };

export type StockOutLineItem = StockMovementLineItem;

export function createStockOutLineFromProduct(
  productId: string,
  priceMode: "selling" | "cost" = "selling"
): StockOutLineItem | null {
  const line = createStockMovementLine(productId, "stock-out");
  if (!line) return null;
  const products = typeof window !== "undefined" ? loadStoredProducts() : initialProducts;
  const list = products && products.length > 0 ? products : initialProducts;
  const product = list.find((item) => item.id === productId || item.code.toLowerCase() === productId.toLowerCase());
  if (product) {
    line.unitPrice = priceMode === "cost" ? product.purchasePrice : product.sellingPrice;
    line.currentStock = product.stock;
  }
  return line;
}

export const initialStockOutLines: StockOutLineItem[] = [
  { productId: "eo-005", quantity: 2 },
  { productId: "bp-001", quantity: 4 },
  { productId: "sp-003", quantity: 6 },
  { productId: "af-006", quantity: 3 },
  { productId: "cb-004", quantity: 1 },
]
  .map((seed) => {
    const line = createStockOutLineFromProduct(seed.productId, "selling");
    return line ? { ...line, quantity: seed.quantity } : null;
  })
  .filter((line): line is StockOutLineItem => line !== null);

export function getFreshStockOutLines(priceMode: "selling" | "cost" = "selling"): StockOutLineItem[] {
  const seeds = [
    { productId: "eo-005", quantity: 2 },
    { productId: "bp-001", quantity: 4 },
    { productId: "sp-003", quantity: 6 },
  ];
  return seeds
    .map((seed) => {
      const line = createStockOutLineFromProduct(seed.productId, priceMode);
      return line ? { ...line, quantity: seed.quantity } : null;
    })
    .filter((line): line is StockOutLineItem => line !== null);
}

export function generateStockOutReferenceNo(sequence: number): string {
  return `SO-2024-${String(sequence).padStart(4, "0")}`;
}

export const issueTypeOptions = [
  "Sales Order",
  "Service Center Request",
  "Internal Use",
  "Damaged / Return",
  "Other",
];

export const damagedReasonOptions = [
  "Transit / Shipping Damage",
  "Supplier Warranty Claim / Return",
  "Defective on Arrival (DOA)",
  "Storage Degradation / Rust",
  "Scrap / Unusable Write-Off",
];

export const internalUseOptions = [
  "Workshop Repair & Servicing",
  "Showroom Display & Demo Unit",
  "Store Maintenance & Tooling",
  "Staff Operational Request",
  "Quality Testing & Inspection",
];

export const issueStatusOptions = ["Completed", "Pending", "Partially Issued"];

export const customers: Customer[] = initialCustomers;
export { loadStoredCustomers };
export type { Customer };
