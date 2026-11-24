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
  loadStoredSupplierBills,
  saveStoredSupplierBills,
  type SupplierBill,
} from "@/data/supplierBills";
import {
  loadStoredSuppliers,
  updateStoredSupplier,
  type Supplier,
} from "@/data/suppliers";
import {
  loadStoredPurchaseReturns,
  saveStoredPurchaseReturns,
  type PurchaseReturnRecord,
} from "@/data/returns";

export interface PurchaseReturnProcessResult {
  success: boolean;
  message: string;
  returnRecord: PurchaseReturnRecord;
  stockEffect: {
    totalQtyDeducted: number;
    inventoryValueReduced: number;
    summary: string;
  };
  supplierEffect: {
    supplierName: string;
    debitAmount: number;
    billAdjusted?: string;
    newBillDue?: number;
    newAdvanceBalance?: number;
  };
}

export function executePurchaseReturn(record: PurchaseReturnRecord): PurchaseReturnProcessResult {
  if (typeof window === "undefined") {
    return {
      success: false,
      message: "Browser environment required.",
      returnRecord: record,
      stockEffect: { totalQtyDeducted: 0, inventoryValueReduced: 0, summary: "" },
      supplierEffect: { supplierName: record.supplierName, debitAmount: 0 },
    };
  }

  // 1. INVENTORY STOCK REDUCTION & VALUE RECALCULATION
  const products = loadStoredProducts();
  const movements = loadStoredMovementRecords();
  let totalQtyDeducted = 0;
  let inventoryValueReduced = 0;

  const updatedProducts = [...products];
  const newMovements: InventoryMovementRecord[] = [];

  for (const item of record.items) {
    const prodIdx = updatedProducts.findIndex(
      (p) => p.id === item.productId || (item.sku && p.code.toLowerCase() === item.sku.toLowerCase())
    );

    if (prodIdx !== -1) {
      const prod = updatedProducts[prodIdx];
      const newStock = Math.max(0, prod.stock - item.returnQuantity);
      const valDiff = item.returnQuantity * (item.unitCost || prod.purchasePrice || 0);

      totalQtyDeducted += item.returnQuantity;
      inventoryValueReduced += valDiff;

      updatedProducts[prodIdx] = {
        ...prod,
        stock: newStock,
      };

      // Create outbound inventory movement entry
      newMovements.push({
        id: `mov-pr-${Date.now()}-${item.productId}`,
        dateISO: record.dateISO,
        date: record.date,
        referenceNo: record.returnNo,
        type: "Adjustment",
        product: prod,
        warehouse: prod.warehouse || "Main Warehouse",
        quantity: -item.returnQuantity,
        remarks: `Returned to supplier ${record.supplierName}: ${item.reason} (${item.returnQuantity} pcs @ ৳${item.unitCost})`,
        unitPrice: item.unitCost,
        totalValue: item.returnQuantity * item.unitCost,
        performedBy: "Store Manager",
      });
    }
  }

  saveStoredProducts(updatedProducts);
  saveStoredMovementRecords([...newMovements, ...movements]);

  // Broadcast products update
  window.dispatchEvent(new CustomEvent("erp_products_updated", { detail: updatedProducts }));

  // 2. SUPPLIER PAYABLE / BILL DEBIT RECONCILIATION
  const bills = loadStoredSupplierBills();
  let billAdjusted: string | undefined;
  let newBillDue: number | undefined;
  let remainingDebit = record.totalDebitAmount;

  // Search for matching bill by PO # or Supplier
  const updatedBills = bills.map((b) => {
    if (remainingDebit <= 0) return b;

    const matchesPo = record.poNo && b.poNo.toLowerCase() === record.poNo.toLowerCase();
    const matchesSupplier =
      b.supplierId === record.supplierId ||
      b.supplierName.toLowerCase() === record.supplierName.toLowerCase();

    if ((matchesPo || matchesSupplier) && b.balanceDue > 0) {
      billAdjusted = b.billNo;
      const deduction = Math.min(b.balanceDue, remainingDebit);
      const updatedDue = Math.max(0, b.balanceDue - deduction);
      remainingDebit -= deduction;
      newBillDue = updatedDue;

      return {
        ...b,
        balanceDue: updatedDue,
        status: updatedDue === 0 ? ("Paid" as const) : ("Partially Paid" as const),
        notes: `${b.notes || ""}; Adjusted debit note ${record.returnNo} (-৳${deduction})`.trim(),
      };
    }
    return b;
  });

  saveStoredSupplierBills(updatedBills);
  window.dispatchEvent(new CustomEvent("erp_supplier_bills_updated", { detail: updatedBills }));

  // 3. IF DEBIT EXCEEDS UNPAID BILLS, CREDIT TO SUPPLIER'S ADVANCE BALANCE
  const suppliers = loadStoredSuppliers();
  let newAdvanceBalance: number | undefined;

  const targetSupplier = suppliers.find(
    (s) => s.id === record.supplierId || s.name.toLowerCase() === record.supplierName.toLowerCase()
  );

  if (targetSupplier) {
    let supAdv = targetSupplier.advanceBalance || 0;
    if (remainingDebit > 0) {
      supAdv += remainingDebit;
      newAdvanceBalance = supAdv;
    }

    updateStoredSupplier({
      ...targetSupplier,
      advanceBalance: supAdv,
    });
  }

  // 4. SAVE PURCHASE RETURN RECORD
  const existingReturns = loadStoredPurchaseReturns();
  const updatedReturns = [record, ...existingReturns.filter((r) => r.id !== record.id)];
  saveStoredPurchaseReturns(updatedReturns);
  window.dispatchEvent(new CustomEvent("erp_purchase_returns_updated", { detail: updatedReturns }));

  return {
    success: true,
    message: `Purchase Return ${record.returnNo} executed successfully. Inventory value reduced by ৳${inventoryValueReduced.toLocaleString()} and supplier payable debited by ৳${record.totalDebitAmount.toLocaleString()}.`,
    returnRecord: record,
    stockEffect: {
      totalQtyDeducted,
      inventoryValueReduced,
      summary: `Deducted ${totalQtyDeducted} pcs from warehouse stock. Total inventory value reduced by ৳${inventoryValueReduced.toLocaleString()}.`,
    },
    supplierEffect: {
      supplierName: record.supplierName,
      debitAmount: record.totalDebitAmount,
      billAdjusted,
      newBillDue,
      newAdvanceBalance,
    },
  };
}
