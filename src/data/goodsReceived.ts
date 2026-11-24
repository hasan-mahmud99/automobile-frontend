import { Clock, Layers, Package, Truck } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { generatePoNumber } from "@/data/purchase";
import { initialProducts } from "@/data/products";
import { initialSuppliers } from "@/data/suppliers";
import { warehouses, type Warehouse } from "@/data/stockMovement";
import type { Trend } from "@/lib/trend";
import { formatNumber } from "@/lib/currency";

export type GrnStatus = "Received" | "Partial" | "Pending" | "Cancelled";

export const grnStatuses: GrnStatus[] = ["Received", "Partial", "Pending", "Cancelled"];

export interface GoodsReceivedItem {
  id: string;
  productId: string;
  name: string;
  icon: LucideIcon;
  iconClassName: string;
  quantity: number;
  orderedQty?: number;
  prevReceivedQty?: number;
  missingQty?: number;
  unitCost: number;
}

export interface GoodsReceivedRecord {
  id: string;
  grnNo: string;
  poNo: string;
  dateISO: string;
  date: string;
  supplierId: string;
  supplierName: string;
  itemsCount: number;
  totalValue: number;
  status: GrnStatus;
  warehouse: Warehouse;
  receivedBy: string;
  items: GoodsReceivedItem[];
  totalOrderedUnits?: number;
  totalMissingUnits?: number;
  paymentStatus?: "Paid" | "Partial" | "Due";
  paidAmount?: number;
  dueAmount?: number;
  paymentMethod?: string;
  paymentAccount?: string;
}

export function generateGrnNumber(sequence: number): string {
  return `GRN-2024-${String(sequence).padStart(4, "0")}`;
}

function formatGrnDate(date: Date): string {
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

function buildItems(entries: Array<{ productId: string; quantity: number; orderedQty?: number; missingQty?: number }>): GoodsReceivedItem[] {
  const result: GoodsReceivedItem[] = [];
  for (const { productId, quantity, orderedQty, missingQty } of entries) {
    const product = initialProducts.find((item) => item.id === productId);
    if (!product) continue;

    const ordered = orderedQty ?? (missingQty ? quantity + missingQty : quantity);
    const missing = missingQty ?? Math.max(0, ordered - quantity);

    result.push({
      id: `grn-item-${productId}`,
      productId: product.id,
      name: product.name,
      icon: product.icon,
      iconClassName: product.iconClassName,
      quantity,
      orderedQty: ordered,
      missingQty: missing,
      unitCost: product.purchasePrice,
    });
  }
  return result;
}

const receivedUsers = ["Admin", "Store Manager"];

interface GrnSeed {
  sequence: number;
  poSequence: number;
  dayOfNovember: number;
  supplierIndex: number;
  itemsCount: number;
  totalValue: number;
  status: GrnStatus;
  items: Array<{ productId: string; quantity: number; orderedQty?: number; missingQty?: number }>;
}

const grnSeeds: GrnSeed[] = [
  {
    sequence: 42,
    poSequence: 16,
    dayOfNovember: 24,
    supplierIndex: 0,
    itemsCount: 5,
    totalValue: 215600,
    status: "Received",
    items: [
      { productId: "eo-005", quantity: 20 },
      { productId: "bp-001", quantity: 10 },
      { productId: "sp-003", quantity: 5 },
      { productId: "af-006", quantity: 10 },
      { productId: "cb-004", quantity: 5 },
    ],
  },
  {
    sequence: 41,
    poSequence: 15,
    dayOfNovember: 22,
    supplierIndex: 1,
    itemsCount: 8,
    totalValue: 185400,
    status: "Received",
    items: [
      { productId: "af-006", quantity: 12 },
      { productId: "eo-005", quantity: 15 },
    ],
  },
  {
    sequence: 40,
    poSequence: 14,
    dayOfNovember: 20,
    supplierIndex: 2,
    itemsCount: 12,
    totalValue: 245300,
    status: "Partial",
    items: [
      { productId: "bp-001", quantity: 18, orderedQty: 25, missingQty: 7 },
      { productId: "sp-003", quantity: 10, orderedQty: 20, missingQty: 10 },
    ],
  },
  {
    sequence: 39,
    poSequence: 13,
    dayOfNovember: 18,
    supplierIndex: 7,
    itemsCount: 6,
    totalValue: 98500,
    status: "Received",
    items: [{ productId: "af-006", quantity: 9 }],
  },
  {
    sequence: 38,
    poSequence: 12,
    dayOfNovember: 16,
    supplierIndex: 5,
    itemsCount: 10,
    totalValue: 105400,
    status: "Pending",
    items: [{ productId: "cb-004", quantity: 8 }],
  },
  {
    sequence: 37,
    poSequence: 11,
    dayOfNovember: 14,
    supplierIndex: 4,
    itemsCount: 7,
    totalValue: 195600,
    status: "Received",
    items: [{ productId: "eo-005", quantity: 14 }],
  },
  {
    sequence: 36,
    poSequence: 10,
    dayOfNovember: 12,
    supplierIndex: 8,
    itemsCount: 9,
    totalValue: 325800,
    status: "Received",
    items: [
      { productId: "bp-001", quantity: 20 },
      { productId: "af-006", quantity: 10 },
    ],
  },
  {
    sequence: 35,
    poSequence: 9,
    dayOfNovember: 10,
    supplierIndex: 9,
    itemsCount: 4,
    totalValue: 84300,
    status: "Cancelled",
    items: [{ productId: "sp-003", quantity: 6 }],
  },
  {
    sequence: 34,
    poSequence: 8,
    dayOfNovember: 8,
    supplierIndex: 6,
    itemsCount: 6,
    totalValue: 76200,
    status: "Received",
    items: [{ productId: "cb-004", quantity: 4 }],
  },
  {
    sequence: 33,
    poSequence: 7,
    dayOfNovember: 5,
    supplierIndex: 3,
    itemsCount: 10,
    totalValue: 122800,
    status: "Received",
    items: [
      { productId: "eo-005", quantity: 12 },
      { productId: "bp-001", quantity: 8 },
    ],
  },
];

export const initialGoodsReceivedRecords: GoodsReceivedRecord[] = grnSeeds.map((seed, index) => {
  const supplier = initialSuppliers[seed.supplierIndex];
  const date = new Date(2024, 10, seed.dayOfNovember);
  const items = buildItems(seed.items);
  const totalOrdered = items.reduce((s, i) => s + (i.orderedQty || i.quantity), 0);
  const totalMissing = items.reduce((s, i) => s + (i.missingQty || 0), 0);

  return {
    id: `grn-${seed.sequence}`,
    grnNo: generateGrnNumber(seed.sequence),
    poNo: generatePoNumber(seed.poSequence),
    dateISO: date.toISOString().slice(0, 10),
    date: formatGrnDate(date),
    supplierId: supplier.id,
    supplierName: supplier.name,
    itemsCount: seed.itemsCount,
    totalValue: seed.totalValue,
    status: seed.status,
    warehouse: warehouses[0],
    receivedBy: receivedUsers[index % receivedUsers.length],
    items,
    totalOrderedUnits: totalOrdered,
    totalMissingUnits: totalMissing,
  };
});

export const totalGrnCount = 42;
export const totalGrnPages = 5;
export const totalItemsReceived = 1860;
export const totalGrnValue = 1875400;
export const pendingGrnCount = 6;

export interface GoodsReceivedStat {
  id: string;
  label: string;
  value: string;
  icon: LucideIcon;
  iconClassName: string;
  trend: Trend;
}

export const goodsReceivedStats: GoodsReceivedStat[] = [
  {
    id: "total-grn",
    label: "Total GRN",
    value: formatNumber(totalGrnCount),
    icon: Package,
    iconClassName: "bg-blue-500 text-white",
    trend: { direction: "up", value: "+6", sentiment: "good" },
  },
  {
    id: "total-items-received",
    label: "Total Items Received",
    value: formatNumber(totalItemsReceived),
    icon: Truck,
    iconClassName: "bg-emerald-500 text-white",
    trend: { direction: "up", value: "+12%", sentiment: "good" },
  },
  {
    id: "total-value",
    label: "Total Value (৳)",
    value: formatNumber(totalGrnValue),
    icon: Layers,
    iconClassName: "bg-orange-500 text-white",
    trend: { direction: "up", value: "+15%", sentiment: "good" },
  },
  {
    id: "pending-grn",
    label: "Pending GRN",
    value: formatNumber(pendingGrnCount),
    icon: Clock,
    iconClassName: "bg-violet-500 text-white",
    trend: { direction: "up", value: "+2", sentiment: "bad" },
  },
];

const GRN_STORAGE_KEY = "erp_grn_records_store";

export function loadStoredGrnRecords(): GoodsReceivedRecord[] {
  if (typeof window === "undefined") {
    return initialGoodsReceivedRecords;
  }
  try {
    const raw = localStorage.getItem(GRN_STORAGE_KEY);
    if (!raw) return initialGoodsReceivedRecords;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return initialGoodsReceivedRecords;

    return parsed.map((grn: any) => ({
      ...grn,
      items: (grn.items || []).map((item: any) => {
        const prod = initialProducts.find((p) => p.id === item.productId);
        return {
          ...item,
          icon: prod?.icon || initialProducts[0].icon,
          iconClassName: prod?.iconClassName || "bg-blue-100 text-blue-700",
        };
      }),
    }));
  } catch {
    return initialGoodsReceivedRecords;
  }
}

export function saveStoredGrnRecords(records: GoodsReceivedRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    const serializable = records.map((rec) => ({
      ...rec,
      items: rec.items.map(({ icon, ...rest }) => rest),
    }));
    localStorage.setItem(GRN_STORAGE_KEY, JSON.stringify(serializable));
  } catch (err) {
    console.error("Failed to save GRN records:", err);
  }
}
