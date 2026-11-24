"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Banknote,
  Check,
  CheckCircle2,
  ChevronRight,
  Coins,
  CreditCard,
  Minus,
  Package,
  PackageCheck,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  Smartphone,
  User,
  Wallet,
  Wrench,
  X,
} from "lucide-react";
import {
  initialSalesInvoices,
  getStoredSalesInvoices,
  getInvoiceDetail,
  type SalesInvoice,
} from "@/data/sales";
import {
  loadStoredProducts,
  type Product,
} from "@/data/products";
import {
  loadStoredReceivables,
  type ReceivableRecord,
} from "@/data/receivables";
import type {
  ExchangeDetail,
  ReturnCondition,
  ReturnReason,
  SalesReturnItem,
  SalesReturnRecord,
  SettlementType,
} from "@/data/returns";
import { executeSalesReturn } from "@/lib/processSalesReturn";
import { formatCurrency } from "@/lib/currency";

interface NewSalesReturnModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (newReturn: SalesReturnRecord) => void;
  initialInvoiceNo?: string;
}

export interface ItemReturnConfig {
  selected: boolean;
  returnQuantity: number;
  condition: ReturnCondition;
  reason: ReturnReason;
}

const RETURN_REASONS: ReturnReason[] = [
  "Defective Product Return",
  "Damaged Product Return",
  "Wrong Product Return",
  "Wrong Size/Model Return",
  "Customer Cancellation",
  "Warranty Return",
  "Exchange",
  "Over-delivery Return",
  "Partial Return",
  "Full Return",
  "Other",
];

export default function NewSalesReturnModal({
  isOpen,
  onClose,
  onSubmit,
  initialInvoiceNo,
}: NewSalesReturnModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [invoiceSearch, setInvoiceSearch] = useState("");
  const [selectedInvoice, setSelectedInvoice] = useState<SalesInvoice | null>(null);

  // Return items configuration map (keyed by product.id)
  const [itemConfigs, setItemConfigs] = useState<Record<string, ItemReturnConfig>>({});

  const [settlement, setSettlement] = useState<SettlementType>("Cash Refund");
  const [refundAccount, setRefundAccount] = useState("Cash in Hand (Counter Drawer)");
  const [notes, setNotes] = useState("");
  const [approvedBy, setApprovedBy] = useState("Store Manager");
  const [errorMsg, setErrorMsg] = useState("");

  // Exchange state
  const [exchangeProductId, setExchangeProductId] = useState("");
  const [exchangeQty, setExchangeQty] = useState(1);

  // Catalog products & receivables
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [receivables, setReceivables] = useState<ReceivableRecord[]>([]);

  useEffect(() => {
    if (isOpen) {
      setAllProducts(loadStoredProducts());
      setReceivables(loadStoredReceivables());
    }
  }, [isOpen]);

  const allInvoices = useMemo(() => {
    if (typeof window !== "undefined") {
      const stored = getStoredSalesInvoices();
      if (stored && stored.length > 0) return stored;
    }
    return initialSalesInvoices;
  }, [isOpen]);

  // Pre-select initial invoice if opened with query parameter
  useEffect(() => {
    if (isOpen && initialInvoiceNo) {
      const target = allInvoices.find(
        (i) => i.invoiceNo.toLowerCase() === initialInvoiceNo.toLowerCase()
      );
      if (target) {
        handleSelectInvoice(target);
      }
    }
  }, [isOpen, initialInvoiceNo, allInvoices]);

  if (!isOpen) return null;

  const matchedInvoices = allInvoices.filter(
    (inv) =>
      inv.invoiceNo.toLowerCase().includes(invoiceSearch.trim().toLowerCase()) ||
      inv.customer.toLowerCase().includes(invoiceSearch.trim().toLowerCase())
  );

  const invoiceDetail = selectedInvoice ? getInvoiceDetail(selectedInvoice.invoiceNo) : null;
  const availableItems = invoiceDetail?.lines || [];

  // Active / Selected items
  const selectedLines = availableItems.filter((line) => itemConfigs[line.product.id]?.selected);

  // Total quantity across all selected return items
  const totalReturnQty = selectedLines.reduce((sum, line) => {
    const config = itemConfigs[line.product.id];
    return sum + (config ? config.returnQuantity : 0);
  }, 0);

  // Total refund amount across all selected return items
  const totalRefundAmount = selectedLines.reduce((sum, line) => {
    const config = itemConfigs[line.product.id];
    return sum + (config ? config.returnQuantity * line.unitPrice : 0);
  }, 0);

  // Customer due lookup
  const customerReceivable = receivables.find(
    (r) =>
      selectedInvoice &&
      (r.customerName.toLowerCase() === selectedInvoice.customer.toLowerCase() ||
        r.customerCode.toLowerCase() === selectedInvoice.customer.toLowerCase())
  );
  const customerDueAmount = customerReceivable
    ? customerReceivable.dueAmount
    : selectedInvoice
    ? selectedInvoice.due
    : 0;

  // Selected replacement product for exchange
  const replacementProduct = allProducts.find((p) => p.id === exchangeProductId);

  // Value calculations
  const originalInvoiceTotal = selectedInvoice ? selectedInvoice.totalAmount : 0;
  const netSaleAmount = Math.max(0, originalInvoiceTotal - totalRefundAmount);

  // Exchange calculations
  const exchangeTotal = replacementProduct ? exchangeQty * replacementProduct.sellingPrice : 0;
  const priceDifference = exchangeTotal - totalRefundAmount;

  function handleSelectInvoice(inv: SalesInvoice) {
    setSelectedInvoice(inv);
    setErrorMsg("");
    const detail = getInvoiceDetail(inv.invoiceNo);
    const configs: Record<string, ItemReturnConfig> = {};
    if (detail && detail.lines.length > 0) {
      detail.lines.forEach((line, index) => {
        // Pre-select first item by default, or all items
        configs[line.product.id] = {
          selected: index === 0,
          returnQuantity: 1,
          condition: "Sellable",
          reason: "Defective Product Return",
        };
      });
    }
    setItemConfigs(configs);

    if (inv.due > 0) {
      setSettlement("Due Deduction");
    } else {
      setSettlement("Cash Refund");
    }
    setStep(2);
  }

  function handleToggleItem(productId: string) {
    setItemConfigs((prev) => {
      const current = prev[productId] || {
        selected: false,
        returnQuantity: 1,
        condition: "Sellable",
        reason: "Defective Product Return",
      };
      return {
        ...prev,
        [productId]: {
          ...current,
          selected: !current.selected,
        },
      };
    });
  }

  function handleSelectAll(selectAll: boolean) {
    setItemConfigs((prev) => {
      const next: Record<string, ItemReturnConfig> = {};
      availableItems.forEach((line) => {
        const cur = prev[line.product.id] || {
          selected: false,
          returnQuantity: 1,
          condition: "Sellable",
          reason: "Defective Product Return",
        };
        next[line.product.id] = {
          ...cur,
          selected: selectAll,
        };
      });
      return next;
    });
  }

  function handleItemQtyChange(productId: string, qty: number, maxQty: number) {
    const validQty = Math.min(maxQty, Math.max(1, qty));
    setItemConfigs((prev) => {
      const cur = prev[productId];
      if (!cur) return prev;
      return {
        ...prev,
        [productId]: {
          ...cur,
          returnQuantity: validQty,
        },
      };
    });
  }

  function handleItemConditionChange(productId: string, condition: ReturnCondition) {
    setItemConfigs((prev) => {
      const cur = prev[productId];
      if (!cur) return prev;
      return {
        ...prev,
        [productId]: {
          ...cur,
          condition,
        },
      };
    });
  }

  function handleItemReasonChange(productId: string, reason: ReturnReason) {
    setItemConfigs((prev) => {
      const cur = prev[productId];
      if (!cur) return prev;
      return {
        ...prev,
        [productId]: {
          ...cur,
          reason,
        },
      };
    });
  }

  function handleProceedToReview() {
    if (selectedLines.length === 0) {
      setErrorMsg("Please select at least one item from the invoice to return.");
      return;
    }

    for (const line of selectedLines) {
      const config = itemConfigs[line.product.id];
      if (!config || config.returnQuantity <= 0 || config.returnQuantity > line.quantity) {
        setErrorMsg(`Return quantity for "${line.product.name}" must be between 1 and ${line.quantity} pcs.`);
        return;
      }
    }

    if (settlement === "Exchange" && !replacementProduct) {
      setErrorMsg("Please select a replacement product for the exchange.");
      return;
    }
    setErrorMsg("");
    setStep(3);
  }

  function handleFinalSubmit() {
    if (!selectedInvoice || selectedLines.length === 0) return;

    const returnItems: SalesReturnItem[] = selectedLines.map((line) => {
      const config = itemConfigs[line.product.id];
      return {
        productId: line.product.id,
        productName: line.product.name,
        sku: line.product.code,
        unitPrice: line.unitPrice,
        soldQuantity: line.quantity,
        returnQuantity: config.returnQuantity,
        reason: config.reason,
        condition: config.condition,
      };
    });

    let exchangeDetail: ExchangeDetail | undefined = undefined;
    if (settlement === "Exchange" && replacementProduct) {
      exchangeDetail = {
        replacementProductId: replacementProduct.id,
        replacementProductName: replacementProduct.name,
        replacementProductSku: replacementProduct.code,
        replacementUnitPrice: replacementProduct.sellingPrice,
        replacementQuantity: exchangeQty,
        replacementTotal: exchangeTotal,
        priceDifference,
        differenceSettledBy:
          priceDifference > 0
            ? "Customer Paid Difference in Cash"
            : priceDifference < 0
            ? "Refunded Customer Difference in Cash"
            : "Even Exchange",
      };
    }

    const invDue = selectedInvoice ? (selectedInvoice.due || 0) : 0;
    const autoDueDeduction = Math.min(invDue, totalRefundAmount);
    const invoiceDueAfterReturn = Math.max(0, invDue - autoDueDeduction);
    const customerDueReduction = settlement === "Due Deduction"
      ? Math.min(customerDueAmount, totalRefundAmount)
      : autoDueDeduction;
    const calculatedNewDue = Math.max(0, customerDueAmount - customerDueReduction);
    const effectiveSettlement = (invDue > 0 && autoDueDeduction >= totalRefundAmount) ? "Due Deduction" : settlement;

    const hasSellable = returnItems.some((it) => it.condition === "Sellable");
    const hasDamaged = returnItems.some((it) => it.condition === "Damaged");
    const hasWarranty = returnItems.some((it) => it.condition === "Warranty");

    const stockRouting: "Sellable Stock" | "Damaged / Quarantine Stock" | "Warranty / Service Desk" =
      hasDamaged
        ? "Damaged / Quarantine Stock"
        : hasWarranty
        ? "Warranty / Service Desk"
        : "Sellable Stock";

    const newRecord: SalesReturnRecord = {
      id: `sr-${Date.now()}`,
      returnNo: `SR-000${Math.floor(100 + Math.random() * 900)}`,
      invoiceNo: selectedInvoice.invoiceNo,
      customer: selectedInvoice.customer,
      dateISO: new Date().toISOString().slice(0, 10),
      date: new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      items: returnItems,
      totalRefundAmount,
      settlementType: effectiveSettlement,
      refundAccount:
        settlement === "Cash Refund"
          ? "Cash in Hand (Counter Drawer)"
          : settlement === "bKash/Bank Refund"
          ? refundAccount
          : undefined,
      status: "Completed",
      notes: notes.trim() || undefined,
      restocked: hasSellable,
      stockRouting,
      originalInvoiceTotal,
      netSaleAmount,
      previousCustomerDue: customerDueAmount,
      newCustomerDue: calculatedNewDue,
      exchange: exchangeDetail,
      approvedBy,
    };

    // Execute state & ledger updates
    executeSalesReturn(newRecord);

    onSubmit(newRecord);
    handleReset();
    onClose();
  }

  function handleReset() {
    setStep(1);
    setSelectedInvoice(null);
    setItemConfigs({});
    setSettlement("Cash Refund");
    setRefundAccount("Cash in Hand (Counter Drawer)");
    setExchangeProductId("");
    setExchangeQty(1);
    setNotes("");
    setErrorMsg("");
  }

  const allItemsSelected =
    availableItems.length > 0 &&
    availableItems.every((line) => itemConfigs[line.product.id]?.selected);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={() => {
          handleReset();
          onClose();
        }}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Customer Return Flow"
        className="relative flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl animate-in zoom-in-95 duration-200"
      >
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-6 py-3.5">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600 shadow-2xs">
              <RotateCcw className="h-4 w-4" strokeWidth={2.25} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900">Create Sales Return</h2>
                <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                  Step {step} of 3
                </span>
                {selectedLines.length > 0 && (
                  <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                    {selectedLines.length} item{selectedLines.length > 1 ? "s" : ""} selected ({totalReturnQty} pcs)
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500">
                {step === 1 && "Choose original invoice to begin"}
                {step === 2 && "Select one or multiple items to return, configure quantities & conditions"}
                {step === 3 && "Review automated system adjustments before executing"}
              </p>
            </div>
          </div>

          {/* Stepper Pills */}
          <div className="hidden sm:flex items-center gap-1.5 text-xs font-semibold">
            <span
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1 ${
                step === 1 ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600"
              }`}
            >
              1. Select Invoice
            </span>
            <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
            <span
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1 ${
                step === 2 ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600"
              }`}
            >
              2. Items &amp; Settlement
            </span>
            <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
            <span
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1 ${
                step === 3 ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600"
              }`}
            >
              3. Confirm
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              handleReset();
              onClose();
            }}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        {/* Body Content */}
        <div className="overflow-y-auto p-5 sm:p-6">
          {errorMsg && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 animate-in fade-in">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* ================= STEP 1: Select Invoice ================= */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={invoiceSearch}
                  onChange={(e) => setInvoiceSearch(e.target.value)}
                  placeholder="Search by invoice number (e.g. SL-000125) or customer name..."
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                />
              </div>

              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-100 bg-slate-50 font-semibold text-slate-500">
                    <tr>
                      <th className="py-2.5 px-3">Invoice No</th>
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3">Customer</th>
                      <th className="py-2.5 px-3 text-center">Items</th>
                      <th className="py-2.5 px-3 text-right">Total Amount</th>
                      <th className="py-2.5 px-3 text-right">Due Balance</th>
                      <th className="py-2.5 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {matchedInvoices.map((inv) => (
                      <tr
                        key={inv.id}
                        onClick={() => handleSelectInvoice(inv)}
                        className="cursor-pointer transition hover:bg-blue-50/60"
                      >
                        <td className="py-3 px-3 font-mono font-bold text-blue-700">
                          {inv.invoiceNo}
                        </td>
                        <td className="py-3 px-3 text-slate-500">{inv.date}</td>
                        <td className="py-3 px-3 font-medium text-slate-900">{inv.customer}</td>
                        <td className="py-3 px-3 text-center text-slate-600">{inv.items}</td>
                        <td className="py-3 px-3 text-right font-bold text-slate-900">
                          {formatCurrency(inv.totalAmount)}
                        </td>
                        <td className="py-3 px-3 text-right">
                          {inv.due > 0 ? (
                            <span className="font-semibold text-rose-600">
                              {formatCurrency(inv.due)}
                            </span>
                          ) : (
                            <span className="text-slate-400 font-medium">৳0</span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <button
                            type="button"
                            className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-2xs hover:bg-blue-700 cursor-pointer"
                          >
                            <span>Select</span>
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {matchedInvoices.length === 0 && (
                      <tr>
                        <td colSpan={7} className="py-10 text-center text-slate-400">
                          No matching invoices found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================= STEP 2: Multi-Item Selection & Settlement ================= */}
          {step === 2 && selectedInvoice && (
            <div className="space-y-4">
              {/* Linked Invoice Compact Banner */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-2.5 text-xs">
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-slate-700">
                    Invoice: <strong className="font-mono text-blue-700">{selectedInvoice.invoiceNo}</strong>
                  </span>
                  <span className="text-slate-400">&bull;</span>
                  <span className="font-medium text-slate-700">
                    Customer: <strong>{selectedInvoice.customer}</strong>
                  </span>
                  <span className="text-slate-400">&bull;</span>
                  <span className="text-slate-700">
                    Total: <strong>{formatCurrency(selectedInvoice.totalAmount)}</strong>
                  </span>
                  {selectedInvoice.due > 0 && (
                    <span className="rounded-md bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">
                      Unpaid Due: {formatCurrency(selectedInvoice.due)}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="font-semibold text-blue-600 hover:text-blue-800 hover:underline cursor-pointer"
                >
                  Change Invoice
                </button>
              </div>

              {/* 2-Column Split: Left = Multi-Item Table; Right = Settlement & Live Impact */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                {/* LEFT COLUMN: Multiple Items Selection Table (Col Span 7) */}
                <div className="space-y-4 lg:col-span-7">
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                        Select Return Items ({selectedLines.length} of {availableItems.length} selected)
                      </label>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleSelectAll(!allItemsSelected)}
                          className="text-[11px] font-semibold text-blue-600 hover:text-blue-800 hover:underline cursor-pointer"
                        >
                          {allItemsSelected ? "Deselect All" : "Select All Items"}
                        </button>
                      </div>
                    </div>

                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-100 bg-slate-50 font-semibold text-slate-500">
                          <tr>
                            <th className="py-2.5 pl-3 pr-1 w-8">
                              <input
                                type="checkbox"
                                checked={allItemsSelected}
                                onChange={(e) => handleSelectAll(e.target.checked)}
                                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                              />
                            </th>
                            <th className="py-2 px-2">Item Details</th>
                            <th className="py-2 px-2 text-center">Return Qty</th>
                            <th className="py-2 px-2">Quality Route</th>
                            <th className="py-2 px-2">Reason</th>
                            <th className="py-2 pr-3 text-right">Refund Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {availableItems.map((line) => {
                            const config = itemConfigs[line.product.id] || {
                              selected: false,
                              returnQuantity: 1,
                              condition: "Sellable",
                              reason: "Defective Product Return",
                            };
                            const isSelected = config.selected;
                            const lineRefund = isSelected ? config.returnQuantity * line.unitPrice : 0;

                            return (
                              <tr
                                key={line.id}
                                className={`transition ${
                                  isSelected ? "bg-blue-50/50" : "hover:bg-slate-50/70 opacity-75"
                                }`}
                              >
                                <td className="py-3 pl-3 pr-1 align-top">
                                  <input
                                    type="checkbox"
                                    checked={isSelected}
                                    onChange={() => handleToggleItem(line.product.id)}
                                    className="h-4 w-4 mt-1 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                  />
                                </td>
                                <td className="py-3 px-2 align-top">
                                  <span
                                    onClick={() => handleToggleItem(line.product.id)}
                                    className="font-bold text-slate-900 block cursor-pointer hover:text-blue-600"
                                  >
                                    {line.product.name}
                                  </span>
                                  <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-slate-500">
                                    <span className="font-mono text-[10px] text-slate-400">
                                      {line.product.code}
                                    </span>
                                    <span>&bull;</span>
                                    <span>Sold: <strong>{line.quantity} pcs</strong></span>
                                    <span>&bull;</span>
                                    <span>@ {formatCurrency(line.unitPrice)}</span>
                                  </div>
                                </td>
                                <td className="py-3 px-2 text-center align-top">
                                  {isSelected ? (
                                    <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-0.5 shadow-2xs">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleItemQtyChange(
                                            line.product.id,
                                            config.returnQuantity - 1,
                                            line.quantity
                                          )
                                        }
                                        className="flex h-6 w-6 items-center justify-center rounded text-slate-500 hover:bg-slate-100 cursor-pointer"
                                      >
                                        <Minus className="h-3 w-3" />
                                      </button>
                                      <input
                                        type="number"
                                        min={1}
                                        max={line.quantity}
                                        value={config.returnQuantity}
                                        onChange={(e) =>
                                          handleItemQtyChange(
                                            line.product.id,
                                            parseInt(e.target.value) || 1,
                                            line.quantity
                                          )
                                        }
                                        className="w-10 text-center font-bold text-slate-900 focus:outline-none text-xs"
                                      />
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleItemQtyChange(
                                            line.product.id,
                                            config.returnQuantity + 1,
                                            line.quantity
                                          )
                                        }
                                        className="flex h-6 w-6 items-center justify-center rounded text-slate-500 hover:bg-slate-100 cursor-pointer"
                                      >
                                        <Plus className="h-3 w-3" />
                                      </button>
                                    </div>
                                  ) : (
                                    <span className="text-slate-300 font-mono">-</span>
                                  )}
                                </td>
                                <td className="py-3 px-2 align-top">
                                  {isSelected ? (
                                    <select
                                      value={config.condition}
                                      onChange={(e) =>
                                        handleItemConditionChange(
                                          line.product.id,
                                          e.target.value as ReturnCondition
                                        )
                                      }
                                      className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-800 focus:border-blue-500 focus:outline-none"
                                    >
                                      <option value="Sellable">Restock (Sellable)</option>
                                      <option value="Damaged">Damaged (Quarantine)</option>
                                      <option value="Warranty">Warranty Claim</option>
                                    </select>
                                  ) : (
                                    <span className="text-slate-300 font-mono">-</span>
                                  )}
                                </td>
                                <td className="py-3 px-2 align-top">
                                  {isSelected ? (
                                    <select
                                      value={config.reason}
                                      onChange={(e) =>
                                        handleItemReasonChange(
                                          line.product.id,
                                          e.target.value as ReturnReason
                                        )
                                      }
                                      className="max-w-[140px] truncate rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
                                    >
                                      {RETURN_REASONS.map((r) => (
                                        <option key={r} value={r}>
                                          {r}
                                        </option>
                                      ))}
                                    </select>
                                  ) : (
                                    <span className="text-slate-300 font-mono">-</span>
                                  )}
                                </td>
                                <td className="py-3 pr-3 text-right align-top">
                                  {isSelected ? (
                                    <div>
                                      <span className="font-bold text-rose-600 block text-xs">
                                        {formatCurrency(lineRefund)}
                                      </span>
                                      <span className="text-[10px] text-slate-400">
                                        ({config.returnQuantity} &times; {formatCurrency(line.unitPrice)})
                                      </span>
                                    </div>
                                  ) : (
                                    <span className="text-slate-300 font-mono">-</span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                        <tfoot className="border-t border-slate-200 bg-slate-50/70 font-semibold text-xs">
                          <tr>
                            <td colSpan={2} className="py-2.5 pl-3 text-slate-600">
                              Selected: <strong>{selectedLines.length} item(s)</strong>
                            </td>
                            <td className="py-2.5 text-center font-bold text-slate-900">
                              {totalReturnQty} pcs
                            </td>
                            <td colSpan={2}></td>
                            <td className="py-2.5 pr-3 text-right font-extrabold text-rose-600 text-sm">
                              {formatCurrency(totalRefundAmount)}
                            </td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </div>

                  {/* Notes / Remarks row */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Handled / Approved By
                      </label>
                      <input
                        type="text"
                        value={approvedBy}
                        onChange={(e) => setApprovedBy(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Audit Note / Remarks (Optional)
                      </label>
                      <input
                        type="text"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="e.g. Multiple returned items verified with customer..."
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </div>

                {/* RIGHT COLUMN: Settlement Method & Live Impact Receipt (Col Span 5) */}
                <div className="space-y-4 lg:col-span-5">
                  {/* Settlement Mode Selection */}
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700">
                      Settlement / Refund Method
                    </label>
                    <div className="space-y-1.5">
                      {/* Due Deduction */}
                      <button
                        type="button"
                        onClick={() => setSettlement("Due Deduction")}
                        className={`flex w-full items-center justify-between rounded-xl border p-2.5 text-left text-xs transition cursor-pointer ${
                          settlement === "Due Deduction"
                            ? "border-purple-600 bg-purple-50/80 text-purple-950 font-semibold ring-2 ring-purple-500/20 shadow-2xs"
                            : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Wallet className="h-4 w-4 text-purple-600 shrink-0" />
                          <div>
                            <div className="font-semibold">Due Deduction</div>
                            {selectedInvoice && selectedInvoice.due > 0 && (
                              <div className="text-[10px] text-purple-700 font-normal">
                                Offsets Invoice Due ({formatCurrency(selectedInvoice.due)})
                              </div>
                            )}
                          </div>
                        </div>
                        {customerDueAmount > 0 ? (
                          <div className="text-right">
                            <span className="inline-block rounded-md bg-purple-100 px-1.5 py-0.5 text-[10px] font-bold text-purple-800">
                              Customer Total Due: {formatCurrency(customerDueAmount)}
                            </span>
                            {selectedInvoice && selectedInvoice.due > 0 && selectedInvoice.due !== customerDueAmount && (
                              <div className="text-[9px] text-slate-500 mt-0.5">
                                (This Invoice Due: {formatCurrency(selectedInvoice.due)})
                              </div>
                            )}
                          </div>
                        ) : selectedInvoice && selectedInvoice.due > 0 ? (
                          <span className="rounded-md bg-purple-100 px-1.5 py-0.5 text-[10px] font-bold text-purple-800">
                            Invoice Due: {formatCurrency(selectedInvoice.due)}
                          </span>
                        ) : null}
                      </button>

                      {/* Cash Refund */}
                      <button
                        type="button"
                        onClick={() => setSettlement("Cash Refund")}
                        className={`flex w-full items-center justify-between rounded-xl border p-2.5 text-left text-xs transition cursor-pointer ${
                          settlement === "Cash Refund"
                            ? "border-blue-600 bg-blue-50/80 text-blue-950 font-semibold ring-2 ring-blue-500/20 shadow-2xs"
                            : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Banknote className="h-4 w-4 text-blue-600 shrink-0" />
                          <span>Cash Refund (Drawer Cash Outflow)</span>
                        </div>
                        <span className="text-[10px] text-slate-400">Drawer &darr;</span>
                      </button>

                      {/* bKash / Bank */}
                      <button
                        type="button"
                        onClick={() => setSettlement("bKash/Bank Refund")}
                        className={`flex w-full items-center justify-between rounded-xl border p-2.5 text-left text-xs transition cursor-pointer ${
                          settlement === "bKash/Bank Refund"
                            ? "border-indigo-600 bg-indigo-50/80 text-indigo-950 font-semibold ring-2 ring-indigo-500/20 shadow-2xs"
                            : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Smartphone className="h-4 w-4 text-indigo-600 shrink-0" />
                          <span>bKash / Bank Account Refund</span>
                        </div>
                        <span className="text-[10px] text-slate-400">Bank &darr;</span>
                      </button>

                      {/* Customer Credit */}
                      <button
                        type="button"
                        onClick={() => setSettlement("Customer Credit")}
                        className={`flex w-full items-center justify-between rounded-xl border p-2.5 text-left text-xs transition cursor-pointer ${
                          settlement === "Customer Credit"
                            ? "border-teal-600 bg-teal-50/80 text-teal-950 font-semibold ring-2 ring-teal-500/20 shadow-2xs"
                            : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <CreditCard className="h-4 w-4 text-teal-600 shrink-0" />
                          <span>Store Advance Wallet Credit</span>
                        </div>
                        <span className="text-[10px] text-slate-400">Wallet &uarr;</span>
                      </button>

                      {/* Exchange */}
                      <button
                        type="button"
                        onClick={() => setSettlement("Exchange")}
                        className={`flex w-full items-center justify-between rounded-xl border p-2.5 text-left text-xs transition cursor-pointer ${
                          settlement === "Exchange"
                            ? "border-amber-600 bg-amber-50/80 text-amber-950 font-semibold ring-2 ring-amber-500/20 shadow-2xs"
                            : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <RefreshCw className="h-4 w-4 text-amber-600 shrink-0" />
                          <span>Product Exchange (Part Swap)</span>
                        </div>
                        <span className="text-[10px] text-amber-700 font-bold">Auto Diff</span>
                      </button>
                    </div>
                  </div>

                  {/* Sub-selector for bKash/Bank account */}
                  {settlement === "bKash/Bank Refund" && (
                    <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-2.5">
                      <label className="block text-[10px] font-semibold text-indigo-900 mb-1">
                        Select Refund Account
                      </label>
                      <select
                        value={refundAccount}
                        onChange={(e) => setRefundAccount(e.target.value)}
                        className="w-full rounded-lg border border-indigo-200 bg-white p-1.5 text-xs text-slate-800 focus:outline-none"
                      >
                        <option value="bKash Merchant (01712-345678)">bKash Merchant (01712-345678)</option>
                        <option value="City Bank (A/C: 1102938475)">City Bank (A/C: 1102938475)</option>
                        <option value="Nagad Business (01812-987654)">Nagad Business (01812-987654)</option>
                      </select>
                    </div>
                  )}

                  {/* Sub-selector for Exchange */}
                  {settlement === "Exchange" && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3 space-y-2 text-xs">
                      <span className="font-bold text-amber-900 block text-[11px] uppercase">
                        Select Replacement Item
                      </span>
                      <select
                        value={exchangeProductId}
                        onChange={(e) => setExchangeProductId(e.target.value)}
                        className="w-full rounded-lg border border-amber-200 bg-white p-1.5 text-xs text-slate-800 focus:outline-none"
                      >
                        <option value="">-- Choose Replacement Product --</option>
                        {allProducts.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({formatCurrency(p.sellingPrice)}) [Stock: {p.stock}]
                          </option>
                        ))}
                      </select>
                      {replacementProduct && (
                        <div className="rounded-lg bg-white p-2 border border-amber-200 text-[11px] flex justify-between items-center">
                          <span>Replacement: {formatCurrency(exchangeTotal)}</span>
                          <span
                            className={`font-bold ${
                              priceDifference > 0 ? "text-amber-700" : "text-emerald-700"
                            }`}
                          >
                            {priceDifference > 0
                              ? `+${formatCurrency(priceDifference)} Customer Pays`
                              : `-${formatCurrency(Math.abs(priceDifference))} Refund Store`}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Live Impact Receipt Preview */}
                  <div className="rounded-2xl border border-slate-200 bg-gradient-to-b from-slate-50 to-white p-4 shadow-xs space-y-2.5">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                        Live Impact Breakdown
                      </span>
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                        Auto Calculated
                      </span>
                    </div>

                    <div className="space-y-1 text-xs">
                      <div className="flex justify-between text-slate-600">
                        <span>Original Gross Invoice:</span>
                        <span className="font-medium text-slate-900">{formatCurrency(originalInvoiceTotal)}</span>
                      </div>
                      <div className="flex justify-between text-rose-600">
                        <span>Total Return Adjustment ({selectedLines.length} items):</span>
                        <span className="font-bold">-{formatCurrency(totalRefundAmount)}</span>
                      </div>
                      <div className="flex justify-between border-t border-slate-100 pt-1.5 text-sm font-bold text-blue-800">
                        <span>New Net Sale:</span>
                        <span>{formatCurrency(netSaleAmount)}</span>
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-2.5 text-[11px] space-y-1 text-slate-600">
                      {selectedInvoice && selectedInvoice.due > 0 && (
                        <div className="mb-2 rounded-lg border border-purple-200 bg-purple-50/90 p-2 text-purple-950 space-y-1">
                          <div className="flex items-center justify-between font-bold text-xs">
                            <span>Invoice Due Offset (Auto):</span>
                            <span className="font-mono text-rose-700">
                              -{formatCurrency(Math.min(selectedInvoice.due, totalRefundAmount))}
                            </span>
                          </div>
                          <div className="flex justify-between text-[11px]">
                            <span>Due After Return:</span>
                            <span className="font-mono font-bold">
                              {formatCurrency(Math.max(0, selectedInvoice.due - totalRefundAmount))}
                              {selectedInvoice.due <= totalRefundAmount && " (Cleared to ৳0 ✓)"}
                            </span>
                          </div>
                          {totalRefundAmount > selectedInvoice.due && (
                            <div className="flex justify-between text-[11px] pt-1 border-t border-purple-200 text-blue-900 font-semibold">
                              <span>
                                {settlement === "Due Deduction"
                                  ? "Additional Due Deduction (Customer Ledger):"
                                  : "Excess Cash Refund:"}
                              </span>
                              <span className="font-mono text-blue-700 font-bold">
                                {formatCurrency(totalRefundAmount - selectedInvoice.due)}
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span>Customer Total Ledger Due:</span>
                        <span className="font-semibold text-slate-800">
                          {formatCurrency(
                            Math.max(
                              0,
                              customerDueAmount -
                                (settlement === "Due Deduction"
                                  ? Math.min(customerDueAmount, totalRefundAmount)
                                  : Math.min(selectedInvoice?.due || 0, totalRefundAmount))
                            )
                          )}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total Units Returned:</span>
                        <span className="font-bold text-slate-800">
                          {totalReturnQty} pcs
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= STEP 3: Review & Final Confirmation ================= */}
          {step === 3 && selectedInvoice && selectedLines.length > 0 && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 mb-3">
                  Return Voucher Summary ({selectedLines.length} Items)
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs mb-4">
                  <div>
                    <span className="text-slate-400 block text-[11px]">Invoice:</span>
                    <span className="font-mono font-bold text-blue-700">
                      {selectedInvoice.invoiceNo}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Customer:</span>
                    <span className="font-semibold text-slate-800">{selectedInvoice.customer}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Total Items Returned:</span>
                    <span className="font-semibold text-slate-800">
                      {selectedLines.length} lines ({totalReturnQty} pcs)
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Total Refund Value:</span>
                    <span className="font-bold text-rose-600 text-sm">
                      {formatCurrency(totalRefundAmount)}
                    </span>
                  </div>
                </div>

                {/* Multi-Item Review Table */}
                <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-100 bg-slate-50 font-semibold text-slate-500">
                      <tr>
                        <th className="py-2.5 px-3">Item Name &amp; SKU</th>
                        <th className="py-2.5 px-3 text-center">Return Qty</th>
                        <th className="py-2.5 px-3 text-right">Unit Price</th>
                        <th className="py-2.5 px-3">Condition &amp; Route</th>
                        <th className="py-2.5 px-3">Reason</th>
                        <th className="py-2.5 pr-3 text-right">Refund Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {selectedLines.map((line) => {
                        const config = itemConfigs[line.product.id] || {
                          returnQuantity: 1,
                          condition: "Sellable",
                          reason: "Defective Product Return",
                        };
                        const sub = config.returnQuantity * line.unitPrice;
                        return (
                          <tr key={line.id} className="hover:bg-slate-50/50">
                            <td className="py-2.5 px-3">
                              <span className="font-semibold text-slate-900 block">{line.product.name}</span>
                              <span className="font-mono text-[10px] text-slate-400">{line.product.code}</span>
                            </td>
                            <td className="py-2.5 px-3 text-center font-bold text-slate-800">
                              {config.returnQuantity} pcs
                            </td>
                            <td className="py-2.5 px-3 text-right text-slate-600">
                              {formatCurrency(line.unitPrice)}
                            </td>
                            <td className="py-2.5 px-3">
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                  config.condition === "Sellable"
                                    ? "bg-emerald-100 text-emerald-800"
                                    : config.condition === "Damaged"
                                    ? "bg-rose-100 text-rose-800"
                                    : "bg-purple-100 text-purple-800"
                                }`}
                              >
                                {config.condition}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-slate-700">{config.reason}</td>
                            <td className="py-2.5 pr-3 text-right font-bold text-rose-600">
                              {formatCurrency(sub)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot className="border-t border-slate-200 bg-slate-50 font-bold text-xs">
                      <tr>
                        <td colSpan={5} className="py-2.5 px-3 text-right text-slate-700">
                          Total Refund Amount:
                        </td>
                        <td className="py-2.5 pr-3 text-right text-rose-600 text-sm">
                          {formatCurrency(totalRefundAmount)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* 4 Multi-Module Impact Badges */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3">
                  <div className="flex items-center gap-1.5 font-bold text-emerald-800 mb-1">
                    <PackageCheck className="h-4 w-4" />
                    <span>Inventory Update</span>
                  </div>
                  <p className="text-slate-600 text-[11px]">
                    Automatic stock updates: Sellable items will be restored to Main Warehouse; damaged/defective items will be routed to Quarantine Stock.
                  </p>
                </div>

                <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-3">
                  <div className="flex items-center gap-1.5 font-bold text-blue-800 mb-1">
                    <RotateCcw className="h-4 w-4" />
                    <span>Sales Invoice &amp; Net Sales</span>
                  </div>
                  <p className="text-slate-600 text-[11px]">
                    Invoice linked. Gross {formatCurrency(originalInvoiceTotal)} &minus; Return{" "}
                    {formatCurrency(totalRefundAmount)} = Net {formatCurrency(netSaleAmount)}.
                  </p>
                </div>

                <div className="rounded-xl border border-purple-200 bg-purple-50/60 p-3">
                  <div className="flex items-center gap-1.5 font-bold text-purple-800 mb-1">
                    <Wallet className="h-4 w-4" />
                    <span>Customer Ledger &amp; Due</span>
                  </div>
                  <p className="text-slate-600 text-[11px]">
                    {selectedInvoice && selectedInvoice.due > 0
                      ? `Applied to Invoice Due: -${formatCurrency(
                          Math.min(selectedInvoice.due, totalRefundAmount)
                        )}. Invoice Due becomes ${formatCurrency(
                          Math.max(0, selectedInvoice.due - totalRefundAmount)
                        )}.${
                          customerDueAmount > 0
                            ? ` Customer Total Ledger Due reduces to ${formatCurrency(
                                Math.max(
                                  0,
                                  customerDueAmount -
                                    (settlement === "Due Deduction"
                                      ? Math.min(customerDueAmount, totalRefundAmount)
                                      : Math.min(selectedInvoice.due, totalRefundAmount))
                                )
                              )}.`
                            : ""
                        }`
                      : `Customer Total Ledger Due: ${formatCurrency(customerDueAmount)}.`}
                  </p>
                </div>

                <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3">
                  <div className="flex items-center gap-1.5 font-bold text-amber-800 mb-1">
                    <Coins className="h-4 w-4" />
                    <span>Accounts &amp; Cash Book</span>
                  </div>
                  <p className="text-slate-600 text-[11px]">
                    {selectedInvoice && selectedInvoice.due > 0 && totalRefundAmount <= selectedInvoice.due
                      ? "Full Due Offset: No cash outflow from counter drawer required."
                      : settlement === "Cash Refund"
                      ? `Net cash outflow of ${formatCurrency(
                          Math.max(0, totalRefundAmount - (selectedInvoice?.due || 0))
                        )} from counter drawer.`
                      : `Digital / Credit ledger synchronized.`}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-6 py-3.5">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition shadow-2xs cursor-pointer"
            >
              Back
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                handleReset();
                onClose();
              }}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition shadow-2xs cursor-pointer"
            >
              Cancel
            </button>
          )}

          {step < 3 ? (
            <button
              type="button"
              disabled={step === 1 && !selectedInvoice}
              onClick={() => {
                if (step === 1 && selectedInvoice) {
                  setStep(2);
                } else if (step === 2) {
                  handleProceedToReview();
                }
              }}
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition disabled:opacity-50 cursor-pointer"
            >
              <span>Continue</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinalSubmit}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700 transition cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Confirm &amp; Execute Return ({selectedLines.length} Items)</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
