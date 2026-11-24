export type AuditAction =
  | "CREATE"
  | "EDIT"
  | "DELETE"
  | "VOID"
  | "RECONCILE"
  | "OVERRIDE"
  | "BALANCE_ADJUST"
  | "RETURN";

export type AuditEntityType =
  | "Sales Invoice"
  | "Expense Voucher"
  | "Cash Transaction"
  | "Customer Ledger"
  | "Supplier Ledger"
  | "Inventory Stock"
  | "Purchase Return"
  | "Daily Cash Closing";

export interface AuditLogEntry {
  id: string;
  timestampISO: string;
  timestampLabel: string;
  action: AuditAction;
  entityType: AuditEntityType;
  entityId: string;
  referenceNo: string;
  performedBy: string;
  reason: string;
  oldValues?: Record<string, any>;
  newValues?: Record<string, any>;
  notes?: string;
}

export const initialAuditLogs: AuditLogEntry[] = [
  {
    id: "aud-001",
    timestampISO: "2024-11-24T18:30:00.000Z",
    timestampLabel: "24 Nov 2024, 06:30 PM",
    action: "RECONCILE",
    entityType: "Daily Cash Closing",
    entityId: "acc-cash",
    referenceNo: "REC-2024-11-24",
    performedBy: "Store Manager",
    reason: "Evening Cash Drawer Physical Count Reconciliation",
    oldValues: { systemBalance: 48500 },
    newValues: { physicalCount: 48500, discrepancy: 0 },
    notes: "Physical cash matched system balance with 0 discrepancy.",
  },
  {
    id: "aud-002",
    timestampISO: "2024-11-23T14:15:00.000Z",
    timestampLabel: "23 Nov 2024, 02:15 PM",
    action: "BALANCE_ADJUST",
    entityType: "Customer Ledger",
    entityId: "cus-003",
    referenceNo: "ADJ-CUS-003",
    performedBy: "Admin / Owner",
    reason: "Opening Balance Correction",
    oldValues: { previousDue: 18500 },
    newValues: { correctedDue: 16500, adjustment: -2000 },
    notes: "Correction based on physical ledger voucher duplicate slip entry.",
  },
  {
    id: "aud-003",
    timestampISO: "2024-11-22T11:45:00.000Z",
    timestampLabel: "22 Nov 2024, 11:45 AM",
    action: "VOID",
    entityType: "Expense Voucher",
    entityId: "exp-099",
    referenceNo: "EXP-2024-099",
    performedBy: "Accountant",
    reason: "Duplicate Entry Void",
    oldValues: { amount: 650, account: "Cash in Hand", category: "Tea & Snacks" },
    newValues: { status: "Voided", amountReverted: 650 },
    notes: "Accidental double-entry for morning staff refreshment.",
  },
  {
    id: "aud-004",
    timestampISO: "2024-11-21T16:20:00.000Z",
    timestampLabel: "21 Nov 2024, 04:20 PM",
    action: "RETURN",
    entityType: "Purchase Return",
    entityId: "pr-01",
    referenceNo: "PR-2024-001",
    performedBy: "Store Manager",
    reason: "Defective Brake Shoes Vendor Return",
    oldValues: { supplierBillDue: 45000, stock: 35 },
    newValues: { supplierBillDue: 39500, stock: 25, debitAmount: 5500 },
    notes: "Debit note issued to supplier and 10 pcs removed from inventory.",
  },
];

export const AUDIT_STORAGE_KEY = "erp_audit_logs_data";

export function loadStoredAuditLogs(): AuditLogEntry[] {
  if (typeof window === "undefined") return initialAuditLogs;
  try {
    const raw = localStorage.getItem(AUDIT_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(initialAuditLogs));
      return initialAuditLogs;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return initialAuditLogs;
    return parsed;
  } catch {
    return initialAuditLogs;
  }
}

export function saveStoredAuditLogs(logs: AuditLogEntry[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(logs));
    window.dispatchEvent(new CustomEvent("erp_audit_logs_updated", { detail: logs }));
  } catch (err) {
    console.error("Failed to save audit logs to localStorage:", err);
  }
}

export function recordAuditLog(entry: Omit<AuditLogEntry, "id" | "timestampISO" | "timestampLabel">): AuditLogEntry {
  const now = new Date();
  const newEntry: AuditLogEntry = {
    ...entry,
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestampISO: now.toISOString(),
    timestampLabel: now.toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }),
  };

  const current = loadStoredAuditLogs();
  const updated = [newEntry, ...current];
  saveStoredAuditLogs(updated);
  return newEntry;
}
