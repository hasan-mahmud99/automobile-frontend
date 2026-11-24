"use client";

import { AlertCircle, CheckCircle2, CheckCheck } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import FormActionsBar from "@/components/common/FormActionsBar";
import ReceivingDetailsCard from "@/components/inventory/ReceivingDetailsCard";
import StockInInformationCard from "@/components/inventory/StockInInformationCard";
import StockInPageHeader from "@/components/inventory/StockInPageHeader";
import StockInPaymentCard from "@/components/inventory/StockInPaymentCard";
import StockInProductsCard from "@/components/inventory/StockInProductsCard";
import StockInSummaryCard from "@/components/inventory/StockInSummaryCard";
import { toDateInputValue } from "@/data/purchase";
import {
  generateGrnNumber,
  loadStoredGrnRecords,
  saveStoredGrnRecords,
  type GoodsReceivedItem,
  type GoodsReceivedRecord,
} from "@/data/goodsReceived";
import {
  createReceiveLineFromProduct,
  createReceiveLinesFromPurchaseOrder,
  warehouses,
  type StockInReceiveLine,
  type Warehouse,
} from "@/data/stockIn";
import {
  initialPurchaseOrders,
  loadStoredPurchaseOrders,
  saveStoredPurchaseOrders,
  type PurchaseOrderRecord,
  type PurchaseOrderStatus,
} from "@/data/purchaseOrders";
import { loadStoredProducts, saveStoredProducts, type Product } from "@/data/products";
import {
  formatMovementDate,
  loadStoredMovementRecords,
  saveStoredMovementRecords,
  type InventoryMovementRecord,
} from "@/data/inventoryReports";
import {
  loadStoredAccountBalances,
  recordFinancialTransaction,
  type AccountBalance,
} from "@/data/accounts";
import {
  loadStoredSupplierBills,
  saveStoredSupplierBills,
  type SupplierBill,
} from "@/data/supplierBills";
import { formatCurrency } from "@/lib/currency";

interface ActionMessage {
  type: "success" | "error";
  text: string;
}

const RECEIVING_DATE_DEFAULT = toDateInputValue(new Date());
const INITIAL_GRN_SEQUENCE = 43;

export default function StockInWorkspace() {
  const [grnSequence, setGrnSequence] = useState(INITIAL_GRN_SEQUENCE);
  const [orders, setOrders] = useState<PurchaseOrderRecord[]>([]);
  const [selectedPurchaseOrder, setSelectedPurchaseOrder] = useState<PurchaseOrderRecord>(initialPurchaseOrders[0]);
  const [lines, setLines] = useState<StockInReceiveLine[]>([]);
  const [receivingDate, setReceivingDate] = useState(RECEIVING_DATE_DEFAULT);
  const [warehouse, setWarehouse] = useState<Warehouse>(warehouses[0]);
  const [receivedBy, setReceivedBy] = useState("Admin");
  const [remarks, setRemarks] = useState("");
  const [actionMessage, setActionMessage] = useState<ActionMessage | null>(null);

  // Financial & Payment Settlement state
  const [paymentMode, setPaymentMode] = useState<"full" | "partial" | "due">("full");
  const [amountPaid, setAmountPaid] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [selectedAccountId, setSelectedAccountId] = useState<string>("");
  const [accounts, setAccounts] = useState<AccountBalance[]>([]);

  // Hydrate stored purchase orders and active account balances from localStorage
  useEffect(() => {
    const loadedOrders = loadStoredPurchaseOrders();
    setOrders(loadedOrders);

    const loadedAccounts = loadStoredAccountBalances();
    setAccounts(loadedAccounts);
    if (loadedAccounts.length > 0) {
      setSelectedAccountId(loadedAccounts[0].id);
    }

    // Prioritize orders that have remaining items to receive and are not Completed or Cancelled
    const firstReceivable =
      loadedOrders.find((po) => {
        const ord = po.lines.reduce((s, l) => s + l.orderedQty, 0);
        const rec = po.lines.reduce((s, l) => s + (l.alreadyReceivedQty || 0), 0);
        return ord - rec > 0 && po.status !== "Completed" && po.status !== "Cancelled";
      }) || loadedOrders[0] || initialPurchaseOrders[0];

    setSelectedPurchaseOrder(firstReceivable);
    setLines(createReceiveLinesFromPurchaseOrder(firstReceivable));
    if (firstReceivable.warehouse) setWarehouse(firstReceivable.warehouse);

    function handleSync() {
      const freshOrders = loadStoredPurchaseOrders();
      setOrders(freshOrders);
      const freshAccounts = loadStoredAccountBalances();
      setAccounts(freshAccounts);
    }

    window.addEventListener("erp_purchase_orders_updated", handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      window.removeEventListener("erp_purchase_orders_updated", handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  useEffect(() => {
    if (!actionMessage) return;
    const timer = window.setTimeout(() => setActionMessage(null), 5000);
    return () => window.clearTimeout(timer);
  }, [actionMessage]);

  const totalItems = lines.length;
  const totalQuantity = lines.reduce((sum, line) => sum + line.receiveQty, 0);
  const totalValue = lines.reduce((sum, line) => sum + line.receiveQty * line.unitCost, 0);

  function handleSelectPurchaseOrder(purchaseOrder: PurchaseOrderRecord) {
    setSelectedPurchaseOrder(purchaseOrder);
    setLines(createReceiveLinesFromPurchaseOrder(purchaseOrder));
    if (purchaseOrder.warehouse) {
      setWarehouse(purchaseOrder.warehouse);
    }
  }

  function handleAddLine(newLine: StockInReceiveLine) {
    const existingIndex = lines.findIndex(
      (line) => line.productId === newLine.productId || line.code.toLowerCase() === newLine.code.toLowerCase()
    );

    if (existingIndex >= 0) {
      setLines((current) =>
        current.map((line, idx) =>
          idx === existingIndex
            ? {
                ...line,
                receiveQty: line.receiveQty + newLine.receiveQty,
                unitCost: newLine.unitCost || line.unitCost,
              }
            : line
        )
      );
      setActionMessage({
        type: "success",
        text: `Increased receiving quantity for "${newLine.name}" by ${newLine.receiveQty}.`,
      });
    } else {
      setLines((current) => [...current, newLine]);
      setActionMessage({
        type: "success",
        text: `Added "${newLine.name}" (${newLine.code}) to received items list.`,
      });
    }
  }

  function handleReceiveQtyChange(id: string, receiveQty: number) {
    setLines((current) => current.map((line) => (line.id === id ? { ...line, receiveQty } : line)));
  }

  function handleUnitCostChange(id: string, unitCost: number) {
    setLines((current) => current.map((line) => (line.id === id ? { ...line, unitCost } : line)));
  }

  function handleRemoveLine(id: string) {
    const removedLine = lines.find((l) => l.id === id);
    setLines((current) => current.filter((line) => line.id !== id));
    if (removedLine) {
      setActionMessage({
        type: "success",
        text: `Removed "${removedLine.name}" from received items.`,
      });
    }
  }

  function handleUpdateLine(updatedLine: StockInReceiveLine) {
    setLines((current) =>
      current.map((line) => (line.id === updatedLine.id ? updatedLine : line))
    );
    setActionMessage({
      type: "success",
      text: `Updated "${updatedLine.name}" (Qty: ${updatedLine.receiveQty}, Cost: ৳${updatedLine.unitCost}).`,
    });
  }

  function handleScanClick() {
    const inputCode = window.prompt("Scan barcode or enter Part SKU (e.g. BP-001, EO-005, SP-003):");
    if (!inputCode || !inputCode.trim()) return;

    const query = inputCode.trim().toLowerCase();
    const allProducts = loadStoredProducts();
    const matched = allProducts.find(
      (p) =>
        p.code.toLowerCase() === query ||
        (p.barcode && p.barcode.toLowerCase() === query) ||
        p.name.toLowerCase().includes(query)
    );

    if (matched) {
      const newLine = createReceiveLineFromProduct(matched.id);
      if (newLine) {
        handleAddLine(newLine);
      }
    } else {
      setActionMessage({
        type: "error",
        text: `No part found matching barcode/SKU "${inputCode.trim()}".`,
      });
    }
  }

  function handleSaveAsDraft() {
    if (lines.length === 0) {
      setActionMessage({ type: "error", text: "Add at least one item before saving a draft." });
      return;
    }
    setActionMessage({
      type: "success",
      text: `Stock in draft for ${selectedPurchaseOrder.poNo} saved successfully.`,
    });
  }

  function handleSubmit(event?: FormEvent) {
    if (event) event.preventDefault();

    if (lines.length === 0 || totalQuantity === 0) {
      setActionMessage({ type: "error", text: "Please specify at least one item quantity to receive." });
      return;
    }

    const effectivePaid =
      paymentMode === "full"
        ? totalValue
        : paymentMode === "due"
        ? 0
        : Math.min(totalValue, amountPaid);

    const calculatedDue = Math.max(0, totalValue - effectivePaid);
    const selectedAccount =
      accounts.find((a) => a.id === selectedAccountId) || accounts[0] || null;

    // 1. Update real product stock levels in localStorage
    const currentProducts = loadStoredProducts();
    const updatedProducts: Product[] = currentProducts.map((p) => {
      const lineMatch = lines.find(
        (l) => l.productId === p.id || l.code.toLowerCase() === p.code.toLowerCase()
      );
      if (lineMatch && lineMatch.receiveQty > 0) {
        const addedStock = lineMatch.receiveQty;
        return {
          ...p,
          stock: p.stock + addedStock,
          purchasePrice: lineMatch.unitCost || p.purchasePrice,
          status: p.stock + addedStock <= 0 ? "Inactive" : "Active",
        };
      }
      return p;
    });
    saveStoredProducts(updatedProducts);

    // 2. Synchronize with Purchase Orders (mark as Partially Received or Completed)
    const storedOrders = loadStoredPurchaseOrders();
    const targetPo =
      storedOrders.find((o) => o.id === selectedPurchaseOrder.id || o.poNo === selectedPurchaseOrder.poNo) ||
      selectedPurchaseOrder;

    const updatedLines = targetPo.lines.map((l) => {
      const match = lines.find(
        (line) => line.productId === l.productId || line.code.toLowerCase() === l.code.toLowerCase()
      );
      const addQty = match ? match.receiveQty : 0;
      const newAlready = Math.min(l.orderedQty, (l.alreadyReceivedQty || 0) + addQty);
      return {
        ...l,
        alreadyReceivedQty: newAlready,
      };
    });

    const allLinesCompleted = updatedLines.every((l) => l.alreadyReceivedQty >= l.orderedQty);
    const someLinesReceived = updatedLines.some((l) => (l.alreadyReceivedQty || 0) > 0);
    const newStatus: PurchaseOrderStatus = allLinesCompleted
      ? "Completed"
      : someLinesReceived
      ? "Partially Received"
      : targetPo.status;

    const updatedPo: PurchaseOrderRecord = {
      ...targetPo,
      status: newStatus,
      warehouse: warehouse,
      lines: updatedLines,
    };

    const newOrdersList = storedOrders.map((po) =>
      po.id === targetPo.id ? updatedPo : po
    );
    saveStoredPurchaseOrders(newOrdersList);
    setOrders(newOrdersList);

    // 3. Financial Transaction & Outflow: Deduct balance from selected account
    const grnNo = generateGrnNumber(grnSequence);
    const dateObj = new Date(receivingDate);

    if (effectivePaid > 0 && selectedAccount) {
      recordFinancialTransaction({
        type: "Outflow",
        category: "Supplier Payment",
        accountName: selectedAccount.name,
        amount: effectivePaid,
        referenceNo: grnNo,
        dateISO: receivingDate,
        description: `Goods receipt disbursement to ${selectedPurchaseOrder.supplierName} for ${grnNo} (PO: ${selectedPurchaseOrder.poNo})`,
      });
      // Refresh local account balances
      setAccounts(loadStoredAccountBalances());
    }

    // 4. Create and Save Goods Received Note (GRN) in Goods Received Registry
    const grnItems: GoodsReceivedItem[] = lines
      .filter((l) => l.receiveQty > 0)
      .map((l) => ({
        id: `grn-item-${l.productId}-${Date.now()}`,
        productId: l.productId,
        name: l.name,
        icon: l.icon,
        iconClassName: l.iconClassName,
        quantity: l.receiveQty,
        orderedQty: l.orderedQty || l.receiveQty,
        prevReceivedQty: l.alreadyReceivedQty,
        missingQty: Math.max(0, (l.orderedQty || l.receiveQty) - (l.alreadyReceivedQty + l.receiveQty)),
        unitCost: l.unitCost,
      }));

    const totalOrderedUnits = lines.reduce((s, l) => s + (l.orderedQty || l.receiveQty), 0);
    const totalMissingUnits = grnItems.reduce((s, it) => s + (it.missingQty || 0), 0);

    const newGrnRecord: GoodsReceivedRecord = {
      id: `grn-${Date.now()}`,
      grnNo: grnNo,
      poNo: selectedPurchaseOrder.poNo,
      dateISO: receivingDate,
      date: formatMovementDate(isNaN(dateObj.getTime()) ? new Date() : dateObj),
      supplierId: selectedPurchaseOrder.supplierId,
      supplierName: selectedPurchaseOrder.supplierName,
      itemsCount: grnItems.length,
      totalValue: totalValue,
      status: allLinesCompleted ? "Received" : "Partial",
      warehouse: warehouse,
      receivedBy: receivedBy || "Store Manager",
      items: grnItems,
      totalOrderedUnits: totalOrderedUnits,
      totalMissingUnits: totalMissingUnits,
      paymentStatus: calculatedDue === 0 ? "Paid" : effectivePaid > 0 ? "Partial" : "Due",
      paidAmount: effectivePaid,
      dueAmount: calculatedDue,
      paymentMethod: paymentMode === "due" ? "Credit / Due" : paymentMethod,
      paymentAccount: paymentMode === "due" ? "N/A" : selectedAccount?.name || "Main Cash Drawer",
    };

    const currentGrns = loadStoredGrnRecords();
    saveStoredGrnRecords([newGrnRecord, ...currentGrns]);

    // 5. Create or Update Supplier Bill (Accounts Payable)
    const currentBills = loadStoredSupplierBills();
    const newBill: SupplierBill = {
      id: `sb-${Date.now()}`,
      billNo: `BILL-${grnNo.replace("GRN-", "")}`,
      poNo: selectedPurchaseOrder.poNo,
      supplierId: selectedPurchaseOrder.supplierId,
      supplierName: selectedPurchaseOrder.supplierName,
      supplierCode: selectedPurchaseOrder.supplierId.toUpperCase(),
      billDate: formatMovementDate(isNaN(dateObj.getTime()) ? new Date() : dateObj),
      dueDate: formatMovementDate(new Date(Date.now() + 15 * 86400000)),
      totalAmount: totalValue,
      paidAmount: effectivePaid,
      balanceDue: calculatedDue,
      status: calculatedDue === 0 ? "Paid" : effectivePaid > 0 ? "Partially Paid" : "Due",
      agingDays: 0,
      notes: `Generated from Stock-In ${grnNo} for PO ${selectedPurchaseOrder.poNo}`,
    };
    saveStoredSupplierBills([newBill, ...currentBills]);

    // 6. Record stock-in entries in inventory movements ledger
    const existingMovements = loadStoredMovementRecords();
    const newMovements: InventoryMovementRecord[] = lines
      .filter((l) => l.receiveQty > 0)
      .map((line, idx) => {
        const matched = updatedProducts.find(
          (p) => p.id === line.productId || p.code === line.code
        );
        return {
          id: `grn-mov-${Date.now()}-${idx}`,
          dateISO: receivingDate,
          date: formatMovementDate(new Date()),
          referenceNo: `${grnNo}-${String(idx + 1).padStart(2, "0")}`,
          type: "Stock In",
          product: matched || {
            id: line.productId,
            name: line.name,
            code: line.code,
            category: "Bike Parts",
            brand: "Yamaha",
            stock: line.receiveQty,
            reorderLevel: 10,
            unit: "pcs",
            purchasePrice: line.unitCost,
            sellingPrice: line.unitCost * 1.3,
            status: "Active",
            icon: line.icon,
            iconClassName: line.iconClassName,
          },
          warehouse,
          quantity: line.receiveQty,
          remarks: `Stock in via ${selectedPurchaseOrder.poNo} (${grnNo}) — ${receivedBy}`,
          unitPrice: line.unitCost,
          totalValue: line.receiveQty * line.unitCost,
          performedBy: receivedBy,
        };
      });

    saveStoredMovementRecords([...newMovements, ...existingMovements]);

    // 7. Notify all listeners across the ERP in real-time
    window.dispatchEvent(new CustomEvent("erp_purchase_orders_updated"));
    window.dispatchEvent(new CustomEvent("erp_goods_received_updated"));
    window.dispatchEvent(new CustomEvent("notificationsUpdated"));
    window.dispatchEvent(new Event("storage"));

    // 8. Advance to the next receivable purchase order so the completed one is not left selected
    const nextReceivable = newOrdersList.find((po) => {
      if (po.id === targetPo.id) return false;
      const ord = po.lines.reduce((s, l) => s + l.orderedQty, 0);
      const rec = po.lines.reduce((s, l) => s + (l.alreadyReceivedQty || 0), 0);
      return ord - rec > 0 && po.status !== "Completed" && po.status !== "Cancelled";
    });

    if (nextReceivable) {
      setSelectedPurchaseOrder(nextReceivable);
      setLines(createReceiveLinesFromPurchaseOrder(nextReceivable));
      if (nextReceivable.warehouse) setWarehouse(nextReceivable.warehouse);
    } else {
      setSelectedPurchaseOrder(updatedPo);
      setLines(createReceiveLinesFromPurchaseOrder(updatedPo));
    }

    const paymentFeedback =
      effectivePaid > 0
        ? `৳${effectivePaid.toLocaleString()} paid from ${selectedAccount?.name || "account"}`
        : `৳${totalValue.toLocaleString()} recorded as due`;

    setActionMessage({
      type: "success",
      text: `🎉 ${grnNo} confirmed! ${totalQuantity} units received into ${warehouse}. ${paymentFeedback}. PO ${selectedPurchaseOrder.poNo} updated to ${newStatus}. Account balance & GRN registry synced!`,
    });
    setGrnSequence((current) => current + 1);
    setRemarks("");
  }

  return (
    <div className="flex flex-col gap-6">
      <StockInPageHeader />

      <StockInInformationCard
        purchaseOrders={orders.length > 0 ? orders : initialPurchaseOrders}
        selectedPurchaseOrder={selectedPurchaseOrder}
        onSelectPurchaseOrder={handleSelectPurchaseOrder}
      />

      <StockInProductsCard
        lines={lines}
        onAddLine={handleAddLine}
        onUpdateLine={handleUpdateLine}
        onReceiveQtyChange={handleReceiveQtyChange}
        onUnitCostChange={handleUnitCostChange}
        onRemove={handleRemoveLine}
        onScanClick={handleScanClick}
      />

      {/* Payment Settlement & Account Deduction */}
      <StockInPaymentCard
        totalValue={totalValue}
        paymentMode={paymentMode}
        onPaymentModeChange={setPaymentMode}
        amountPaid={amountPaid}
        onAmountPaidChange={setAmountPaid}
        paymentMethod={paymentMethod}
        onPaymentMethodChange={setPaymentMethod}
        selectedAccountId={selectedAccountId}
        onSelectedAccountIdChange={setSelectedAccountId}
        accounts={accounts}
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <ReceivingDetailsCard
            receivingDate={receivingDate}
            onReceivingDateChange={setReceivingDate}
            warehouse={warehouse}
            onWarehouseChange={setWarehouse}
            receivedBy={receivedBy}
            onReceivedByChange={setReceivedBy}
            remarks={remarks}
            onRemarksChange={setRemarks}
          />
        </div>

        <StockInSummaryCard totalItems={totalItems} totalQuantity={totalQuantity} totalValue={totalValue} />
      </div>

      {actionMessage && (
        <div
          role={actionMessage.type === "error" ? "alert" : "status"}
          className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium ${
            actionMessage.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {actionMessage.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={2.25} />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={2.25} />
          )}
          <span>{actionMessage.text}</span>
        </div>
      )}

      <FormActionsBar
        cancelHref="/inventory"
        onSaveAsDraft={handleSaveAsDraft}
        onSubmit={handleSubmit}
        submitLabel="Confirm Stock In"
        submitIcon={CheckCheck}
      />
    </div>
  );
}
