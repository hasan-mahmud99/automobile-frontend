import type { LucideIcon } from "lucide-react";
import { ArrowLeftRight, Box, ClipboardList } from "lucide-react";
import { initialProducts, loadStoredProducts, getCategoryIcon, type Product } from "@/data/products";
import type { Trend } from "@/lib/trend";
import { formatNumber } from "@/lib/currency";

export const reportTypes = [
  "Stock Movement",
  "Stock Summary",
  "Valuation Report",
  "Low Stock Report",
  "Category-wise Report",
] as const;

export type ReportType = (typeof reportTypes)[number];

export const totalStockIn = 320;
export const totalStockOut = 245;
export const totalTransfer = 80;
export const totalAdjustments = 35;
export const totalMovementUnits = totalStockIn + totalStockOut + totalTransfer + totalAdjustments;

export interface InventoryReportStat {
  id: string;
  label: string;
  value: string;
  icon: LucideIcon;
  iconClassName: string;
  trend: Trend;
  comparisonLabel: string;
}

export const inventoryReportStats: InventoryReportStat[] = [
  {
    id: "total-in",
    label: "Total In (Stock In)",
    value: `${formatNumber(totalStockIn)} units`,
    icon: Box,
    iconClassName: "bg-blue-500 text-white",
    trend: { direction: "up", value: "+12%", sentiment: "good" },
    comparisonLabel: "from last month",
  },
  {
    id: "total-out",
    label: "Total Out (Stock Out)",
    value: `${formatNumber(totalStockOut)} units`,
    icon: Box,
    iconClassName: "bg-emerald-500 text-white",
    trend: { direction: "down", value: "-8%", sentiment: "bad" },
    comparisonLabel: "from last month",
  },
  {
    id: "total-transfer",
    label: "Total Transfer",
    value: `${formatNumber(totalTransfer)} units`,
    icon: ArrowLeftRight,
    iconClassName: "bg-violet-500 text-white",
    trend: { direction: "up", value: "+5%", sentiment: "good" },
    comparisonLabel: "from last month",
  },
  {
    id: "total-adjustments",
    label: "Total Adjustments",
    value: `${formatNumber(totalAdjustments)} units`,
    icon: ClipboardList,
    iconClassName: "bg-orange-500 text-white",
    trend: { direction: "up", value: "+10%", sentiment: "good" },
    comparisonLabel: "from last month",
  },
];

export type MovementType = "Stock In" | "Stock Out" | "Transfer" | "Adjustment";

export const movementTypeColorHex: Record<MovementType, string> = {
  "Stock In": "#3b82f6",
  "Stock Out": "#ef4444",
  Transfer: "#10b981",
  Adjustment: "#8b5cf6",
};

export interface MovementTypeShare {
  type: MovementType;
  units: number;
  percentage: number;
  colorHex: string;
}

const movementTypeUnits: { type: MovementType; units: number }[] = [
  { type: "Stock In", units: totalStockIn },
  { type: "Stock Out", units: totalStockOut },
  { type: "Transfer", units: totalTransfer },
  { type: "Adjustment", units: totalAdjustments },
];

export const movementByType: MovementTypeShare[] = movementTypeUnits.map((entry) => ({
  ...entry,
  percentage: Math.round((entry.units / totalMovementUnits) * 100),
  colorHex: movementTypeColorHex[entry.type],
}));

export interface MovementTrendPoint {
  date: string;
  stockIn: number;
  stockOut: number;
  transfer: number;
  adjustment: number;
}

export const stockMovementTrend: MovementTrendPoint[] = [
  { date: "01 Nov", stockIn: 20, stockOut: 15, transfer: 5, adjustment: 8 },
  { date: "02 Nov", stockIn: 22, stockOut: 16, transfer: 6, adjustment: 7 },
  { date: "03 Nov", stockIn: 25, stockOut: 18, transfer: 8, adjustment: 9 },
  { date: "04 Nov", stockIn: 28, stockOut: 22, transfer: 7, adjustment: 10 },
  { date: "05 Nov", stockIn: 32, stockOut: 24, transfer: 9, adjustment: 8 },
  { date: "06 Nov", stockIn: 35, stockOut: 28, transfer: 10, adjustment: 9 },
  { date: "07 Nov", stockIn: 38, stockOut: 30, transfer: 12, adjustment: 11 },
  { date: "08 Nov", stockIn: 42, stockOut: 32, transfer: 11, adjustment: 10 },
  { date: "09 Nov", stockIn: 45, stockOut: 35, transfer: 13, adjustment: 12 },
  { date: "10 Nov", stockIn: 48, stockOut: 36, transfer: 14, adjustment: 11 },
  { date: "11 Nov", stockIn: 52, stockOut: 38, transfer: 15, adjustment: 13 },
  { date: "12 Nov", stockIn: 55, stockOut: 40, transfer: 16, adjustment: 12 },
  { date: "13 Nov", stockIn: 58, stockOut: 42, transfer: 15, adjustment: 14 },
  { date: "14 Nov", stockIn: 62, stockOut: 44, transfer: 17, adjustment: 13 },
  { date: "15 Nov", stockIn: 65, stockOut: 46, transfer: 18, adjustment: 15 },
  { date: "16 Nov", stockIn: 70, stockOut: 48, transfer: 19, adjustment: 14 },
  { date: "17 Nov", stockIn: 74, stockOut: 50, transfer: 20, adjustment: 16 },
  { date: "18 Nov", stockIn: 78, stockOut: 52, transfer: 21, adjustment: 15 },
  { date: "19 Nov", stockIn: 80, stockOut: 54, transfer: 22, adjustment: 17 },
  { date: "20 Nov", stockIn: 84, stockOut: 56, transfer: 23, adjustment: 16 },
  { date: "21 Nov", stockIn: 86, stockOut: 57, transfer: 24, adjustment: 18 },
  { date: "22 Nov", stockIn: 88, stockOut: 58, transfer: 25, adjustment: 17 },
  { date: "23 Nov", stockIn: 90, stockOut: 60, transfer: 26, adjustment: 19 },
  { date: "24 Nov", stockIn: 92, stockOut: 62, transfer: 27, adjustment: 18 },
];

export interface InventoryMovementRecord {
  id: string;
  dateISO: string;
  date: string;
  referenceNo: string;
  type: MovementType;
  product: Product;
  warehouse: string;
  quantity: number;
  remarks: string;
  unitPrice?: number;
  totalValue?: number;
  performedBy?: string;
  sourceWarehouse?: string;
  destinationWarehouse?: string;
}

export function formatMovementDate(date: Date): string {
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

const fixedMovements: Array<{
  dayOffset: number;
  referenceNo: string;
  type: MovementType;
  productId: string;
  warehouse: string;
  quantity: number;
  remarks: string;
}> = [
  { dayOffset: 0, referenceNo: "SI-2024-0015", type: "Stock In", productId: "eo-005", warehouse: "Main Warehouse", quantity: 50, remarks: "New stock received" },
  { dayOffset: 1, referenceNo: "SO-2024-0021", type: "Stock Out", productId: "bp-001", warehouse: "Main Warehouse", quantity: -20, remarks: "Sold to customer" },
  { dayOffset: 2, referenceNo: "TRF-2024-0013", type: "Transfer", productId: "af-006", warehouse: "Main Warehouse → Outlet Warehouse", quantity: -15, remarks: "Transfer to outlet" },
  { dayOffset: 4, referenceNo: "ADJ-2024-0010", type: "Adjustment", productId: "sp-003", warehouse: "Main Warehouse", quantity: 10, remarks: "Counting difference" },
  { dayOffset: 6, referenceNo: "SI-2024-0014", type: "Stock In", productId: "cb-004", warehouse: "Showroom Warehouse", quantity: 30, remarks: "Purchase return" },
];

const movementUsers = ["Admin", "Store Manager", "Sales Executive"];
const rotatingProductIds = initialProducts.map((product) => product.id);
const rotatingTypes: MovementType[] = ["Stock In", "Stock Out", "Transfer", "Adjustment"];
const typeReferencePrefix: Record<MovementType, string> = {
  "Stock In": "SI",
  "Stock Out": "SO",
  Transfer: "TRF",
  Adjustment: "ADJ",
};
const typeRemarks: Record<MovementType, string> = {
  "Stock In": "Received from supplier",
  "Stock Out": "Issued to customer",
  Transfer: "Transferred between warehouses",
  Adjustment: "Stock count adjustment",
};

export const totalMovementEntries = 24;

export const inventoryMovementRecords: InventoryMovementRecord[] = Array.from(
  { length: totalMovementEntries },
  (_, index) => {
    const fixed = fixedMovements.find((entry) => entry.dayOffset === index);
    const type = fixed?.type ?? rotatingTypes[index % rotatingTypes.length];
    const productId = fixed?.productId ?? rotatingProductIds[index % rotatingProductIds.length];
    const product = initialProducts.find((item) => item.id === productId) ?? initialProducts[0];
    const date = new Date(2024, 10, 24 - index);
    const quantity =
      fixed?.quantity ??
      (type === "Stock Out" || type === "Transfer" ? -(5 + (index % 20)) : 5 + (index % 20));

    const unitPrice = product.purchasePrice || 500;
    const totalValue = Math.abs(quantity) * unitPrice;
    const user = movementUsers[index % movementUsers.length];

    return {
      id: `movement-${index + 1}`,
      dateISO: date.toISOString().slice(0, 10),
      date: formatMovementDate(date),
      referenceNo: fixed?.referenceNo ?? `${typeReferencePrefix[type]}-2024-${String(100 + index).padStart(4, "0")}`,
      type,
      product,
      warehouse: fixed?.warehouse ?? "Main Warehouse",
      quantity,
      remarks: fixed?.remarks ?? `${typeRemarks[type]} — ${user}`,
      unitPrice,
      totalValue,
      performedBy: user,
    };
  },
);

const MOVEMENTS_STORAGE_KEY = "erp_inventory_movements";

export function loadStoredMovementRecords(): InventoryMovementRecord[] {
  if (typeof window === "undefined") return inventoryMovementRecords;
  try {
    const raw = localStorage.getItem(MOVEMENTS_STORAGE_KEY);
    if (!raw) return inventoryMovementRecords;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return inventoryMovementRecords;

    const allProducts = loadStoredProducts();

    return parsed.map((item: any) => {
      const matchedProd =
        allProducts.find((p) => p.id === item.product?.id || p.code === item.product?.code) ||
        initialProducts.find((p) => p.id === item.product?.id || p.code === item.product?.code) ||
        item.product;

      return {
        ...item,
        product: {
          ...matchedProd,
          icon: matchedProd?.icon || getCategoryIcon(matchedProd?.category || "Other"),
          iconClassName: matchedProd?.iconClassName || "bg-slate-100 text-slate-600",
        },
      };
    });
  } catch {
    return inventoryMovementRecords;
  }
}

export function saveStoredMovementRecords(records: InventoryMovementRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    const serializable = records.map((record) => {
      const { icon, ...productRest } = record.product;
      return {
        ...record,
        product: productRest,
      };
    });
    localStorage.setItem(MOVEMENTS_STORAGE_KEY, JSON.stringify(serializable));
  } catch (err) {
    console.error("Failed to save inventory movement records:", err);
  }
}

export function calculateMovementStats(records: InventoryMovementRecord[]): InventoryReportStat[] {
  let stockIn = 0;
  let stockOut = 0;
  let transfer = 0;
  let adjustments = 0;

  for (const r of records) {
    const qty = Math.abs(r.quantity);
    if (r.type === "Stock In") stockIn += qty;
    else if (r.type === "Stock Out") stockOut += qty;
    else if (r.type === "Transfer") transfer += qty;
    else if (r.type === "Adjustment") adjustments += qty;
  }

  return [
    {
      id: "total-in",
      label: "Total In (Stock In)",
      value: `${formatNumber(stockIn)} units`,
      icon: Box,
      iconClassName: "bg-blue-500 text-white",
      trend: { direction: "up", value: "+12%", sentiment: "good" },
      comparisonLabel: "from last month",
    },
    {
      id: "total-out",
      label: "Total Out (Stock Out)",
      value: `${formatNumber(stockOut)} units`,
      icon: Box,
      iconClassName: "bg-emerald-500 text-white",
      trend: { direction: "down", value: "-8%", sentiment: "bad" },
      comparisonLabel: "from last month",
    },
    {
      id: "total-transfer",
      label: "Total Transfer",
      value: `${formatNumber(transfer)} units`,
      icon: ArrowLeftRight,
      iconClassName: "bg-violet-500 text-white",
      trend: { direction: "up", value: "+5%", sentiment: "good" },
      comparisonLabel: "from last month",
    },
    {
      id: "total-adjustments",
      label: "Total Adjustments",
      value: `${formatNumber(adjustments)} units`,
      icon: ClipboardList,
      iconClassName: "bg-orange-500 text-white",
      trend: { direction: "up", value: "+10%", sentiment: "good" },
      comparisonLabel: "from last month",
    },
  ];
}

export function calculateMovementByType(records: InventoryMovementRecord[]): {
  breakdown: MovementTypeShare[];
  totalUnits: number;
} {
  let inUnits = 0;
  let outUnits = 0;
  let trfUnits = 0;
  let adjUnits = 0;

  for (const r of records) {
    const qty = Math.abs(r.quantity);
    if (r.type === "Stock In") inUnits += qty;
    else if (r.type === "Stock Out") outUnits += qty;
    else if (r.type === "Transfer") trfUnits += qty;
    else if (r.type === "Adjustment") adjUnits += qty;
  }

  const total = inUnits + outUnits + trfUnits + adjUnits || 1;
  const unitsMap: { type: MovementType; units: number }[] = [
    { type: "Stock In", units: inUnits },
    { type: "Stock Out", units: outUnits },
    { type: "Transfer", units: trfUnits },
    { type: "Adjustment", units: adjUnits },
  ];

  return {
    breakdown: unitsMap.map((entry) => ({
      ...entry,
      percentage: Math.round((entry.units / total) * 100),
      colorHex: movementTypeColorHex[entry.type],
    })),
    totalUnits: inUnits + outUnits + trfUnits + adjUnits,
  };
}
