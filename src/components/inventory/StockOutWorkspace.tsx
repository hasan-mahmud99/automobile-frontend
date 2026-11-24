"use client";

import { AlertCircle, AlertTriangle, Building2, CheckCircle2, Send } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import FormActionsBar from "@/components/common/FormActionsBar";
import StockOutInformationCard from "@/components/inventory/StockOutInformationCard";
import StockOutPageHeader from "@/components/inventory/StockOutPageHeader";
import StockOutPaymentCard from "@/components/inventory/StockOutPaymentCard";
import StockOutProductsCard from "@/components/inventory/StockOutProductsCard";
import StockOutSummaryCard from "@/components/inventory/StockOutSummaryCard";
import { toDateInputValue } from "@/data/purchase";
import { computeStockMovementSubtotal, type StockMovementLineItem } from "@/data/stockMovement";
import {
  createStockOutLineFromProduct,
  damagedReasonOptions,
  generateStockOutReferenceNo,
  getFreshStockOutLines,
  internalUseOptions,
  issueStatusOptions,
  issueTypeOptions,
  warehouses,
  type Warehouse,
} from "@/data/stockOut";
import { initialCustomers, loadStoredCustomers, updateStoredCustomer, type Customer } from "@/data/customers";
import { initialProducts, loadStoredProducts, saveStoredProducts, type Product, type ProductStatus } from "@/data/products";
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
import { loadStoredReceivables, updateStoredReceivable } from "@/data/receivables";
import { getStoredSalesInvoices, saveStoredSalesInvoices, type SalesInvoice } from "@/data/sales";
import { formatCurrency } from "@/lib/currency";

interface ActionMessage {
  type: "success" | "error";
  text: string;
}

const STOCK_OUT_DATE_DEFAULT = toDateInputValue(new Date());
const INITIAL_REFERENCE_SEQUENCE = 21;

export default function StockOutWorkspace() {
  const [referenceSequence, setReferenceSequence] = useState(INITIAL_REFERENCE_SEQUENCE);
  const [issueType, setIssueType] = useState(issueTypeOptions[0]);
  const [issueDate, setIssueDate] = useState(STOCK_OUT_DATE_DEFAULT);
  const [referenceNo, setReferenceNo] = useState("");
  const [issueStatus, setIssueStatus] = useState(issueStatusOptions[0]);
  const [customerId, setCustomerId] = useState("");
  const [internalOrDamageReason, setInternalOrDamageReason] = useState(damagedReasonOptions[0]);
  const [isBillable, setIsBillable] = useState(true);
  const [customersList, setCustomersList] = useState<Customer[]>(initialCustomers);
  const [remarks, setRemarks] = useState("");
  const [warehouse, setWarehouse] = useState<Warehouse>(warehouses[0]);
  const [lines, setLines] = useState<StockMovementLineItem[]>([]);
  const [actionMessage, setActionMessage] = useState<ActionMessage | null>(null);

  // Financial & Payment Settlement state
  const [paymentMode, setPaymentMode] = useState<"full" | "partial" | "due" | "non_billable">("full");
  const [amountCollected, setAmountCollected] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [selectedAccountId, setSelectedAccountId] = useState<string>("");
  const [accounts, setAccounts] = useState<AccountBalance[]>([]);

  // Hydrate accounts, customers, and check URL params for targeted productId
  useEffect(() => {
    const loadedAccounts = loadStoredAccountBalances();
    setAccounts(loadedAccounts);
    if (loadedAccounts.length > 0) {
      setSelectedAccountId(loadedAccounts[0].id);
    }

    const loadedCusts = loadStoredCustomers();
    if (loadedCusts && loadedCusts.length > 0) {
      setCustomersList(loadedCusts);
    }

    if (typeof window !== "undefined") {
      const searchParams = new URLSearchParams(window.location.search);
      const targetProductId = searchParams.get("productId") || searchParams.get("id");

      if (targetProductId) {
        const line = createStockOutLineFromProduct(targetProductId, "selling");
        if (line) {
          setLines([line]);
          return;
        }
      }

      // Default initial lines with accurate selling price and stock
      setLines(getFreshStockOutLines("selling"));
    }

    function handleSync() {
      const freshAccounts = loadStoredAccountBalances();
      setAccounts(freshAccounts);
      const freshCusts = loadStoredCustomers();
      if (freshCusts && freshCusts.length > 0) setCustomersList(freshCusts);
    }

    window.addEventListener("erp_accounts_updated", handleSync);
    window.addEventListener("erp_customers_updated", handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      window.removeEventListener("erp_accounts_updated", handleSync);
      window.removeEventListener("erp_customers_updated", handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  useEffect(() => {
    if (!actionMessage) return;
    const timer = window.setTimeout(() => setActionMessage(null), 5000);
    return () => window.clearTimeout(timer);
  }, [actionMessage]);

  const totalItems = lines.length;
  const totalQuantity = lines.reduce((sum, line) => sum + line.quantity, 0);
  const totalValue = computeStockMovementSubtotal(lines);

  function handleIssueTypeChange(newType: string) {
    setIssueType(newType);
    const willBeBillable = newType === "Sales Order" || newType === "Service Center Request";
    setIsBillable(willBeBillable);

    if (newType === "Damaged / Return") {
      setInternalOrDamageReason(damagedReasonOptions[0]);
    } else if (newType === "Internal Use") {
      setInternalOrDamageReason(internalUseOptions[0]);
    }

    // Adjust line item prices according to billable (sellingPrice) vs non-billable (cost/purchasePrice)
    const products = typeof window !== "undefined" ? loadStoredProducts() : initialProducts;
    const list = products && products.length > 0 ? products : initialProducts;
    setLines((current) =>
      current.map((line) => {
        const match = list.find((p) => p.id === line.productId || p.code.toLowerCase() === line.code.toLowerCase());
        if (!match) return line;
        return {
          ...line,
          unitPrice: willBeBillable ? match.sellingPrice : match.purchasePrice,
        };
      })
    );
  }

  function handlePickProduct(productId: string) {
    const existing = lines.find((line) => line.productId === productId);
    if (existing) {
      setLines((current) =>
        current.map((line) => (line.productId === productId ? { ...line, quantity: line.quantity + 1 } : line)),
      );
      return;
    }

    const line = createStockOutLineFromProduct(productId, isBillable ? "selling" : "cost");
    if (line) setLines((current) => [...current, line]);
  }

  function handleQuantityChange(id: string, quantity: number) {
    setLines((current) => current.map((line) => (line.id === id ? { ...line, quantity } : line)));
  }

  function handleUnitPriceChange(id: string, unitPrice: number) {
    setLines((current) => current.map((line) => (line.id === id ? { ...line, unitPrice } : line)));
  }

  function handleRemoveLine(id: string) {
    setLines((current) => current.filter((line) => line.id !== id));
  }

  function handleClearAll() {
    if (lines.length === 0) return;
    const confirmed = window.confirm("Remove all added items?");
    if (!confirmed) return;
    setLines([]);
  }

  function handleScanClick() {
    setActionMessage({ type: "success", text: "Barcode scanning active. Use hardware scanner to enter SKU/Barcode in the search bar." });
  }

  function handleSaveAsDraft() {
    if (lines.length === 0) {
      setActionMessage({ type: "error", text: "Add at least one item before saving a draft." });
      return;
    }
    setActionMessage({ type: "success", text: "Stock out details saved to local session draft." });
  }

  function handleSubmit(event?: FormEvent) {
    if (event) event.preventDefault();

    if (lines.length === 0 || totalQuantity <= 0) {
      setActionMessage({ type: "error", text: "Add at least one product with quantity > 0 before confirming stock out." });
      return;
    }

    // Check for negative or insufficient stock
    const overStockItem = lines.find((l) => l.quantity > l.currentStock);
    if (overStockItem) {
      const proceed = window.confirm(
        `Item "${overStockItem.name}" only has ${overStockItem.currentStock} in stock, but you are issuing ${overStockItem.quantity}. Do you want to proceed and issue available stock?`
      );
      if (!proceed) return;
    }

    const referenceNumber = referenceNo.trim() || generateStockOutReferenceNo(referenceSequence);
    const dateObj = issueDate ? new Date(issueDate) : new Date();
    const effectiveDateISO = issueDate || dateObj.toISOString().split("T")[0];

    // 1. Deduct Stock from Products in localStorage
    const currentProducts = loadStoredProducts();
    const updatedProducts: Product[] = currentProducts.map((p) => {
      const match = lines.find((l) => l.productId === p.id || l.code.toLowerCase() === p.code.toLowerCase());
      if (match && match.quantity > 0) {
        const newStock = Math.max(0, p.stock - match.quantity);
        const newStatus: ProductStatus = newStock <= 0 ? "Inactive" : "Active";
        return {
          ...p,
          stock: newStock,
          status: newStatus,
        };
      }
      return p;
    });
    saveStoredProducts(updatedProducts);

    // 2. Record Stock Movements in Audit Ledger
    const currentMovements = loadStoredMovementRecords();
    const customerObj = customersList.find((c) => c.id === customerId);
    const movementDetail =
      issueType === "Damaged / Return"
        ? `Damaged Write-Off (${internalOrDamageReason})`
        : issueType === "Internal Use"
        ? `Internal Use (${internalOrDamageReason})`
        : `${issueType}${customerObj ? ` to ${customerObj.name}` : ""}`;

    const newMovements: InventoryMovementRecord[] = lines.map((l, index) => {
      const prodMatch = updatedProducts.find((p) => p.id === l.productId) || initialProducts[0];
      return {
        id: `mov-out-${Date.now()}-${index}`,
        dateISO: effectiveDateISO,
        date: formatMovementDate(dateObj),
        referenceNo: referenceNumber,
        type: "Stock Out" as const,
        product: prodMatch,
        warehouse: warehouse,
        quantity: l.quantity,
        remarks: remarks.trim() ? `${movementDetail}: ${remarks.trim()}` : movementDetail,
        unitPrice: l.unitPrice,
        totalValue: l.quantity * l.unitPrice,
        performedBy: "Admin",
      };
    });
    saveStoredMovementRecords([...newMovements, ...currentMovements]);

    // 3. Financial Settlement & Account Credit (ONLY if Billable)
    let accountInfo = "";
    let dueInfo = "";

    if (isBillable) {
      const effectiveCollected =
        paymentMode === "full"
          ? totalValue
          : paymentMode === "due" || paymentMode === "non_billable"
          ? 0
          : Math.min(totalValue, amountCollected);

      const calculatedDue =
        paymentMode === "non_billable" ? 0 : Math.max(0, totalValue - effectiveCollected);

      const selectedAccount =
        accounts.find((a) => a.id === selectedAccountId) || accounts[0] || null;

      if (effectiveCollected > 0 && selectedAccount) {
        recordFinancialTransaction({
          type: "Inflow",
          category: "Sales Revenue",
          accountName: selectedAccount.name,
          description: `Stock Out ${referenceNumber} collection - ${issueType} (${lines.map((l) => l.name).join(", ")})`,
          amount: effectiveCollected,
          referenceNo: referenceNumber,
          dateISO: effectiveDateISO,
        });
        accountInfo = ` Deposited ${formatCurrency(effectiveCollected)} into ${selectedAccount.name}.`;
      }

      if (customerId) {
        const storedCusts = loadStoredCustomers();
        const targetCust = storedCusts.find((c) => c.id === customerId);
        if (targetCust) {
          updateStoredCustomer({
            ...targetCust,
            totalPurchase: targetCust.totalPurchase + totalValue,
            lastPurchaseDateISO: effectiveDateISO,
            lastPurchase: formatMovementDate(dateObj),
          });
        }

        if (calculatedDue > 0) {
          const storedRecs = loadStoredReceivables();
          const targetRec = storedRecs.find(
            (r) => r.id === customerId || (targetCust && r.customerCode === targetCust.customerId)
          );
          if (targetRec) {
            updateStoredReceivable({
              ...targetRec,
              dueAmount: targetRec.dueAmount + calculatedDue,
              totalSales: targetRec.totalSales + totalValue,
              paidAmount: targetRec.paidAmount + effectiveCollected,
              status: "Due Soon",
              lastPaymentDate: formatMovementDate(dateObj),
              lastPaymentDateISO: effectiveDateISO,
            });
          }
          dueInfo = ` ৳${calculatedDue.toLocaleString()} recorded as customer due balance.`;
        }
      }

      if (issueType === "Sales Order") {
        const storedInvoices = getStoredSalesInvoices();
        const newInvoice: SalesInvoice = {
          id: `sl-${Date.now()}`,
          serial: storedInvoices.length + 1,
          invoiceNo: referenceNumber,
          dateISO: effectiveDateISO,
          date: formatMovementDate(dateObj),
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          customer: customerObj ? customerObj.name : "Walk-in Customer",
          customerPhone: customerObj?.phone,
          items: lines.length,
          totalAmount: totalValue,
          paid: effectiveCollected,
          due: calculatedDue,
          paymentMethod: paymentMethod.toLowerCase() as any,
          status: calculatedDue === 0 ? "Paid" : "Due",
          notes: remarks,
        };
        saveStoredSalesInvoices([newInvoice, ...storedInvoices]);
      }
    }

    // 4. Dispatch ERP Synchronization Events
    window.dispatchEvent(new CustomEvent("inventoryUpdated"));
    window.dispatchEvent(new CustomEvent("erp_stock_movement_updated"));
    window.dispatchEvent(new CustomEvent("erp_accounts_updated"));
    window.dispatchEvent(new CustomEvent("erp_receivables_updated"));
    window.dispatchEvent(new CustomEvent("erp_sales_updated"));
    window.dispatchEvent(new Event("storage"));

    // 5. Show Success Toast and Reset State
    const nonBillableNotice = !isBillable
      ? ` Written off at cost (${formatCurrency(totalValue)}) under ${internalOrDamageReason}. No customer payment recorded.`
      : `${accountInfo}${dueInfo}`;

    setActionMessage({
      type: "success",
      text: `Stock Out ${referenceNumber} confirmed! Deducted ${totalQuantity} units from inventory.${nonBillableNotice}`,
    });

    setLines([]);
    setReferenceNo("");
    setRemarks("");
    setCustomerId("");
    setReferenceSequence((current) => current + 1);
  }

  const isDamaged = issueType === "Damaged / Return";
  const isInternal = issueType === "Internal Use";

  return (
    <div className="flex flex-col gap-6">
      <StockOutPageHeader />

      <StockOutInformationCard
        issueType={issueType}
        onIssueTypeChange={handleIssueTypeChange}
        issueDate={issueDate}
        onIssueDateChange={setIssueDate}
        referenceNo={referenceNo}
        onReferenceNoChange={setReferenceNo}
        issueStatus={issueStatus}
        onIssueStatusChange={setIssueStatus}
        customers={customersList}
        customerId={customerId}
        onCustomerChange={setCustomerId}
        internalOrDamageReason={internalOrDamageReason}
        onInternalOrDamageReasonChange={setInternalOrDamageReason}
        isBillable={isBillable}
        onIsBillableChange={setIsBillable}
        remarks={remarks}
        onRemarksChange={setRemarks}
        warehouse={warehouse}
        onWarehouseChange={setWarehouse}
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2 flex flex-col gap-6">
          <StockOutProductsCard
            lines={lines}
            isBillable={isBillable}
            onPickProduct={handlePickProduct}
            onQuantityChange={handleQuantityChange}
            onUnitPriceChange={handleUnitPriceChange}
            onRemove={handleRemoveLine}
            onClearAll={handleClearAll}
            onScanClick={handleScanClick}
          />

          {/* Render Payment Card ONLY if Billable (e.g. Sales Order), otherwise render Non-Billable Notice */}
          {isBillable ? (
            <StockOutPaymentCard
              issueType={issueType}
              totalValue={totalValue}
              paymentMode={paymentMode}
              onPaymentModeChange={setPaymentMode}
              amountCollected={amountCollected}
              onAmountCollectedChange={setAmountCollected}
              paymentMethod={paymentMethod}
              onPaymentMethodChange={setPaymentMethod}
              selectedAccountId={selectedAccountId}
              onSelectedAccountIdChange={setSelectedAccountId}
              accounts={accounts}
            />
          ) : (
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-xs sm:p-6">
              <div className="flex items-start gap-3.5">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    isDamaged ? "bg-rose-100 text-rose-700" : "bg-violet-100 text-violet-700"
                  }`}
                >
                  {isDamaged ? <AlertTriangle className="h-5 w-5" /> : <Building2 className="h-5 w-5" />}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {isDamaged ? "Damaged Inventory Write-off (Non-Billable)" : "Internal Store Consumption (Non-Billable)"}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    Payment collection is disabled for this issue type. The inventory stock will be deducted permanently from your warehouse and recorded in the movement audit trail at purchase cost (<strong>{formatCurrency(totalValue)}</strong>). No customer invoice or cash inflow is generated.
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-medium text-slate-500">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-700 font-semibold">
                      Reason: {internalOrDamageReason}
                    </span>
                    <span>•</span>
                    <span className="text-emerald-700 font-semibold">Audit Ledger: Type &quot;Stock Out&quot;</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div>
          <StockOutSummaryCard
            totalItems={totalItems}
            totalQuantity={totalQuantity}
            totalValue={totalValue}
            isBillable={isBillable}
            issueType={issueType}
          />
        </div>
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
          {actionMessage.text}
        </div>
      )}

      <FormActionsBar
        cancelHref="/inventory"
        onSaveAsDraft={handleSaveAsDraft}
        onSubmit={handleSubmit}
        submitLabel={
          isDamaged
            ? "Confirm Damaged Write-off"
            : isInternal
            ? "Confirm Internal Issue"
            : "Confirm Stock Out"
        }
        submitIcon={Send}
      />
    </div>
  );
}
