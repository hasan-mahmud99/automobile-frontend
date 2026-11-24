import { formatCurrency } from "@/lib/currency";

export type BillPaymentStatus = "Due" | "Partially Paid" | "Paid";

export interface SupplierBillItem {
  productId: string;
  name: string;
  code: string;
  quantity: number;
  unitCost: number;
  totalCost: number;
}

export interface SupplierBill {
  id: string;
  billNo: string;
  poNo: string;
  supplierId: string;
  supplierName: string;
  supplierCode: string;
  billDate: string;
  dueDate: string;
  totalAmount: number;
  paidAmount: number;
  balanceDue: number;
  status: BillPaymentStatus;
  agingDays: number;
  items?: SupplierBillItem[];
  notes?: string;
}

export const initialSupplierBills: SupplierBill[] = [
  {
    id: "sb-01",
    billNo: "BILL-2024-089",
    poNo: "PO-2024-001",
    supplierId: "sup-001",
    supplierName: "Dhaka Motors Ltd",
    supplierCode: "SUP-001",
    billDate: "10 Nov 2024",
    dueDate: "25 Nov 2024",
    totalAmount: 18500,
    paidAmount: 10000,
    balanceDue: 8500,
    status: "Partially Paid",
    agingDays: 14,
    items: [
      { productId: "bp-001", name: "Brake Pad (Front)", code: "BP-001", quantity: 20, unitCost: 500, totalCost: 10000 },
      { productId: "of-002", name: "Oil Filter", code: "OF-002", quantity: 15, unitCost: 320, totalCost: 4800 },
      { productId: "sp-003", name: "Spark Plug", code: "SP-003", quantity: 14, unitCost: 250, totalCost: 3500 },
    ],
    notes: "Main warehouse batch stock replenishment.",
  },
  {
    id: "sb-02",
    billNo: "BILL-2024-090",
    poNo: "PO-2024-002",
    supplierId: "sup-002",
    supplierName: "Bengal Auto Agency",
    supplierCode: "SUP-002",
    billDate: "05 Nov 2024",
    dueDate: "20 Nov 2024",
    totalAmount: 24200,
    paidAmount: 0,
    balanceDue: 24200,
    status: "Due",
    agingDays: 19,
    items: [
      { productId: "cb-004", name: "Car Battery 12V", code: "CB-004", quantity: 4, unitCost: 4500, totalCost: 18000 },
      { productId: "lh-009", name: "LED Headlight", code: "LH-009", quantity: 5, unitCost: 1200, totalCost: 6000 },
    ],
    notes: "Direct procurement delivered via courier service.",
  },
  {
    id: "sb-03",
    billNo: "BILL-2024-091",
    poNo: "PO-2024-003",
    supplierId: "sup-003",
    supplierName: "Padma Spares & Hardware",
    supplierCode: "SUP-003",
    billDate: "28 Oct 2024",
    dueDate: "12 Nov 2024",
    totalAmount: 12000,
    paidAmount: 0,
    balanceDue: 12000,
    status: "Due",
    agingDays: 27,
    items: [
      { productId: "af-006", name: "Air Filter", code: "AF-006", quantity: 10, unitCost: 620, totalCost: 6200 },
      { productId: "bd-010", name: "Brake Disc", code: "BD-010", quantity: 3, unitCost: 1600, totalCost: 4800 },
    ],
  },
  {
    id: "sb-04",
    billNo: "BILL-2024-092",
    poNo: "PO-2024-004",
    supplierId: "sup-004",
    supplierName: "Apex Lubricants & Parts",
    supplierCode: "SUP-004",
    billDate: "15 Oct 2024",
    dueDate: "30 Oct 2024",
    totalAmount: 31000,
    paidAmount: 15000,
    balanceDue: 16000,
    status: "Partially Paid",
    agingDays: 40,
    items: [
      { productId: "lub-001", name: "Motul 7100 4T 10W-40 Synthetic Oil (1L)", code: "MO-7100", quantity: 20, unitCost: 1150, totalCost: 23000 },
      { productId: "lub-005", name: "Motul Chain Lube Road C2 Spray (400ml)", code: "MO-C2LUBE", quantity: 10, unitCost: 720, totalCost: 7200 },
    ],
    notes: "High priority due overdue 40+ days. Cheque issuance pending.",
  },
  {
    id: "sb-05",
    billNo: "BILL-2024-093",
    poNo: "PO-2024-005",
    supplierId: "sup-005",
    supplierName: "Karnaphuli Wheels",
    supplierCode: "SUP-005",
    billDate: "20 Nov 2024",
    dueDate: "05 Dec 2024",
    totalAmount: 9500,
    paidAmount: 0,
    balanceDue: 9500,
    status: "Due",
    agingDays: 4,
    items: [
      { productId: "sa-007", name: "Shock Absorber", code: "SA-007", quantity: 4, unitCost: 1800, totalCost: 7200 },
      { productId: "cp-008", name: "Clutch Plate Set", code: "CP-008", quantity: 2, unitCost: 950, totalCost: 1900 },
    ],
  },
];

const SUPPLIER_BILLS_STORAGE_KEY = "erp_supplier_bills_store";

export function loadStoredSupplierBills(): SupplierBill[] {
  if (typeof window === "undefined") return initialSupplierBills;
  try {
    const raw = localStorage.getItem(SUPPLIER_BILLS_STORAGE_KEY);
    if (!raw) return initialSupplierBills;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return initialSupplierBills;
    return parsed;
  } catch {
    return initialSupplierBills;
  }
}

export function saveStoredSupplierBills(bills: SupplierBill[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SUPPLIER_BILLS_STORAGE_KEY, JSON.stringify(bills));
  } catch (err) {
    console.error("Failed to save supplier bills:", err);
  }
}
