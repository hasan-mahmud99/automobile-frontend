import type { LucideIcon } from "lucide-react";
import { initialProducts } from "@/data/products";
import { initialSuppliers } from "@/data/suppliers";
import { generatePoNumber, toDateInputValue } from "@/data/purchase";
import { warehouses, type Warehouse } from "@/data/stockMovement";

export type PurchaseOrderStatus = "Approved" | "Pending" | "Partially Received" | "Completed" | "Cancelled";

export interface PurchaseOrderLine {
  productId: string;
  name: string;
  code: string;
  icon: LucideIcon;
  iconClassName: string;
  orderedQty: number;
  alreadyReceivedQty: number;
  unitCost: number;
}

export interface PurchaseOrderRecord {
  id: string;
  poNo: string;
  supplierId: string;
  supplierName: string;
  supplierCountryFlag?: string;
  status: PurchaseOrderStatus;
  poDateISO: string;
  poDate: string;
  expectedDeliveryISO: string;
  expectedDelivery: string;
  warehouse: Warehouse;
  lines: PurchaseOrderLine[];
}

export function computePoTotal(lines: PurchaseOrderLine[]): number {
  return lines.reduce((sum, line) => sum + line.orderedQty * line.unitCost, 0);
}

export function computePoItemCount(lines: PurchaseOrderLine[]): number {
  return lines.length;
}

export function computePoTotalQty(lines: PurchaseOrderLine[]): number {
  return lines.reduce((sum, line) => sum + line.orderedQty, 0);
}

export function formatPoDate(date: Date): string {
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

function buildLines(
  entries: Array<{ productId: string; orderedQty: number; alreadyReceivedQty: number }>,
): PurchaseOrderLine[] {
  return entries
    .map(({ productId, orderedQty, alreadyReceivedQty }) => {
      const product = initialProducts.find((item) => item.id === productId);
      if (!product) return null;

      return {
        productId: product.id,
        name: product.name,
        code: product.code,
        icon: product.icon,
        iconClassName: product.iconClassName,
        orderedQty,
        alreadyReceivedQty,
        unitCost: product.purchasePrice,
      };
    })
    .filter((line): line is PurchaseOrderLine => line !== null);
}

interface PurchaseOrderSeed {
  poSequence: number;
  supplierIndex: number;
  status: PurchaseOrderStatus;
  poDate: Date;
  expectedDelivery: Date;
  lines: Array<{ productId: string; orderedQty: number; alreadyReceivedQty: number }>;
}

const purchaseOrderSeeds: PurchaseOrderSeed[] = [
  {
    poSequence: 21,
    supplierIndex: 0,
    status: "Approved",
    poDate: new Date(2024, 10, 24),
    expectedDelivery: new Date(2024, 11, 1),
    lines: [
      { productId: "eo-005", orderedQty: 30, alreadyReceivedQty: 0 },
      { productId: "bp-001", orderedQty: 20, alreadyReceivedQty: 0 },
      { productId: "sp-003", orderedQty: 10, alreadyReceivedQty: 0 },
      { productId: "af-006", orderedQty: 15, alreadyReceivedQty: 0 },
      { productId: "cb-004", orderedQty: 5, alreadyReceivedQty: 0 },
    ],
  },
  {
    poSequence: 20,
    supplierIndex: 3,
    status: "Pending",
    poDate: new Date(2024, 10, 23),
    expectedDelivery: new Date(2024, 10, 30),
    lines: [
      { productId: "af-006", orderedQty: 40, alreadyReceivedQty: 0 },
      { productId: "af-011", orderedQty: 50, alreadyReceivedQty: 0 },
    ],
  },
  {
    poSequence: 19,
    supplierIndex: 5,
    status: "Approved",
    poDate: new Date(2024, 10, 22),
    expectedDelivery: new Date(2024, 10, 29),
    lines: [
      { productId: "cb-004", orderedQty: 15, alreadyReceivedQty: 0 },
    ],
  },
  {
    poSequence: 16,
    supplierIndex: 0,
    status: "Approved",
    poDate: new Date(2024, 10, 20),
    expectedDelivery: new Date(2024, 10, 24),
    lines: [
      { productId: "eo-005", orderedQty: 50, alreadyReceivedQty: 20 },
      { productId: "bp-001", orderedQty: 30, alreadyReceivedQty: 10 },
      { productId: "sp-003", orderedQty: 100, alreadyReceivedQty: 40 },
      { productId: "af-006", orderedQty: 40, alreadyReceivedQty: 15 },
      { productId: "cb-004", orderedQty: 20, alreadyReceivedQty: 5 },
    ],
  },
  {
    poSequence: 15,
    supplierIndex: 1,
    status: "Partially Received",
    poDate: new Date(2024, 10, 18),
    expectedDelivery: new Date(2024, 10, 22),
    lines: [
      { productId: "sa-007", orderedQty: 25, alreadyReceivedQty: 10 },
      { productId: "cs-012", orderedQty: 15, alreadyReceivedQty: 5 },
    ],
  },
  {
    poSequence: 14,
    supplierIndex: 2,
    status: "Partially Received",
    poDate: new Date(2024, 10, 15),
    expectedDelivery: new Date(2024, 10, 20),
    lines: [
      { productId: "lh-009", orderedQty: 20, alreadyReceivedQty: 10 },
      { productId: "sp-003", orderedQty: 30, alreadyReceivedQty: 10 },
    ],
  },
  {
    poSequence: 13,
    supplierIndex: 4,
    status: "Completed",
    poDate: new Date(2024, 10, 10),
    expectedDelivery: new Date(2024, 10, 16),
    lines: [
      { productId: "sp-003", orderedQty: 100, alreadyReceivedQty: 100 },
    ],
  },
];

export const initialPurchaseOrders: PurchaseOrderRecord[] = purchaseOrderSeeds.map((seed) => {
  const supplier = initialSuppliers[seed.supplierIndex % initialSuppliers.length];

  return {
    id: `po-${seed.poSequence}`,
    poNo: generatePoNumber(seed.poSequence),
    supplierId: supplier.id,
    supplierName: supplier.name,
    supplierCountryFlag: supplier.country?.flag,
    status: seed.status,
    poDateISO: toDateInputValue(seed.poDate),
    poDate: formatPoDate(seed.poDate),
    expectedDeliveryISO: toDateInputValue(seed.expectedDelivery),
    expectedDelivery: formatPoDate(seed.expectedDelivery),
    warehouse: warehouses[0],
    lines: buildLines(seed.lines),
  };
});

const PO_STORAGE_KEY = "erp_purchase_orders_store";

export function loadStoredPurchaseOrders(): PurchaseOrderRecord[] {
  if (typeof window === "undefined") {
    return initialPurchaseOrders;
  }
  try {
    const raw = localStorage.getItem(PO_STORAGE_KEY);
    if (!raw) return initialPurchaseOrders;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return initialPurchaseOrders;

    return parsed.map((po: any) => ({
      ...po,
      lines: (po.lines || []).map((line: any) => {
        const prod = initialProducts.find((p) => p.id === line.productId);
        return {
          ...line,
          icon: prod?.icon || initialProducts[0].icon,
          iconClassName: prod?.iconClassName || "bg-blue-100 text-blue-700",
        };
      }),
    }));
  } catch {
    return initialPurchaseOrders;
  }
}

export function saveStoredPurchaseOrders(orders: PurchaseOrderRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    const serializable = orders.map((po) => ({
      ...po,
      lines: po.lines.map(({ icon, ...rest }) => rest),
    }));
    localStorage.setItem(PO_STORAGE_KEY, JSON.stringify(serializable));
  } catch (err) {
    console.error("Failed to save purchase orders:", err);
  }
}
