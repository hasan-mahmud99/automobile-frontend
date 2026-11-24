import { initialSalesInvoices } from "@/data/sales";
import { initialProducts } from "@/data/products";
import { initialSuppliers } from "@/data/suppliers";

export type ReturnReason =
  | "Full Return"
  | "Partial Return"
  | "Damaged Product Return"
  | "Wrong Product Return"
  | "Wrong Size/Model Return"
  | "Defective Product Return"
  | "Warranty Return"
  | "Exchange"
  | "Over-delivery Return"
  | "Customer Cancellation"
  | "Defective Product"
  | "Damaged Product"
  | "Wrong Product"
  | "Wrong Size/Model"
  | "Other";

export type SettlementType =
  | "Cash Refund"
  | "bKash/Bank Refund"
  | "Customer Credit"
  | "Due Deduction"
  | "Exchange";

export type ReturnCondition = "Sellable" | "Damaged" | "Warranty" | "Scrap";

export type ReturnStatus = "Completed" | "Pending" | "Approved" | "Rejected";

export interface ExchangeDetail {
  replacementProductId: string;
  replacementProductName: string;
  replacementProductSku: string;
  replacementUnitPrice: number;
  replacementQuantity: number;
  replacementTotal: number;
  priceDifference: number; // positive = customer pays extra, negative = store refunds/credits
  differenceSettledBy: string; // e.g. "Customer Paid Cash" | "Deducted via bKash" | "Customer Credit Given"
}

export interface SalesReturnItem {
  productId: string;
  productName: string;
  sku: string;
  unitPrice: number;
  soldQuantity: number;
  returnQuantity: number;
  reason: ReturnReason;
  condition: ReturnCondition;
}

export interface SalesReturnRecord {
  id: string;
  returnNo: string;
  invoiceNo: string;
  customer: string;
  customerPhone?: string;
  dateISO: string;
  date: string;
  items: SalesReturnItem[];
  totalRefundAmount: number;
  settlementType: SettlementType;
  refundAccount?: string;
  status: ReturnStatus;
  notes?: string;
  restocked: boolean;
  stockRouting?: "Sellable Stock" | "Damaged / Quarantine Stock" | "Warranty / Service Desk";
  originalInvoiceTotal?: number;
  netSaleAmount?: number;
  previousCustomerDue?: number;
  newCustomerDue?: number;
  exchange?: ExchangeDetail;
  approvedBy?: string;
}

export interface PurchaseReturnItem {
  productId: string;
  productName: string;
  sku: string;
  unitCost: number;
  orderedQuantity: number;
  returnQuantity: number;
  reason: ReturnReason;
}

export interface PurchaseReturnRecord {
  id: string;
  returnNo: string;
  poNo: string;
  supplierId: string;
  supplierName: string;
  dateISO: string;
  date: string;
  items: PurchaseReturnItem[];
  totalDebitAmount: number;
  status: ReturnStatus;
  notes?: string;
}

export const initialSalesReturns: SalesReturnRecord[] = [
  {
    id: "sr-01",
    returnNo: "SR-000101",
    invoiceNo: "SL-000125",
    customer: "Rahim Autos",
    customerPhone: "01711-234567",
    dateISO: "2024-11-24",
    date: "24 Nov 2024",
    items: [
      {
        productId: "bp-001",
        productName: "Brake Pad Front Set (Bajaj Pulsar 150)",
        sku: "BP-PUL-001",
        unitPrice: 700,
        soldQuantity: 2,
        returnQuantity: 1,
        reason: "Wrong Product Return",
        condition: "Sellable",
      },
    ],
    totalRefundAmount: 700,
    settlementType: "Cash Refund",
    refundAccount: "Cash in Hand (Counter Drawer)",
    status: "Completed",
    notes: "Customer ordered rear instead of front. Repackaged into sellable stock.",
    restocked: true,
    stockRouting: "Sellable Stock",
    originalInvoiceTotal: 2450,
    netSaleAmount: 1750,
    previousCustomerDue: 0,
    newCustomerDue: 0,
    approvedBy: "Store Manager",
  },
  {
    id: "sr-02",
    returnNo: "SR-000102",
    invoiceNo: "SL-000123",
    customer: "Walk-in Customer",
    customerPhone: "01819-000000",
    dateISO: "2024-11-23",
    date: "23 Nov 2024",
    items: [
      {
        productId: "sp-003",
        productName: "Spark Plug NGK CR8E",
        sku: "SPK-NGK-003",
        unitPrice: 400,
        soldQuantity: 2,
        returnQuantity: 1,
        reason: "Defective Product Return",
        condition: "Damaged",
      },
    ],
    totalRefundAmount: 400,
    settlementType: "Customer Credit",
    status: "Completed",
    notes: "Defective spark plug thread. Marked as damaged scrap; excluded from sellable inventory.",
    restocked: false,
    stockRouting: "Damaged / Quarantine Stock",
    originalInvoiceTotal: 1180,
    netSaleAmount: 780,
    previousCustomerDue: 180,
    newCustomerDue: 0,
    approvedBy: "QA Officer",
  },
  {
    id: "sr-03",
    returnNo: "SR-000103",
    invoiceNo: "SL-000120",
    customer: "Alif Enterprise",
    customerPhone: "01815-456789",
    dateISO: "2024-11-22",
    date: "22 Nov 2024",
    items: [
      {
        productId: "of-002",
        productName: "Engine Oil Filter (Yamaha FZ V2/V3)",
        sku: "FLT-OIL-002",
        unitPrice: 480,
        soldQuantity: 3,
        returnQuantity: 2,
        reason: "Customer Cancellation",
        condition: "Sellable",
      },
    ],
    totalRefundAmount: 960,
    settlementType: "Due Deduction",
    status: "Completed",
    notes: "Customer cancelled part of order. Deducted ৳960 from outstanding due.",
    restocked: true,
    stockRouting: "Sellable Stock",
    originalInvoiceTotal: 4500,
    netSaleAmount: 3540,
    previousCustomerDue: 500,
    newCustomerDue: 0,
    approvedBy: "Accounts Admin",
  },
];

export const initialPurchaseReturns: PurchaseReturnRecord[] = [
  {
    id: "pr-01",
    returnNo: "PR-000051",
    poNo: "PO-2024-001",
    supplierId: "sup-001",
    supplierName: "Dhaka Motors Ltd",
    dateISO: "2024-11-20",
    date: "20 Nov 2024",
    items: [
      {
        productId: "bp-001",
        productName: "Brake Pad Front Set (Bajaj Pulsar 150)",
        sku: "BP-PUL-001",
        unitCost: 550,
        orderedQuantity: 20,
        returnQuantity: 3,
        reason: "Defective Product",
      },
    ],
    totalDebitAmount: 1650,
    status: "Completed",
    notes: "Defective batch returned to supplier. Debit note issued.",
  },
  {
    id: "pr-02",
    returnNo: "PR-000052",
    poNo: "PO-2024-003",
    supplierId: "sup-002",
    supplierName: "Bengal Auto Agency",
    dateISO: "2024-11-18",
    date: "18 Nov 2024",
    items: [
      {
        productId: "of-002",
        productName: "Engine Oil Filter (Yamaha FZ V2/V3)",
        sku: "FLT-OIL-002",
        unitCost: 380,
        orderedQuantity: 25,
        returnQuantity: 5,
        reason: "Damaged Product",
      },
    ],
    totalDebitAmount: 1900,
    status: "Completed",
    notes: "Filter boxes crushed during supplier transport.",
  },
];

const PURCHASE_RETURNS_STORAGE_KEY = "erp_purchase_returns_store";
const SALES_RETURNS_STORAGE_KEY = "erp_sales_returns_store";

export function loadStoredPurchaseReturns(): PurchaseReturnRecord[] {
  if (typeof window === "undefined") return initialPurchaseReturns;
  try {
    const raw = localStorage.getItem(PURCHASE_RETURNS_STORAGE_KEY);
    if (!raw) return initialPurchaseReturns;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return initialPurchaseReturns;
    return parsed;
  } catch {
    return initialPurchaseReturns;
  }
}

export function saveStoredPurchaseReturns(records: PurchaseReturnRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(PURCHASE_RETURNS_STORAGE_KEY, JSON.stringify(records));
  } catch (err) {
    console.error("Failed to save purchase returns:", err);
  }
}

export function loadStoredSalesReturns(): SalesReturnRecord[] {
  if (typeof window === "undefined") return initialSalesReturns;
  try {
    const raw = localStorage.getItem(SALES_RETURNS_STORAGE_KEY);
    if (!raw) return initialSalesReturns;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return initialSalesReturns;
    return parsed;
  } catch {
    return initialSalesReturns;
  }
}

export function saveStoredSalesReturns(records: SalesReturnRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SALES_RETURNS_STORAGE_KEY, JSON.stringify(records));
  } catch (err) {
    console.error("Failed to save sales returns:", err);
  }
}
