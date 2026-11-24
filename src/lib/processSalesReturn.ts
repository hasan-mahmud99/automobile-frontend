import {
  loadStoredProducts,
  saveStoredProducts,
  type Product,
} from "@/data/products";
import {
  loadStoredMovementRecords,
  saveStoredMovementRecords,
  type InventoryMovementRecord,
} from "@/data/inventoryReports";
import {
  getStoredSalesInvoices,
  saveStoredSalesInvoices,
  type SalesInvoice,
} from "@/data/sales";
import {
  loadStoredReceivables,
  saveStoredReceivables,
  type ReceivableRecord,
} from "@/data/receivables";
import {
  loadStoredCustomers,
  saveStoredCustomers,
} from "@/data/customers";
import {
  loadStoredTransactions,
  saveStoredTransactions,
  loadStoredAccountBalances,
  saveStoredAccountBalances,
  type CashTransaction,
} from "@/data/accounts";
import {
  loadStoredSalesReturns,
  saveStoredSalesReturns,
  type SalesReturnRecord,
} from "@/data/returns";

export interface ReturnProcessResult {
  success: boolean;
  message: string;
  returnRecord: SalesReturnRecord;
  stockEffect: {
    restockedSellableQty: number;
    quarantinedDamagedQty: number;
    warrantyQty: number;
    exchangeOutQty: number;
    summary: string;
  };
  invoiceEffect: {
    invoiceNo: string;
    originalTotal: number;
    returnAdjustment: number;
    netSale: number;
    dueAdjusted: number;
  };
  customerEffect: {
    customerName: string;
    previousDue: number;
    newDue: number;
    creditNoteIssued: number;
  };
  accountsEffect: {
    settlement: string;
    cashflowImpact: number;
    accountImpacted?: string;
  };
}

export function executeSalesReturn(record: SalesReturnRecord): ReturnProcessResult {
  if (typeof window === "undefined") {
    return {
      success: false,
      message: "Browser environment required.",
      returnRecord: record,
      stockEffect: { restockedSellableQty: 0, quarantinedDamagedQty: 0, warrantyQty: 0, exchangeOutQty: 0, summary: "" },
      invoiceEffect: { invoiceNo: record.invoiceNo, originalTotal: 0, returnAdjustment: 0, netSale: 0, dueAdjusted: 0 },
      customerEffect: { customerName: record.customer, previousDue: 0, newDue: 0, creditNoteIssued: 0 },
      accountsEffect: { settlement: record.settlementType, cashflowImpact: 0 },
    };
  }

  // 1. INVENTORY & STOCK UPDATE
  const allProducts = loadStoredProducts();
  const allMovements = loadStoredMovementRecords();
  let restockedSellableQty = 0;
  let quarantinedDamagedQty = 0;
  let warrantyQty = 0;
  let exchangeOutQty = 0;

  const updatedProducts = [...allProducts];
  const newMovements: InventoryMovementRecord[] = [];

  for (const item of record.items) {
    const prodIndex = updatedProducts.findIndex((p) => p.id === item.productId || p.code === item.sku);
    const matchedProduct = prodIndex !== -1 ? updatedProducts[prodIndex] : null;

    if (item.condition === "Sellable") {
      restockedSellableQty += item.returnQuantity;
      if (matchedProduct) {
        updatedProducts[prodIndex] = {
          ...matchedProduct,
          stock: matchedProduct.stock + item.returnQuantity,
        };
      }

      if (matchedProduct) {
        newMovements.push({
          id: `mov-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          dateISO: record.dateISO,
          date: record.date,
          referenceNo: record.returnNo,
          type: "Stock In",
          product: matchedProduct,
          warehouse: "Main Warehouse",
          quantity: item.returnQuantity,
          remarks: `Sales Return (Sellable) from ${record.invoiceNo} • Restocked to inventory`,
          unitPrice: item.unitPrice,
          totalValue: item.returnQuantity * item.unitPrice,
          performedBy: record.approvedBy || "Store Manager",
        });
      }
    } else if (item.condition === "Damaged") {
      quarantinedDamagedQty += item.returnQuantity;
      // Do NOT increment sellable stock! Prevent accidental resale of broken goods.
      if (matchedProduct) {
        newMovements.push({
          id: `mov-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          dateISO: record.dateISO,
          date: record.date,
          referenceNo: record.returnNo,
          type: "Adjustment",
          product: matchedProduct,
          warehouse: "Damaged / Quarantine Stock",
          quantity: item.returnQuantity,
          remarks: `Sales Return (Damaged) from ${record.invoiceNo} • Quarantined (Excluded from sellable stock)`,
          unitPrice: item.unitPrice,
          totalValue: item.returnQuantity * item.unitPrice,
          performedBy: record.approvedBy || "QA Inspector",
        });
      }
    } else {
      // Warranty / Service condition
      warrantyQty += item.returnQuantity;
      if (matchedProduct) {
        newMovements.push({
          id: `mov-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          dateISO: record.dateISO,
          date: record.date,
          referenceNo: record.returnNo,
          type: "Transfer",
          product: matchedProduct,
          warehouse: "Warranty / Service Desk",
          quantity: item.returnQuantity,
          remarks: `Sales Return (Warranty Claim) from ${record.invoiceNo} • Sent for vendor warranty inspection`,
          unitPrice: item.unitPrice,
          totalValue: item.returnQuantity * item.unitPrice,
          performedBy: record.approvedBy || "Service Desk",
        });
      }
    }
  }

  // Handle Exchange replacement item deduction if applicable
  if (record.exchange) {
    const exchangeProdIdx = updatedProducts.findIndex(
      (p) => p.id === record.exchange?.replacementProductId || p.code === record.exchange?.replacementProductSku
    );
    if (exchangeProdIdx !== -1) {
      const exProd = updatedProducts[exchangeProdIdx];
      updatedProducts[exchangeProdIdx] = {
        ...exProd,
        stock: Math.max(0, exProd.stock - record.exchange.replacementQuantity),
      };
      exchangeOutQty = record.exchange.replacementQuantity;

      newMovements.push({
        id: `mov-${Date.now()}-ex`,
        dateISO: record.dateISO,
        date: record.date,
        referenceNo: record.returnNo,
        type: "Stock Out",
        product: exProd,
        warehouse: "Main Warehouse",
        quantity: -record.exchange.replacementQuantity,
        remarks: `Replacement Item issued for Exchange on Return ${record.returnNo}`,
        unitPrice: record.exchange.replacementUnitPrice,
        totalValue: record.exchange.replacementTotal,
        performedBy: record.approvedBy || "Store Manager",
      });
    }
  }

  // Save stock and movement logs
  saveStoredProducts(updatedProducts);
  saveStoredMovementRecords([...newMovements, ...allMovements]);

  // 2. SALES INVOICE LINK & ADJUSTMENT
  const invoices = getStoredSalesInvoices();
  let invOriginalTotal = record.originalInvoiceTotal || 0;
  let invReturnAdjustment = record.totalRefundAmount;
  let invNetSale = record.netSaleAmount || (invOriginalTotal - invReturnAdjustment);
  let dueAdjustedOnInvoice = 0;

  const targetInvoiceIndex = invoices.findIndex((i) => i.invoiceNo === record.invoiceNo);
  if (targetInvoiceIndex !== -1) {
    const origInv = invoices[targetInvoiceIndex];
    invOriginalTotal = origInv.totalAmount;
    invNetSale = Math.max(0, origInv.totalAmount - invReturnAdjustment);

    // AUTOMATIC DUE DEDUCTION:
    // Any return on an invoice with an unpaid due automatically offsets the due first!
    const origDue = Number(origInv.due) || 0;
    dueAdjustedOnInvoice = Math.min(origDue, record.totalRefundAmount);
    const updatedDue = Math.max(0, origDue - dueAdjustedOnInvoice);

    const noteTag = `[Return ${record.returnNo}: -৳${invReturnAdjustment}${
      dueAdjustedOnInvoice > 0 ? `, Due Adjusted: -৳${dueAdjustedOnInvoice}` : ""
    }]`;
    const updatedNotes = origInv.notes
      ? (origInv.notes.includes(record.returnNo) ? origInv.notes : `${origInv.notes} • ${noteTag}`)
      : noteTag;

    invoices[targetInvoiceIndex] = {
      ...origInv,
      due: updatedDue,
      status: updatedDue === 0 ? "Paid" : "Due",
      notes: updatedNotes,
    };
    saveStoredSalesInvoices(invoices);
  }

  // 3. CUSTOMER DUE & RECEIVABLES UPDATE
  const receivables = loadStoredReceivables();
  let prevCustomerDue = record.previousCustomerDue ?? 0;
  let newCustomerDue = record.newCustomerDue ?? 0;
  let creditNoteIssued = 0;

  const custReceivableIndex = receivables.findIndex(
    (r) =>
      r.customerName.toLowerCase() === record.customer.toLowerCase() ||
      r.customerCode.toLowerCase() === (record.customer || "").toLowerCase()
  );

  if (custReceivableIndex !== -1) {
    const rec = receivables[custReceivableIndex];
    prevCustomerDue = rec.dueAmount;

    // Automatic customer due adjustment whenever due was reduced on invoice or settlement is Due Deduction
    const dueReduction = Math.max(
      dueAdjustedOnInvoice,
      record.settlementType === "Due Deduction" ? Math.min(rec.dueAmount, record.totalRefundAmount) : 0
    );
    newCustomerDue = Math.max(0, rec.dueAmount - dueReduction);
    receivables[custReceivableIndex] = {
      ...rec,
      dueAmount: newCustomerDue,
      status: newCustomerDue === 0 ? "Current" : rec.status,
    };
    saveStoredReceivables(receivables);
  }

  if (record.settlementType === "Customer Credit") {
    creditNoteIssued = record.totalRefundAmount;
  }

  // Also update Customers profile purchase stats if stored
  const customers = loadStoredCustomers();
  const customerIdx = customers.findIndex(
    (c) => c.name.toLowerCase() === record.customer.toLowerCase()
  );
  if (customerIdx !== -1) {
    const cust = customers[customerIdx];
    // Record return in customer profile
    customers[customerIdx] = {
      ...cust,
      totalPurchase: Math.max(0, cust.totalPurchase - record.totalRefundAmount),
    };
    saveStoredCustomers(customers);
  }

  // 4. ACCOUNTS & CASH/BANK TRANSACTION UPDATE
  let cashflowImpact = 0;
  let accountImpacted: string | undefined = undefined;

  const currentTxns = loadStoredTransactions();
  const currentBalances = loadStoredAccountBalances();
  const updatedBalances = [...currentBalances];

  if (record.settlementType === "Cash Refund") {
    // Only refund the REMAINING cash after invoice due has been deducted!
    const cashToRefund = Math.max(0, record.totalRefundAmount - dueAdjustedOnInvoice);
    if (cashToRefund > 0) {
      cashflowImpact = -cashToRefund;
      accountImpacted = "Cash in Hand (Counter Drawer)";

      const refundTxn: CashTransaction = {
        id: `txn-cr-${Date.now()}`,
        txnNo: `TXN-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
        dateISO: record.dateISO,
        date: record.date,
        type: "Outflow",
        category: "Customer Refund",
        accountName: accountImpacted,
        description: `Cash refund for Sales Return ${record.returnNo} (Invoice: ${record.invoiceNo})${
          dueAdjustedOnInvoice > 0 ? ` [Net of due deduction: -৳${dueAdjustedOnInvoice}]` : ""
        }`,
        amount: cashToRefund,
        referenceNo: record.returnNo,
      };

      saveStoredTransactions([refundTxn, ...currentTxns]);

      const cashAccIdx = updatedBalances.findIndex((b) => b.type === "Cash");
      if (cashAccIdx !== -1) {
        updatedBalances[cashAccIdx] = {
          ...updatedBalances[cashAccIdx],
          balance: Math.max(0, updatedBalances[cashAccIdx].balance - cashToRefund),
        };
        saveStoredAccountBalances(updatedBalances);
      }
    }
  } else if (record.settlementType === "bKash/Bank Refund") {
    cashflowImpact = -record.totalRefundAmount;
    accountImpacted = record.refundAccount || "bKash Merchant (01712-345678)";

    const refundTxn: CashTransaction = {
      id: `txn-dr-${Date.now()}`,
      txnNo: `TXN-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
      dateISO: record.dateISO,
      date: record.date,
      type: "Outflow",
      category: "Customer Refund",
      accountName: accountImpacted,
      description: `Digital refund for Sales Return ${record.returnNo} (Invoice: ${record.invoiceNo})`,
      amount: record.totalRefundAmount,
      referenceNo: record.returnNo,
    };

    saveStoredTransactions([refundTxn, ...currentTxns]);

    const accIdx = updatedBalances.findIndex((b) => b.name === accountImpacted);
    if (accIdx !== -1) {
      updatedBalances[accIdx] = {
        ...updatedBalances[accIdx],
        balance: updatedBalances[accIdx].balance - record.totalRefundAmount,
      };
      saveStoredAccountBalances(updatedBalances);
    }
  } else if (record.settlementType === "Exchange" && record.exchange) {
    if (record.exchange.priceDifference > 0) {
      // Customer paid the extra difference
      cashflowImpact = record.exchange.priceDifference;
      accountImpacted = "Cash in Hand (Counter Drawer)";

      const diffTxn: CashTransaction = {
        id: `txn-ex-${Date.now()}`,
        txnNo: `TXN-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
        dateISO: record.dateISO,
        date: record.date,
        type: "Inflow",
        category: "Sales Revenue",
        accountName: accountImpacted,
        description: `Exchange price difference collected for ${record.returnNo} (Replacement: ${record.exchange.replacementProductName})`,
        amount: record.exchange.priceDifference,
        referenceNo: record.returnNo,
      };
      saveStoredTransactions([diffTxn, ...currentTxns]);

      const cashAccIdx = updatedBalances.findIndex((b) => b.type === "Cash");
      if (cashAccIdx !== -1) {
        updatedBalances[cashAccIdx] = {
          ...updatedBalances[cashAccIdx],
          balance: updatedBalances[cashAccIdx].balance + record.exchange.priceDifference,
        };
        saveStoredAccountBalances(updatedBalances);
      }
    } else if (record.exchange.priceDifference < 0) {
      // Store refunded the difference
      const refundDiff = Math.abs(record.exchange.priceDifference);
      cashflowImpact = -refundDiff;
      accountImpacted = "Cash in Hand (Counter Drawer)";

      const diffTxn: CashTransaction = {
        id: `txn-exr-${Date.now()}`,
        txnNo: `TXN-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
        dateISO: record.dateISO,
        date: record.date,
        type: "Outflow",
        category: "Customer Refund",
        accountName: accountImpacted,
        description: `Exchange price difference refund on ${record.returnNo}`,
        amount: refundDiff,
        referenceNo: record.returnNo,
      };
      saveStoredTransactions([diffTxn, ...currentTxns]);

      const cashAccIdx = updatedBalances.findIndex((b) => b.type === "Cash");
      if (cashAccIdx !== -1) {
        updatedBalances[cashAccIdx] = {
          ...updatedBalances[cashAccIdx],
          balance: Math.max(0, updatedBalances[cashAccIdx].balance - refundDiff),
        };
        saveStoredAccountBalances(updatedBalances);
      }
    }
  }

  // 5. SAVE SALES RETURN RECORD
  const existingReturns = loadStoredSalesReturns();
  const enrichedRecord: SalesReturnRecord = {
    ...record,
    originalInvoiceTotal: invOriginalTotal,
    netSaleAmount: invNetSale,
    previousCustomerDue: prevCustomerDue,
    newCustomerDue: newCustomerDue,
    stockRouting:
      quarantinedDamagedQty > 0
        ? "Damaged / Quarantine Stock"
        : warrantyQty > 0
        ? "Warranty / Service Desk"
        : "Sellable Stock",
  };

  const updatedReturns = [enrichedRecord, ...existingReturns];
  saveStoredSalesReturns(updatedReturns);

  // Broadcast event to notify all listening components
  window.dispatchEvent(new CustomEvent("erp_sales_returns_updated", { detail: updatedReturns }));

  let stockSummary = "";
  if (restockedSellableQty > 0) stockSummary += `+${restockedSellableQty} pcs restored to Main Warehouse. `;
  if (quarantinedDamagedQty > 0) stockSummary += `${quarantinedDamagedQty} pcs quarantined in Damaged Stock. `;
  if (warrantyQty > 0) stockSummary += `${warrantyQty} pcs routed to Warranty Desk. `;
  if (exchangeOutQty > 0) stockSummary += `-${exchangeOutQty} pcs replacement issued.`;

  return {
    success: true,
    message: `Sales Return ${record.returnNo} executed successfully across all ERP modules.`,
    returnRecord: enrichedRecord,
    stockEffect: {
      restockedSellableQty,
      quarantinedDamagedQty,
      warrantyQty,
      exchangeOutQty,
      summary: stockSummary.trim(),
    },
    invoiceEffect: {
      invoiceNo: record.invoiceNo,
      originalTotal: invOriginalTotal,
      returnAdjustment: invReturnAdjustment,
      netSale: invNetSale,
      dueAdjusted: dueAdjustedOnInvoice,
    },
    customerEffect: {
      customerName: record.customer,
      previousDue: prevCustomerDue,
      newDue: newCustomerDue,
      creditNoteIssued,
    },
    accountsEffect: {
      settlement: record.settlementType,
      cashflowImpact,
      accountImpacted,
    },
  };
}
