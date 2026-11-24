"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  FileText,
  Package,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Undo2,
  X,
} from "lucide-react";
import { loadStoredPurchaseOrders, type PurchaseOrderRecord } from "@/data/purchaseOrders";
import { initialSuppliers, type Supplier } from "@/data/suppliers";
import { initialProducts, type Product } from "@/data/products";
import type {
  PurchaseReturnItem,
  PurchaseReturnRecord,
  ReturnReason,
} from "@/data/returns";
import { formatCurrency } from "@/lib/currency";

interface NewPurchaseReturnModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (newReturn: PurchaseReturnRecord) => void;
}

const SUPPLIER_RETURN_REASONS: ReturnReason[] = [
  "Defective Product",
  "Damaged Product",
  "Wrong Product",
  "Wrong Size/Model",
  "Over-delivery Return",
  "Warranty Return",
  "Other",
];

interface PoItemSelection {
  productId: string;
  productName: string;
  sku: string;
  unitCost: number;
  orderedQty: number;
  returnQty: number;
  reason: ReturnReason;
  selected: boolean;
}

export default function NewPurchaseReturnModal({
  isOpen,
  onClose,
  onSubmit,
}: NewPurchaseReturnModalProps) {
  const [returnMode, setReturnMode] = useState<"po" | "direct">("po");
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Return Date
  const [returnDateISO, setReturnDateISO] = useState<string>(() =>
    new Date().toISOString().slice(0, 10)
  );

  // PO Mode States
  const [searchPo, setSearchPo] = useState("");
  const [selectedPo, setSelectedPo] = useState<PurchaseOrderRecord | null>(null);
  const [poItems, setPoItems] = useState<PoItemSelection[]>([]);

  // Direct Mode States
  const [selectedSupplierId, setSelectedSupplierId] = useState<string>(
    initialSuppliers[0]?.id || ""
  );
  const [directPoRef, setDirectPoRef] = useState("");
  const [productSearch, setProductSearch] = useState("");
  const [selectedProductId, setSelectedProductId] = useState<string>("");
  const [directQty, setDirectQty] = useState<number>(1);
  const [directCost, setDirectCost] = useState<number>(0);
  const [directReason, setDirectReason] = useState<ReturnReason>("Defective Product");

  const [notes, setNotes] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Load all purchase orders (including stored ones)
  const allPos = useMemo(() => {
    return loadStoredPurchaseOrders();
  }, [isOpen]);

  const matchedPos = useMemo(() => {
    const q = searchPo.trim().toLowerCase();
    return allPos.filter(
      (po) =>
        po.poNo.toLowerCase().includes(q) ||
        po.supplierName.toLowerCase().includes(q)
    );
  }, [allPos, searchPo]);

  // When PO is selected, populate line items
  function handleSelectPo(po: PurchaseOrderRecord) {
    setSelectedPo(po);
    setErrorMsg("");
    const mapped: PoItemSelection[] = po.lines.map((line, idx) => ({
      productId: line.productId,
      productName: line.name,
      sku: line.code,
      unitCost: line.unitCost,
      orderedQty: line.orderedQty,
      returnQty: 1,
      reason: "Defective Product",
      selected: idx === 0, // pre-check first item
    }));
    setPoItems(mapped);
    setStep(2);
  }

  // Update item in PO mode
  function handleTogglePoItem(productId: string) {
    setPoItems((prev) =>
      prev.map((it) =>
        it.productId === productId ? { ...it, selected: !it.selected } : it
      )
    );
  }

  function handleUpdatePoItemQty(productId: string, qty: number) {
    setPoItems((prev) =>
      prev.map((it) =>
        it.productId === productId
          ? { ...it, returnQty: Math.max(1, Math.min(qty, it.orderedQty)) }
          : it
      )
    );
  }

  function handleUpdatePoItemReason(productId: string, reason: ReturnReason) {
    setPoItems((prev) =>
      prev.map((it) =>
        it.productId === productId ? { ...it, reason } : it
      )
    );
  }

  // Direct Mode Product Selection
  const directSelectedProduct = useMemo(() => {
    return initialProducts.find((p) => p.id === selectedProductId) || null;
  }, [selectedProductId]);

  useEffect(() => {
    if (directSelectedProduct) {
      setDirectCost(directSelectedProduct.purchasePrice);
    }
  }, [directSelectedProduct]);

  const matchedProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return initialProducts.slice(0, 8);
    return initialProducts.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    ).slice(0, 10);
  }, [productSearch]);

  const activeSupplier = useMemo(() => {
    return initialSuppliers.find((s) => s.id === selectedSupplierId) || initialSuppliers[0];
  }, [selectedSupplierId]);

  // Compute items to return
  const finalReturnItems: PurchaseReturnItem[] = useMemo(() => {
    if (returnMode === "po") {
      return poItems
        .filter((it) => it.selected && it.returnQty > 0)
        .map((it) => ({
          productId: it.productId,
          productName: it.productName,
          sku: it.sku,
          unitCost: it.unitCost,
          orderedQuantity: it.orderedQty,
          returnQuantity: it.returnQty,
          reason: it.reason,
        }));
    } else {
      if (!directSelectedProduct || directQty <= 0) return [];
      return [
        {
          productId: directSelectedProduct.id,
          productName: directSelectedProduct.name,
          sku: directSelectedProduct.code,
          unitCost: directCost || directSelectedProduct.purchasePrice,
          orderedQuantity: directQty,
          returnQuantity: directQty,
          reason: directReason,
        },
      ];
    }
  }, [returnMode, poItems, directSelectedProduct, directQty, directCost, directReason]);

  const totalDebitAmount = useMemo(() => {
    return finalReturnItems.reduce(
      (sum, it) => sum + it.returnQuantity * it.unitCost,
      0
    );
  }, [finalReturnItems]);

  function handleProceedToReview() {
    if (returnMode === "po") {
      const selected = poItems.filter((it) => it.selected);
      if (selected.length === 0) {
        setErrorMsg("Please select at least one product line to return.");
        return;
      }
      for (const item of selected) {
        if (item.returnQty <= 0 || item.returnQty > item.orderedQty) {
          setErrorMsg(
            `Return quantity for ${item.productName} must be between 1 and ${item.orderedQty}.`
          );
          return;
        }
      }
    } else {
      if (!directSelectedProduct) {
        setErrorMsg("Please search and select a product to return.");
        return;
      }
      if (directQty <= 0) {
        setErrorMsg("Return quantity must be at least 1.");
        return;
      }
      if (directCost < 0) {
        setErrorMsg("Unit cost cannot be negative.");
        return;
      }
    }

    setErrorMsg("");
    setStep(3);
  }

  function handleFinalSubmit() {
    if (finalReturnItems.length === 0) {
      setErrorMsg("No items selected for return.");
      return;
    }

    const supplierId = returnMode === "po" && selectedPo ? selectedPo.supplierId : activeSupplier.id;
    const supplierName = returnMode === "po" && selectedPo ? selectedPo.supplierName : activeSupplier.name;
    const poNo = returnMode === "po" && selectedPo ? selectedPo.poNo : (directPoRef.trim() || "DIRECT-RETURN");

    const dateObj = new Date(returnDateISO);
    const formattedDate = dateObj.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    const newRecord: PurchaseReturnRecord = {
      id: `pr-${Date.now()}`,
      returnNo: `PR-0000${Math.floor(10 + Math.random() * 90)}`,
      poNo,
      supplierId,
      supplierName,
      dateISO: returnDateISO,
      date: formattedDate,
      items: finalReturnItems,
      totalDebitAmount,
      status: "Completed",
      notes: notes.trim() || undefined,
    };

    onSubmit(newRecord);
    handleReset();
    onClose();
  }

  function handleReset() {
    setReturnMode("po");
    setStep(1);
    setSelectedPo(null);
    setPoItems([]);
    setSearchPo("");
    setSelectedProductId("");
    setDirectQty(1);
    setDirectCost(0);
    setDirectPoRef("");
    setNotes("");
    setErrorMsg("");
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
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
        aria-label="New Supplier Return"
        className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Undo2 className="h-4 w-4" strokeWidth={2.25} />
            </span>
            <div>
              <h2 className="text-lg font-bold text-slate-900">New Supplier Return (Debit Note)</h2>
              <p className="text-xs text-slate-500">
                Step {step} of 3 —{" "}
                {step === 1
                  ? returnMode === "po"
                    ? "Select Purchase Order"
                    : "Select Supplier & Product"
                  : step === 2
                  ? "Specify Items & Return Reasons"
                  : "Confirm Stock Deduction & Issue Debit Note"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              handleReset();
              onClose();
            }}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        {/* Tabs for Mode (Step 1 only) */}
        {step === 1 && (
          <div className="flex border-b border-slate-100 bg-slate-50/50 px-6 pt-3">
            <button
              type="button"
              onClick={() => {
                setReturnMode("po");
                setErrorMsg("");
              }}
              className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition ${
                returnMode === "po"
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              Option 1: Return from Purchase Order (PO)
            </button>
            <button
              type="button"
              onClick={() => {
                setReturnMode("direct");
                setErrorMsg("");
              }}
              className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition ${
                returnMode === "direct"
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              Option 2: Direct Supplier Return (Manual)
            </button>
          </div>
        )}

        {/* Modal Body */}
        <div className="overflow-y-auto p-6 space-y-4">
          {errorMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* STEP 1: PO MODE */}
          {step === 1 && returnMode === "po" && (
            <div className="flex flex-col gap-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Search Purchase Order Number or Supplier Name
                </label>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchPo}
                    onChange={(e) => setSearchPo(e.target.value)}
                    placeholder="e.g. PO-2024-0019, Exide Batteries, Dhaka Motors..."
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-semibold text-slate-500">
                  Purchase Orders ({matchedPos.length} available):
                </span>
                <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                  {matchedPos.map((po) => {
                    const totalCost = po.lines.reduce((s, l) => s + l.orderedQty * l.unitCost, 0);

                    return (
                      <button
                        key={po.id}
                        type="button"
                        onClick={() => handleSelectPo(po)}
                        className="flex w-full items-center justify-between rounded-xl border border-slate-200 p-3.5 text-left transition hover:border-blue-500 hover:bg-blue-50/50"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-slate-900">{po.poNo}</span>
                            <span className="text-xs text-slate-400">• {po.poDate}</span>
                            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                              {po.status}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-slate-600">
                            Supplier: <span className="font-medium text-slate-800">{po.supplierName}</span> • {po.lines.length} items
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="block font-bold text-slate-900">
                            {formatCurrency(totalCost)}
                          </span>
                          <span className="text-[11px] font-semibold text-blue-600">
                            Select PO &rarr;
                          </span>
                        </div>
                      </button>
                    );
                  })}
                  {matchedPos.length === 0 && (
                    <div className="py-8 text-center text-xs text-slate-400">
                      No purchase orders matching "{searchPo}". Try searching by supplier name or switch to Direct Supplier Return.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STEP 1: DIRECT SUPPLIER RETURN MODE */}
          {step === 1 && returnMode === "direct" && (
            <div className="flex flex-col gap-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Select Supplier / Vendor
                  </label>
                  <select
                    value={selectedSupplierId}
                    onChange={(e) => setSelectedSupplierId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900 focus:border-blue-500 focus:outline-none"
                  >
                    {initialSuppliers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.category})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Supplier Reference / PO # (Optional)
                  </label>
                  <input
                    type="text"
                    value={directPoRef}
                    onChange={(e) => setDirectPoRef(e.target.value)}
                    placeholder="e.g. Challan #, PO Ref, or Direct"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Search & Select Product to Return
                </label>
                <div className="relative mb-2">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Search spare part name, SKU/code, or category..."
                    className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-4 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div className="max-h-44 space-y-1.5 overflow-y-auto rounded-xl border border-slate-200 p-2">
                  {matchedProducts.map((p) => {
                    const isSelected = selectedProductId === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedProductId(p.id)}
                        className={`flex w-full items-center justify-between rounded-lg p-2 text-left text-xs transition ${
                          isSelected
                            ? "bg-amber-50 text-amber-900 font-semibold border border-amber-300"
                            : "hover:bg-slate-50 text-slate-700"
                        }`}
                      >
                        <div>
                          <p className="font-medium text-slate-900">{p.name}</p>
                          <p className="text-[11px] text-slate-400">
                            SKU: {p.code} • Brand: {p.brand} • Stock: {p.stock} pcs
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="font-semibold text-slate-900">
                            Cost: {formatCurrency(p.purchasePrice)}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {directSelectedProduct && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-amber-200 bg-amber-50/50 p-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                      Return Qty
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={directQty}
                      onChange={(e) => setDirectQty(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                      Unit Cost (৳)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={directCost}
                      onChange={(e) => setDirectCost(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                      Total Debit
                    </label>
                    <div className="py-1.5 text-xs font-bold text-amber-700">
                      {formatCurrency(directQty * directCost)}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 2: Configure Return Items (PO Mode) & Common Details */}
          {step === 2 && (
            <div className="flex flex-col gap-4 text-sm">
              {returnMode === "po" && selectedPo && (
                <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-3 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-semibold text-slate-900">PO: {selectedPo.poNo}</span>
                    <span className="text-slate-500 ml-2">({selectedPo.supplierName})</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="font-semibold text-blue-600 hover:underline"
                  >
                    Change PO
                  </button>
                </div>
              )}

              {/* Items Table for PO Mode */}
              {returnMode === "po" && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-semibold text-slate-700">
                      Select Products & Return Quantities from PO
                    </label>
                    <span className="text-[11px] text-slate-400">
                      Check items to include in this return
                    </span>
                  </div>

                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {poItems.map((item) => (
                      <div
                        key={item.productId}
                        className={`rounded-xl border p-3 transition ${
                          item.selected
                            ? "border-amber-400 bg-amber-50/30"
                            : "border-slate-200 opacity-60"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <label className="flex items-start gap-2.5 cursor-pointer flex-1">
                            <input
                              type="checkbox"
                              checked={item.selected}
                              onChange={() => handleTogglePoItem(item.productId)}
                              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-amber-600"
                            />
                            <div>
                              <p className="font-medium text-slate-900">{item.productName}</p>
                              <p className="text-xs text-slate-500">
                                SKU: {item.sku} • Ordered: {item.orderedQty} pcs • Cost: {formatCurrency(item.unitCost)}
                              </p>
                            </div>
                          </label>

                          <div className="text-right">
                            <span className="text-xs font-bold text-slate-900">
                              {formatCurrency(item.returnQty * item.unitCost)}
                            </span>
                          </div>
                        </div>

                        {item.selected && (
                          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-slate-200/60 pt-2.5 text-xs">
                            <div>
                              <label className="mb-1 block font-semibold text-slate-600">
                                Return Qty (Max: {item.orderedQty})
                              </label>
                              <input
                                type="number"
                                min={1}
                                max={item.orderedQty}
                                value={item.returnQty}
                                onChange={(e) =>
                                  handleUpdatePoItemQty(
                                    item.productId,
                                    parseInt(e.target.value) || 1
                                  )
                                }
                                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-900"
                              />
                            </div>
                            <div>
                              <label className="mb-1 block font-semibold text-slate-600">
                                Defect Reason
                              </label>
                              <select
                                value={item.reason}
                                onChange={(e) =>
                                  handleUpdatePoItemReason(
                                    item.productId,
                                    e.target.value as ReturnReason
                                  )
                                }
                                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                              >
                                {SUPPLIER_RETURN_REASONS.map((r) => (
                                  <option key={r} value={r}>
                                    {r}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Date & Reason if direct mode */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Return Date
                  </label>
                  <input
                    type="date"
                    value={returnDateISO}
                    onChange={(e) => setReturnDateISO(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-900 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                {returnMode === "direct" && (
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Return Reason
                    </label>
                    <select
                      value={directReason}
                      onChange={(e) => setDirectReason(e.target.value as ReturnReason)}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
                    >
                      {SUPPLIER_RETURN_REASONS.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Notes */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Notes / Supplier Memo
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Defect details, vendor RMA #, or transport vehicle number..."
                  className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
                />
              </div>

              {/* Total preview */}
              <div className="flex items-center justify-between rounded-xl bg-slate-50 border border-slate-200 p-3.5">
                <span className="text-xs text-slate-600 font-medium">
                  Total Items to Return:{" "}
                  <strong>{finalReturnItems.reduce((acc, it) => acc + it.returnQuantity, 0)} pcs</strong>
                </span>
                <span className="text-sm font-bold text-amber-700">
                  Total Debit Value: {formatCurrency(totalDebitAmount)}
                </span>
              </div>
            </div>
          )}

          {/* STEP 3: Review and Confirm */}
          {step === 3 && (
            <div className="flex flex-col gap-4 text-sm">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-slate-900">Supplier Return Summary</h3>
                  <span className="text-xs font-semibold text-slate-500">{returnDateISO}</span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs mb-3">
                  <div>
                    <span className="text-slate-400 block">Purchase Order:</span>
                    <span className="font-semibold text-slate-800">
                      {returnMode === "po" && selectedPo ? selectedPo.poNo : directPoRef || "Direct"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Supplier:</span>
                    <span className="font-semibold text-slate-800">
                      {returnMode === "po" && selectedPo ? selectedPo.supplierName : activeSupplier.name}
                    </span>
                  </div>
                </div>

                <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                      <tr>
                        <th className="py-2 px-3">Item / SKU</th>
                        <th className="py-2 px-3 text-center">Qty</th>
                        <th className="py-2 px-3 text-right">Cost</th>
                        <th className="py-2 px-3">Reason</th>
                        <th className="py-2 px-3 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {finalReturnItems.map((item, idx) => (
                        <tr key={idx}>
                          <td className="py-2 px-3 font-medium text-slate-800">{item.productName}</td>
                          <td className="py-2 px-3 text-center font-bold text-amber-600">{item.returnQuantity}</td>
                          <td className="py-2 px-3 text-right">{formatCurrency(item.unitCost)}</td>
                          <td className="py-2 px-3 text-slate-600">{item.reason}</td>
                          <td className="py-2 px-3 text-right font-bold text-slate-900">
                            {formatCurrency(item.returnQuantity * item.unitCost)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-3 flex justify-between items-center pt-2">
                  <span className="text-xs text-slate-500">Total Debit Note Amount:</span>
                  <span className="text-base font-bold text-emerald-700">
                    {formatCurrency(totalDebitAmount)}
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-4">
                <h4 className="font-semibold text-emerald-950 text-xs mb-2">
                  System Effects to be Executed:
                </h4>
                <ul className="space-y-1.5 text-xs text-emerald-900">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>
                      <strong>Stock Decrease:</strong> -{finalReturnItems.reduce((acc, it) => acc + it.returnQuantity, 0)} pcs deducted from warehouse inventory.
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>
                      <strong>Supplier Balance Adjustment:</strong> Payable to{" "}
                      {returnMode === "po" && selectedPo ? selectedPo.supplierName : activeSupplier.name}{" "}
                      reduced by -{formatCurrency(totalDebitAmount)}.
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>
                      <strong>Debit Note:</strong> Official supplier return voucher logged in ledger.
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-6 py-4">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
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
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Cancel
            </button>
          )}

          {step === 1 && returnMode === "direct" ? (
            <button
              type="button"
              onClick={() => {
                if (!directSelectedProduct) {
                  setErrorMsg("Please select a product to return.");
                  return;
                }
                setErrorMsg("");
                setStep(2);
              }}
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-700"
            >
              <span>Continue to Return Details</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : step === 2 ? (
            <button
              type="button"
              onClick={handleProceedToReview}
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-700"
            >
              <span>Review Debit Note</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : step === 3 ? (
            <button
              type="button"
              onClick={handleFinalSubmit}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Confirm & Issue Debit Note</span>
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
