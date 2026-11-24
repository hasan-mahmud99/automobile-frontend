import { loadStoredReceivables, type ReceivableRecord } from "@/data/receivables";
import { getLiveLowStockRows, type LowStockRow } from "@/data/lowStockAlert";
import { loadStoredSupplierBills, type SupplierBill } from "@/data/supplierBills";
import { loadStoredPurchaseOrders, type PurchaseOrderRecord } from "@/data/purchaseOrders";
import { getStoredSalesInvoices, type SalesInvoice } from "@/data/sales";
import { formatCurrency } from "@/lib/currency";

export type NotificationSeverity = "critical" | "warning" | "info";
export type NotificationCategory = "due" | "stock" | "supplier" | "purchase" | "sale";

export interface NotificationDetail {
  label: string;
  value: string;
  tone?: "danger" | "warning" | "success" | "neutral";
}

export interface LiveNotificationItem {
  id: string;
  category: NotificationCategory;
  severity: NotificationSeverity;
  title: string;
  subjectLabel?: string;
  description: string;
  time: string;
  isRead: boolean;
  link: string;
  actionLabel?: string;
  sourceAmount?: number;
  badgeLabel?: string;
  details?: NotificationDetail[];
}

const READ_STORAGE_KEY = "automobile_erp_read_notifications";
const DISMISSED_POPUPS_KEY = "automobile_erp_dismissed_popups";

export function getReadNotificationIds(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = localStorage.getItem(READ_STORAGE_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

export function saveReadNotificationIds(ids: Set<string>): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(READ_STORAGE_KEY, JSON.stringify(Array.from(ids)));
    window.dispatchEvent(new CustomEvent("notificationsUpdated"));
  } catch (e) {
    console.error("Failed to save read notification IDs:", e);
  }
}

export function markNotificationAsRead(id: string): void {
  const current = getReadNotificationIds();
  current.add(id);
  saveReadNotificationIds(current);
}

export function markAllNotificationsAsRead(ids: string[]): void {
  const current = getReadNotificationIds();
  for (const id of ids) {
    current.add(id);
  }
  saveReadNotificationIds(current);
}

export function getDismissedPopupIds(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = sessionStorage.getItem(DISMISSED_POPUPS_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

export function dismissPopupNotification(id: string): void {
  if (typeof window === "undefined") return;
  try {
    const current = getDismissedPopupIds();
    current.add(id);
    sessionStorage.setItem(DISMISSED_POPUPS_KEY, JSON.stringify(Array.from(current)));
    window.dispatchEvent(new CustomEvent("notificationPopupDismissed", { detail: id }));
  } catch (e) {
    console.error("Failed to dismiss notification popup:", e);
  }
}

export function dismissAllPopupNotifications(ids?: string[]): void {
  if (typeof window === "undefined") return;
  try {
    const current = getDismissedPopupIds();
    if (ids && ids.length > 0) {
      for (const id of ids) {
        current.add(id);
      }
    } else {
      const all = getLiveNotifications();
      for (const item of all) {
        current.add(item.id);
      }
    }
    sessionStorage.setItem(DISMISSED_POPUPS_KEY, JSON.stringify(Array.from(current)));
    window.dispatchEvent(new CustomEvent("notificationPopupDismissed"));
  } catch (e) {
    console.error("Failed to dismiss all notification popups:", e);
  }
}

export function getLiveNotifications(): LiveNotificationItem[] {
  if (typeof window === "undefined") return [];

  const readIds = getReadNotificationIds();
  const items: LiveNotificationItem[] = [];

  // 1. Critical & Overdue Customer Dues
  try {
    const receivables = loadStoredReceivables();
    for (const rec of receivables) {
      if (rec.dueAmount > 0) {
        const isCritical = rec.status === "Critical" || (rec.agingDays !== null && rec.agingDays >= 30);
        const isOverdue = rec.status === "Overdue" || (rec.agingDays !== null && rec.agingDays >= 15);

        if (isCritical) {
          items.push({
            id: `due-critical-${rec.id || rec.customerCode}`,
            category: "due",
            severity: "critical",
            badgeLabel: "Critical Customer Due",
            subjectLabel: `Customer Due: ${rec.customerName}`,
            title: `Critical Due: ${rec.customerName}`,
            description: `Customer "${rec.customerName}" (${rec.customerCode}) has a critical overdue balance of ${formatCurrency(rec.dueAmount)} which has been unpaid for ${rec.agingDays ?? 30}+ days. Contact: ${rec.phone || rec.contactPerson || "N/A"}. Immediate payment collection is required.`,
            time: "Immediate Action Required",
            isRead: readIds.has(`due-critical-${rec.id || rec.customerCode}`),
            link: "/customers/receivables",
            actionLabel: "Collect Payment",
            sourceAmount: rec.dueAmount,
            details: [
              { label: "Customer Name", value: `${rec.customerName} (${rec.customerCode})` },
              { label: "Critical Due Amount", value: formatCurrency(rec.dueAmount), tone: "danger" },
              { label: "Overdue Duration", value: `${rec.agingDays ?? 30} days overdue`, tone: "danger" },
              { label: "Contact Phone", value: rec.phone || rec.contactPerson || "N/A" },
            ],
          });
        } else if (isOverdue) {
          items.push({
            id: `due-overdue-${rec.id || rec.customerCode}`,
            category: "due",
            severity: "warning",
            badgeLabel: "Overdue Customer Due",
            subjectLabel: `Customer Due: ${rec.customerName}`,
            title: `Overdue Due: ${rec.customerName}`,
            description: `Customer "${rec.customerName}" (${rec.customerCode}) has an unpaid overdue balance of ${formatCurrency(rec.dueAmount)} (${rec.agingDays ?? 15} days aging). Phone: ${rec.phone || "N/A"}.`,
            time: "Payment Due",
            isRead: readIds.has(`due-overdue-${rec.id || rec.customerCode}`),
            link: "/customers/receivables",
            actionLabel: "View Due",
            sourceAmount: rec.dueAmount,
            details: [
              { label: "Customer Name", value: `${rec.customerName} (${rec.customerCode})` },
              { label: "Overdue Amount", value: formatCurrency(rec.dueAmount), tone: "warning" },
              { label: "Aging", value: `${rec.agingDays ?? 15} days`, tone: "warning" },
              { label: "Contact Phone", value: rec.phone || rec.contactPerson || "N/A" },
            ],
          });
        }
      }
    }
  } catch (err) {
    console.warn("Could not load customer receivables for notifications:", err);
  }

  // 2. Out of Stock & Low Stock Product Alerts
  try {
    const lowStock = getLiveLowStockRows();
    for (const row of lowStock) {
      const isOutOfStock = row.product.stock === 0;
      const isCritical = row.urgency === "Critical" || row.product.stock <= 3;

      if (isOutOfStock) {
        items.push({
          id: `stock-out-${row.product.id}`,
          category: "stock",
          severity: "critical",
          badgeLabel: "Out of Stock (Zero Units)",
          subjectLabel: `Item Out of Stock: ${row.product.name}`,
          title: `Out of Stock: ${row.product.name}`,
          description: `Item "${row.product.name}" (${row.product.code}) has completely run out of stock (0 units remaining in inventory). Minimum required threshold is ${row.product.reorderLevel} units. Please reorder immediately to avoid missing sales.`,
          time: "Stock Depleted",
          isRead: readIds.has(`stock-out-${row.product.id}`),
          link: "/inventory/low-stock-alert",
          actionLabel: "Reorder Now",
          details: [
            { label: "Part / Item Name", value: `${row.product.name} (${row.product.code})` },
            { label: "Current In Stock", value: "0 units (Depleted)", tone: "danger" },
            { label: "Min Reorder Level", value: `${row.product.reorderLevel} units threshold` },
            { label: "Brand / Category", value: `${row.product.brand} • ${row.product.category}` },
          ],
        });
      } else if (isCritical) {
        items.push({
          id: `stock-crit-${row.product.id}`,
          category: "stock",
          severity: "critical",
          badgeLabel: "Critical Low Stock",
          subjectLabel: `Item at Low Stock: ${row.product.name}`,
          title: `Low Stock: ${row.product.name}`,
          description: `Item "${row.product.name}" (${row.product.code}) is critically low with only ${row.product.stock} units remaining (below reorder threshold of ${row.product.reorderLevel} units). Immediate restocking is recommended.`,
          time: "Stock Alert",
          isRead: readIds.has(`stock-crit-${row.product.id}`),
          link: "/inventory/low-stock-alert",
          actionLabel: "Order Stock",
          details: [
            { label: "Part / Item Name", value: `${row.product.name} (${row.product.code})` },
            { label: "Current In Stock", value: `${row.product.stock} units left`, tone: "danger" },
            { label: "Min Reorder Level", value: `${row.product.reorderLevel} units threshold` },
            { label: "Brand / Category", value: `${row.product.brand} • ${row.product.category}` },
          ],
        });
      } else {
        items.push({
          id: `stock-warn-${row.product.id}`,
          category: "stock",
          severity: "warning",
          badgeLabel: "Low Stock Warning",
          subjectLabel: `Item at Low Stock: ${row.product.name}`,
          title: `Low Stock: ${row.product.name}`,
          description: `Item "${row.product.name}" (${row.product.code}) has ${row.product.stock} units left in stock (reorder point is ${row.product.reorderLevel} units).`,
          time: "Low Inventory",
          isRead: readIds.has(`stock-warn-${row.product.id}`),
          link: "/inventory/low-stock-alert",
          actionLabel: "View Stock",
          details: [
            { label: "Part / Item Name", value: `${row.product.name} (${row.product.code})` },
            { label: "Current In Stock", value: `${row.product.stock} units`, tone: "warning" },
            { label: "Min Reorder Level", value: `${row.product.reorderLevel} units` },
            { label: "Brand / Category", value: `${row.product.brand} • ${row.product.category}` },
          ],
        });
      }
    }
  } catch (err) {
    console.warn("Could not load low stock items for notifications:", err);
  }

  // 3. Overdue Supplier Bills
  try {
    const supplierBills = loadStoredSupplierBills();
    for (const bill of supplierBills) {
      if (bill.balanceDue > 0 && (bill.agingDays > 0 || bill.status === "Due")) {
        const isCritical = bill.agingDays > 15;
        items.push({
          id: `bill-overdue-${bill.id}`,
          category: "supplier",
          severity: isCritical ? "critical" : "warning",
          badgeLabel: isCritical ? "Critical Supplier Bill" : "Supplier Bill Due",
          subjectLabel: `Supplier Bill Overdue: ${bill.supplierName}`,
          title: `${isCritical ? "Overdue" : "Due"} Bill: ${bill.supplierName}`,
          description: `Supplier "${bill.supplierName}" has unpaid bill #${bill.billNo} with an outstanding balance of ${formatCurrency(bill.balanceDue)} (${bill.agingDays} days overdue past ${bill.dueDate}).`,
          time: bill.agingDays > 0 ? `${bill.agingDays}d overdue` : "Bill Due",
          isRead: readIds.has(`bill-overdue-${bill.id}`),
          link: "/purchase/supplier-bills",
          actionLabel: "Pay Bill",
          sourceAmount: bill.balanceDue,
          details: [
            { label: "Supplier Name", value: bill.supplierName },
            { label: "Bill Reference", value: bill.billNo },
            { label: "Unpaid Balance", value: formatCurrency(bill.balanceDue), tone: isCritical ? "danger" : "warning" },
            { label: "Due Date & Age", value: `${bill.dueDate} (${bill.agingDays}d overdue)` },
          ],
        });
      }
    }
  } catch (err) {
    console.warn("Could not load supplier bills for notifications:", err);
  }

  // 4. Incomplete / Partially Received Purchase Orders
  try {
    const purchaseOrders = loadStoredPurchaseOrders();
    for (const po of purchaseOrders) {
      if (po.status === "Partially Received") {
        items.push({
          id: `po-partial-${po.id}`,
          category: "purchase",
          severity: "warning",
          badgeLabel: "Partially Received PO",
          title: `Partial Goods Received: ${po.poNo}`,
          description: `Shipment from ${po.supplierName} has missing items pending verification in Goods Received.`,
          time: "Pending GRN",
          isRead: readIds.has(`po-partial-${po.id}`),
          link: "/purchase/goods-received",
          actionLabel: "Verify GRN",
          details: [
            { label: "PO Reference", value: po.poNo },
            { label: "Supplier", value: po.supplierName },
            { label: "Status", value: "Partially Received (Missing Items)", tone: "warning" },
            { label: "Order Date", value: po.poDate },
          ],
        });
      }
    }
  } catch (err) {
    console.warn("Could not load purchase orders for notifications:", err);
  }

  // 5. Recent Sales Activity
  try {
    const sales = getStoredSalesInvoices();
    const recent = sales.slice(0, 2);
    for (const sale of recent) {
      items.push({
        id: `sale-recent-${sale.invoiceNo}`,
        category: "sale",
        severity: "info",
        badgeLabel: "Recent Sale",
        title: `Sale Completed: ${sale.invoiceNo}`,
        description: `Customer: ${sale.customer} • Total: ${formatCurrency(sale.totalAmount)} (${sale.status}).`,
        time: sale.time || "Recently",
        isRead: readIds.has(`sale-recent-${sale.invoiceNo}`),
        link: `/sales/${sale.invoiceNo}`,
        actionLabel: "View Invoice",
        sourceAmount: sale.totalAmount,
        details: [
          { label: "Invoice", value: sale.invoiceNo },
          { label: "Customer", value: sale.customer },
          { label: "Total Amount", value: formatCurrency(sale.totalAmount), tone: "success" },
          { label: "Payment Status", value: sale.status },
        ],
      });
    }
  } catch (err) {
    console.warn("Could not load sales invoices for notifications:", err);
  }

  // Sort: Critical severity first, then Warning, then Info
  const severityRank: Record<NotificationSeverity, number> = {
    critical: 1,
    warning: 2,
    info: 3,
  };

  items.sort((a, b) => {
    // Unread items come before read items
    if (a.isRead !== b.isRead) {
      return a.isRead ? 1 : -1;
    }
    // High severity first
    return severityRank[a.severity] - severityRank[b.severity];
  });

  return items;
}

