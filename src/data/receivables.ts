import { AlarmClock, Layers, Users, Wallet } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { getCustomerDetail, initialCustomers, loadStoredCustomers, updateStoredCustomer } from "@/data/customers";
import { getStoredSalesInvoices, saveStoredSalesInvoices } from "@/data/sales";
import type { OrderStatus } from "@/data/dashboard";
import { recordFinancialTransaction } from "@/data/accounts";
import type { Trend } from "@/lib/trend";
import { formatCurrency, formatNumber } from "@/lib/currency";

export type AgingStatus = "Current" | "Due Soon" | "Overdue" | "Critical";

export const agingStatuses: AgingStatus[] = ["Current", "Due Soon", "Overdue", "Critical"];

export const agingStatusToneClassName: Record<AgingStatus, string> = {
  Current: "bg-emerald-100 text-emerald-700",
  "Due Soon": "bg-amber-100 text-amber-700",
  Overdue: "bg-rose-100 text-rose-600",
  Critical: "bg-red-200 text-red-800",
};

export interface ReceivableRecord {
  id: string;
  customerCode: string;
  customerName: string;
  contactPerson: string;
  phone: string;
  totalSales: number;
  paidAmount: number;
  dueAmount: number;
  advanceBalance?: number;
  openingBalance?: number;
  agingDays: number | null;
  lastPaymentDateISO: string;
  lastPaymentDate: string;
  status: AgingStatus;
  totalInvoices: number;
}

interface ReceivableExtra {
  agingDays: number | null;
  status: AgingStatus;
  lastPaymentDateISO: string;
  lastPaymentDate: string;
}

const receivableExtras: Record<string, ReceivableExtra> = {
  "cus-001": { agingDays: 32, status: "Overdue", lastPaymentDateISO: "2024-11-22", lastPaymentDate: "22 Nov 2024" },
  "cus-002": { agingDays: null, status: "Current", lastPaymentDateISO: "2024-11-20", lastPaymentDate: "20 Nov 2024" },
  "cus-003": { agingDays: 18, status: "Due Soon", lastPaymentDateISO: "2024-11-06", lastPaymentDate: "06 Nov 2024" },
  "cus-004": { agingDays: 25, status: "Overdue", lastPaymentDateISO: "2024-11-08", lastPaymentDate: "08 Nov 2024" },
  "cus-005": { agingDays: null, status: "Current", lastPaymentDateISO: "2024-11-12", lastPaymentDate: "12 Nov 2024" },
  "cus-006": { agingDays: 12, status: "Due Soon", lastPaymentDateISO: "2024-11-10", lastPaymentDate: "10 Nov 2024" },
  "cus-007": { agingDays: 7, status: "Due Soon", lastPaymentDateISO: "2024-11-18", lastPaymentDate: "18 Nov 2024" },
  "cus-008": { agingDays: null, status: "Current", lastPaymentDateISO: "2024-11-14", lastPaymentDate: "14 Nov 2024" },
  "cus-009": { agingDays: 65, status: "Critical", lastPaymentDateISO: "2024-11-03", lastPaymentDate: "03 Nov 2024" },
  "cus-010": { agingDays: null, status: "Current", lastPaymentDateISO: "2024-11-14", lastPaymentDate: "14 Nov 2024" },
};

export const initialReceivables: ReceivableRecord[] = initialCustomers
  .map((customer): ReceivableRecord | null => {
    const detail = getCustomerDetail(customer.customerId, initialCustomers);
    const extra = receivableExtras[customer.id];
    if (!detail || !extra) return null;

    return {
      id: customer.id,
      customerCode: customer.customerId,
      customerName: customer.name,
      contactPerson: customer.contactPerson,
      phone: customer.phone,
      totalSales: customer.totalPurchase,
      paidAmount: detail.paidAmount,
      dueAmount: detail.dueAmount,
      advanceBalance: customer.advanceBalance || 0,
      openingBalance: customer.openingBalance || 0,
      agingDays: extra.agingDays,
      lastPaymentDateISO: extra.lastPaymentDateISO,
      lastPaymentDate: extra.lastPaymentDate,
      status: extra.status,
      totalInvoices: detail.totalOrders,
    };
  })
  .filter((record): record is ReceivableRecord => record !== null);

export function getCollectionActivity(customerId: string) {
  const detail = getCustomerDetail(customerId);
  if (!detail) return [];

  return detail.recentPurchases
    .filter((purchase) => purchase.status === "Paid")
    .map((purchase) => ({
      date: purchase.date,
      amount: purchase.totalAmount,
      ref: purchase.invoiceNo,
    }));
}

export const totalReceivableAmount = 1248650;
export const totalOverdueAmount = 632400;
export const totalCollectedThisMonth = 518200;
export const totalDueCustomersCount = 28;
export const totalReceivableRecordCount = 28;
export const totalReceivablePages = 3;

export interface ReceivableStat {
  id: string;
  label: string;
  value: string;
  icon: LucideIcon;
  iconClassName: string;
  trend: Trend;
}

export const receivablesStats: ReceivableStat[] = [
  {
    id: "total-receivable",
    label: "Total Receivable",
    value: formatCurrency(totalReceivableAmount),
    icon: Wallet,
    iconClassName: "bg-blue-500 text-white",
    trend: { direction: "up", value: "+8%", sentiment: "good" },
  },
  {
    id: "overdue-amount",
    label: "Overdue Amount",
    value: formatCurrency(totalOverdueAmount),
    icon: AlarmClock,
    iconClassName: "bg-rose-500 text-white",
    trend: { direction: "up", value: "+15%", sentiment: "bad" },
  },
  {
    id: "collected-this-month",
    label: "Collected This Month",
    value: formatCurrency(totalCollectedThisMonth),
    icon: Layers,
    iconClassName: "bg-emerald-500 text-white",
    trend: { direction: "up", value: "+22%", sentiment: "good" },
  },
  {
    id: "due-customers",
    label: "Due Customers",
    value: formatNumber(totalDueCustomersCount),
    icon: Users,
    iconClassName: "bg-violet-500 text-white",
    trend: { direction: "up", value: "+12%", sentiment: "bad" },
  },
];

export const RECEIVABLES_STORAGE_KEY = "erp_receivables_store";

export function loadStoredReceivables(): ReceivableRecord[] {
  if (typeof window === "undefined") return initialReceivables;
  try {
    const raw = localStorage.getItem(RECEIVABLES_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(RECEIVABLES_STORAGE_KEY, JSON.stringify(initialReceivables));
      return initialReceivables;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return initialReceivables;
    }
    return parsed;
  } catch {
    return initialReceivables;
  }
}

export function saveStoredReceivables(records: ReceivableRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(RECEIVABLES_STORAGE_KEY, JSON.stringify(records));
    window.dispatchEvent(new CustomEvent("erp_receivables_updated", { detail: records }));
  } catch (err) {
    console.error("Failed to save receivables:", err);
  }
}

export function addStoredReceivable(record: ReceivableRecord): ReceivableRecord[] {
  const current = loadStoredReceivables();
  const existing = current.find(
    (r) =>
      r.id === record.id ||
      (record.customerCode && r.customerCode.toLowerCase() === record.customerCode.toLowerCase()) ||
      (record.customerName && r.customerName.toLowerCase() === record.customerName.toLowerCase()),
  );

  let updated: ReceivableRecord[];
  if (existing) {
    const merged: ReceivableRecord = {
      ...existing,
      ...record,
      id: existing.id || record.id,
      customerCode: existing.customerCode || record.customerCode,
      customerName: record.customerName || existing.customerName,
      contactPerson: record.contactPerson || existing.contactPerson,
      phone: record.phone !== "N/A" ? record.phone : existing.phone,
      totalSales: record.totalSales,
      paidAmount: record.paidAmount,
      dueAmount: record.dueAmount,
      advanceBalance: record.advanceBalance ?? existing.advanceBalance ?? 0,
      openingBalance: record.openingBalance ?? existing.openingBalance ?? 0,
      agingDays: record.agingDays ?? existing.agingDays ?? 0,
      status: record.status || existing.status || "Current",
      lastPaymentDate: record.lastPaymentDate || existing.lastPaymentDate,
      lastPaymentDateISO: record.lastPaymentDateISO || existing.lastPaymentDateISO,
      totalInvoices: Math.max((existing.totalInvoices || 0) + 1, record.totalInvoices || 1),
    };
    updated = [
      merged,
      ...current.filter(
        (r) =>
          r.id !== existing.id &&
          r.customerCode.toLowerCase() !== existing.customerCode.toLowerCase() &&
          r.customerName.toLowerCase() !== existing.customerName.toLowerCase(),
      ),
    ];
  } else {
    updated = [record, ...current.filter((r) => r.id !== record.id)];
  }

  saveStoredReceivables(updated);
  return updated;
}

export function updateStoredReceivable(record: ReceivableRecord): ReceivableRecord[] {
  const current = loadStoredReceivables();
  const updated = current.map((item) => (item.id === record.id ? record : item));
  saveStoredReceivables(updated);
  return updated;
}

export function deleteStoredReceivable(id: string): ReceivableRecord[] {
  const current = loadStoredReceivables();
  const updated = current.filter((item) => item.id !== id);
  saveStoredReceivables(updated);
  return updated;
}

export function computeReceivableStats(records: ReceivableRecord[]): ReceivableStat[] {
  const totalReceivable = records.reduce((sum, r) => sum + r.dueAmount, 0);
  const overdueAmount = records
    .filter((r) => r.status === "Overdue" || r.status === "Critical")
    .reduce((sum, r) => sum + r.dueAmount, 0);
  const collectedThisMonth = records.reduce((sum, r) => sum + r.paidAmount, 0);
  const dueCustomersCount = records.filter((r) => r.dueAmount > 0).length;

  return [
    {
      id: "total-receivable",
      label: "Total Receivable",
      value: formatCurrency(totalReceivable),
      icon: Wallet,
      iconClassName: "bg-blue-500 text-white",
      trend: { direction: "up", value: "+8%", sentiment: "good" },
    },
    {
      id: "overdue-amount",
      label: "Overdue Amount",
      value: formatCurrency(overdueAmount),
      icon: AlarmClock,
      iconClassName: "bg-rose-500 text-white",
      trend: { direction: "up", value: "+15%", sentiment: "bad" },
    },
    {
      id: "collected-this-month",
      label: "Collected This Month",
      value: formatCurrency(collectedThisMonth),
      icon: Layers,
      iconClassName: "bg-emerald-500 text-white",
      trend: { direction: "up", value: "+22%", sentiment: "good" },
    },
    {
      id: "due-customers",
      label: "Due Customers",
      value: formatNumber(dueCustomersCount),
      icon: Users,
      iconClassName: "bg-violet-500 text-white",
      trend: { direction: "up", value: "+12%", sentiment: "bad" },
    },
  ];
}

export interface CustomerInvoiceDueItem {
  id: string;
  invoiceNo: string;
  date: string;
  dateISO: string;
  totalAmount: number;
  paid: number;
  due: number;
  status: OrderStatus;
}

export function getCustomerDueInvoices(customerNameOrCode: string): CustomerInvoiceDueItem[] {
  if (typeof window === "undefined") return [];
  const stored = getStoredSalesInvoices();
  const lower = customerNameOrCode.toLowerCase().trim();

  const customerInvoices = stored.filter((inv) => {
    const invCust = (inv.customer || "").toLowerCase().trim();
    return invCust === lower || invCust.includes(lower) || lower.includes(invCust);
  });

  return customerInvoices
    .filter((inv) => (inv.due && inv.due > 0) || inv.status !== "Paid")
    .map((inv) => ({
      id: inv.id,
      invoiceNo: inv.invoiceNo,
      date: inv.date,
      dateISO: inv.dateISO,
      totalAmount: inv.totalAmount,
      paid: inv.paid || 0,
      due: typeof inv.due === "number" && inv.due > 0 ? inv.due : Math.max(0, inv.totalAmount - (inv.paid || 0)),
      status: inv.status,
    }))
    .sort((a, b) => a.dateISO.localeCompare(b.dateISO));
}

export interface AllocatePaymentParams {
  record: ReceivableRecord;
  paidAmount: number;
  paymentMethod: string;
  reference: string;
  allocationMode: "fifo" | "manual";
  manualAllocations?: Record<string, number>;
  notes?: string;
}

export interface AllocatePaymentResult {
  updatedRecord: ReceivableRecord;
  excessCreditedToAdvance: number;
  allocatedInvoices: { invoiceNo: string; allocated: number; newDue: number; status: string }[];
}

export function processCustomerPaymentAllocation(params: AllocatePaymentParams): AllocatePaymentResult {
  const { record, paidAmount, paymentMethod, reference, allocationMode, manualAllocations = {} } = params;
  const storedInvoices = getStoredSalesInvoices();
  const customerDueInvoices = getCustomerDueInvoices(record.customerName || record.customerCode);

  let remainingToAllocate = paidAmount;
  const allocatedInvoices: { invoiceNo: string; allocated: number; newDue: number; status: string }[] = [];
  const invoiceUpdates = new Map<string, { paid: number; due: number; status: OrderStatus }>();

  if (allocationMode === "fifo") {
    for (const inv of customerDueInvoices) {
      if (remainingToAllocate <= 0) break;
      const alloc = Math.min(inv.due, remainingToAllocate);
      const newPaid = inv.paid + alloc;
      const newDue = Math.max(0, inv.due - alloc);
      const newStatus: OrderStatus = newDue === 0 ? "Paid" : "Due";

      invoiceUpdates.set(inv.invoiceNo, { paid: newPaid, due: newDue, status: newStatus });
      allocatedInvoices.push({ invoiceNo: inv.invoiceNo, allocated: alloc, newDue, status: newStatus });
      remainingToAllocate -= alloc;
    }
  } else {
    for (const inv of customerDueInvoices) {
      const manualAlloc = manualAllocations[inv.invoiceNo] || 0;
      if (manualAlloc > 0) {
        const alloc = Math.min(inv.due, manualAlloc);
        const newPaid = inv.paid + alloc;
        const newDue = Math.max(0, inv.due - alloc);
        const newStatus: OrderStatus = newDue === 0 ? "Paid" : "Due";

        invoiceUpdates.set(inv.invoiceNo, { paid: newPaid, due: newDue, status: newStatus });
        allocatedInvoices.push({ invoiceNo: inv.invoiceNo, allocated: alloc, newDue, status: newStatus });
        remainingToAllocate -= alloc;
      }
    }
  }

  // Update sales invoices in store
  if (invoiceUpdates.size > 0) {
    const updatedInvoices = storedInvoices.map((inv) => {
      const update = invoiceUpdates.get(inv.invoiceNo);
      if (update) {
        return {
          ...inv,
          paid: update.paid,
          due: update.due,
          status: update.status,
        };
      }
      return inv;
    });
    saveStoredSalesInvoices(updatedInvoices);
  }

  const totalDueBefore = record.dueAmount;
  const duePaymentAmount = Math.min(paidAmount, totalDueBefore);
  const excessAmount = Math.max(0, paidAmount - totalDueBefore);

  const newDueAmount = Math.max(0, totalDueBefore - paidAmount);
  const newAdvanceBalance = (record.advanceBalance || 0) + excessAmount;
  const newPaidAmount = record.paidAmount + paidAmount;

  const today = new Date();
  const todayLabel = today.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  const todayISO = today.toISOString().split("T")[0];

  const updatedRecord: ReceivableRecord = {
    ...record,
    paidAmount: newPaidAmount,
    dueAmount: newDueAmount,
    advanceBalance: newAdvanceBalance,
    status: newDueAmount === 0 ? "Current" : record.status,
    lastPaymentDate: todayLabel,
    lastPaymentDateISO: todayISO,
  };

  updateStoredReceivable(updatedRecord);

  // Sync Customer in Customer list
  const storedCusts = loadStoredCustomers();
  const custMatch = storedCusts.find(
    (c) =>
      c.customerId.toLowerCase() === record.customerCode.toLowerCase() ||
      c.id.toLowerCase() === record.id.toLowerCase() ||
      c.name.toLowerCase() === record.customerName.toLowerCase()
  );
  if (custMatch) {
    updateStoredCustomer({
      ...custMatch,
      advanceBalance: newAdvanceBalance,
    });
  }

  // Synchronize with Cash Book in accounts.ts
  if (duePaymentAmount > 0) {
    recordFinancialTransaction({
      type: "Inflow",
      category: "Customer Due Collection",
      accountName: paymentMethod,
      description: `Due collection from ${record.customerName} (${allocatedInvoices.map((a) => a.invoiceNo).join(", ") || "General Due"})`,
      amount: duePaymentAmount,
      referenceNo: reference,
      dateISO: todayISO,
    });
  }

  if (excessAmount > 0) {
    recordFinancialTransaction({
      type: "Inflow",
      category: "Customer Advance Deposit",
      accountName: paymentMethod,
      description: `Advance deposit / excess payment from ${record.customerName} credited to wallet`,
      amount: excessAmount,
      referenceNo: `${reference}-ADV`,
      dateISO: todayISO,
    });
  }

  return {
    updatedRecord,
    excessCreditedToAdvance: excessAmount,
    allocatedInvoices,
  };
}

export interface AdjustCustomerBalanceParams {
  record: ReceivableRecord;
  adjustmentType: "increase" | "decrease" | "set_opening";
  adjustmentAmount: number;
  reason: string;
  notes?: string;
}

export function adjustCustomerBalance(params: AdjustCustomerBalanceParams): ReceivableRecord {
  const { record, adjustmentType, adjustmentAmount, reason } = params;
  let newDue = record.dueAmount;
  let newOpening = record.openingBalance || 0;

  if (adjustmentType === "set_opening") {
    const diff = adjustmentAmount - newOpening;
    newOpening = adjustmentAmount;
    newDue = Math.max(0, newDue + diff);
  } else if (adjustmentType === "increase") {
    newDue += adjustmentAmount;
  } else if (adjustmentType === "decrease") {
    newDue = Math.max(0, newDue - adjustmentAmount);
  }

  const updatedRecord: ReceivableRecord = {
    ...record,
    dueAmount: newDue,
    openingBalance: newOpening,
    status: newDue === 0 ? "Current" : record.status,
  };

  updateStoredReceivable(updatedRecord);

  // Sync customer
  const storedCusts = loadStoredCustomers();
  const custMatch = storedCusts.find(
    (c) =>
      c.customerId.toLowerCase() === record.customerCode.toLowerCase() ||
      c.id.toLowerCase() === record.id.toLowerCase() ||
      c.name.toLowerCase() === record.customerName.toLowerCase()
  );
  if (custMatch) {
    updateStoredCustomer({
      ...custMatch,
      openingBalance: newOpening,
    });
  }

  // Audit entry in Cash Book if opening balance adjustment has financial impact
  const todayISO = new Date().toISOString().split("T")[0];
  recordFinancialTransaction({
    type: adjustmentType === "increase" ? "Inflow" : "Outflow",
    category: "Opening Balance Adjustment",
    description: `Customer balance adjustment for ${record.customerName}: ${reason} (৳${adjustmentAmount})`,
    amount: adjustmentAmount,
    referenceNo: `ADJ-${Date.now().toString().slice(-4)}`,
    dateISO: todayISO,
  });

  return updatedRecord;
}


