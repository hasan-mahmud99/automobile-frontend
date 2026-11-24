"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Building2,
  Calendar,
  Check,
  DollarSign,
  FileText,
  Package,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { loadStoredPurchaseOrders, type PurchaseOrderRecord } from "@/data/purchaseOrders";
import { initialSuppliers, type Supplier } from "@/data/suppliers";
import { initialProducts, type Product } from "@/data/products";
import type { SupplierBill, SupplierBillItem } from "@/data/supplierBills";
import { formatCurrency } from "@/lib/currency";

interface AddSupplierBillModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddBill: (newBill: SupplierBill) => void;
}

export default function AddSupplierBillModal({
  isOpen,
  onClose,
  onAddBill,
}: AddSupplierBillModalProps) {
  const [mode, setMode] = useState<"po" | "manual">("po");

  // Purchase Orders & Suppliers
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrderRecord[]>([]);
  const [selectedPoId, setSelectedPoId] = useState("");
  const [selectedSupplierId, setSelectedSupplierId] = useState("");

  // Bill Form Fields
  const [billNo, setBillNo] = useState("");
  const [poNo, setPoNo] = useState("");
  const [billDate, setBillDate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");
  const [initialPayment, setInitialPayment] = useState<number>(0);

  // Line items
  const [items, setItems] = useState<SupplierBillItem[]>([]);

  // Product selection picker (manual mode)
  const [selectedProductId, setSelectedProductId] = useState("");
  const [itemQuantity, setItemQuantity] = useState<number>(1);
  const [itemUnitCost, setItemUnitCost] = useState<number>(0);
  const [productSearch, setProductSearch] = useState("");

  // Validation
  const [error, setError] = useState<string | null>(null);

  // Initialize dates and default bill number
  useEffect(() => {
    if (isOpen) {
      const pos = loadStoredPurchaseOrders();
      setPurchaseOrders(pos);

      const today = new Date();
      const due = new Date();
      due.setDate(due.getDate() + 15);

      const formatDateStr = (d: Date) =>
        d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

      setBillDate(formatDateStr(today));
      setDueDate(formatDateStr(due));

      const randNum = Math.floor(100 + Math.random() * 900);
      setBillNo(`BILL-2024-${randNum}`);
      setPoNo("PO-2024-MANUAL");
      setSelectedSupplierId(initialSuppliers[0]?.id || "");
      setSelectedPoId("");
      setItems([]);
      setInitialPayment(0);
      setNotes("");
      setError(null);
    }
  }, [isOpen]);

  // When PO is selected in PO mode, auto-fill supplier, PO #, and items
  function handleSelectPo(poId: string) {
    setSelectedPoId(poId);
    setError(null);
    const po = purchaseOrders.find((p) => p.id === poId);
    if (!po) return;

    setPoNo(po.poNo);
    const matchedSupplier = initialSuppliers.find(
      (s) => s.id === po.supplierId || s.name.toLowerCase() === po.supplierName.toLowerCase()
    );
    if (matchedSupplier) {
      setSelectedSupplierId(matchedSupplier.id);
    }

    // Convert PO lines to Bill items
    const billItems: SupplierBillItem[] = po.lines.map((line) => ({
      productId: line.productId,
      name: line.name,
      code: line.code,
      quantity: line.orderedQty,
      unitCost: line.unitCost,
      totalCost: line.orderedQty * line.unitCost,
    }));

    setItems(billItems);
  }

  // Update item unit cost when product selection changes
  function handleProductPickerChange(prodId: string) {
    setSelectedProductId(prodId);
    const prod = initialProducts.find((p) => p.id === prodId);
    if (prod) {
      setItemUnitCost(prod.purchasePrice);
      setItemQuantity(1);
    }
  }

  // Add line item to the bill
  function handleAddItem() {
    if (!selectedProductId) {
      setError("Please choose a product from the catalog to add.");
      return;
    }
    if (itemQuantity <= 0) {
      setError("Quantity must be greater than 0.");
      return;
    }
    if (itemUnitCost < 0) {
      setError("Unit cost cannot be negative.");
      return;
    }

    const prod = initialProducts.find((p) => p.id === selectedProductId);
    if (!prod) return;

    // Check if product already in items
    const existingIndex = items.findIndex((it) => it.productId === prod.id);
    if (existingIndex >= 0) {
      setItems((prev) =>
        prev.map((it, idx) => {
          if (idx !== existingIndex) return it;
          const newQty = it.quantity + itemQuantity;
          return {
            ...it,
            quantity: newQty,
            unitCost: itemUnitCost,
            totalCost: newQty * itemUnitCost,
          };
        })
      );
    } else {
      const newItem: SupplierBillItem = {
        productId: prod.id,
        name: prod.name,
        code: prod.code,
        quantity: itemQuantity,
        unitCost: itemUnitCost,
        totalCost: itemQuantity * itemUnitCost,
      };
      setItems((prev) => [...prev, newItem]);
    }

    // Reset picker inputs
    setSelectedProductId("");
    setItemQuantity(1);
    setItemUnitCost(0);
    setError(null);
  }

  // Update line quantity
  function handleUpdateLineQty(index: number, newQty: number) {
    if (newQty < 1) return;
    setItems((prev) =>
      prev.map((it, idx) => {
        if (idx !== index) return it;
        return {
          ...it,
          quantity: newQty,
          totalCost: newQty * it.unitCost,
        };
      })
    );
  }

  // Update line unit cost
  function handleUpdateLineCost(index: number, newCost: number) {
    if (newCost < 0) return;
    setItems((prev) =>
      prev.map((it, idx) => {
        if (idx !== index) return it;
        return {
          ...it,
          unitCost: newCost,
          totalCost: it.quantity * newCost,
        };
      })
    );
  }

  // Remove line item
  function handleRemoveItem(index: number) {
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  }

  // Total bill amount
  const totalAmount = useMemo(() => {
    return items.reduce((sum, it) => sum + it.totalCost, 0);
  }, [items]);

  const balanceDue = Math.max(0, totalAmount - (initialPayment || 0));

  // Current selected supplier
  const selectedSupplier = useMemo(() => {
    return (
      initialSuppliers.find((s) => s.id === selectedSupplierId) || {
        id: "sup-001",
        name: "Dhaka Motors Ltd",
        code: "SUP-001",
      }
    );
  }, [selectedSupplierId]);

  // Catalog filtered products
  const filteredProducts = useMemo(() => {
    if (!productSearch) return initialProducts;
    const q = productSearch.toLowerCase();
    return initialProducts.filter(
      (p) => p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q)
    );
  }, [productSearch]);

  // Form submission
  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!billNo.trim()) {
      setError("Please provide a Bill Number.");
      return;
    }
    if (items.length === 0) {
      setError("Please add at least one product line item to this supplier bill.");
      return;
    }

    const paid = Math.min(totalAmount, Math.max(0, initialPayment || 0));
    const due = Math.max(0, totalAmount - paid);

    const status =
      due === 0 ? "Paid" : paid > 0 ? "Partially Paid" : "Due";

    const newBill: SupplierBill = {
      id: `sb-${Date.now()}`,
      billNo: billNo.trim(),
      poNo: poNo.trim() || "PO-DIRECT",
      supplierId: selectedSupplier.id,
      supplierName: selectedSupplier.name,
      supplierCode: selectedSupplier.code || "SUP-001",
      billDate,
      dueDate,
      totalAmount,
      paidAmount: paid,
      balanceDue: due,
      status,
      agingDays: 0,
      items,
      notes: notes.trim() || undefined,
    };

    onAddBill(newBill);
    onClose();
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Add Supplier Bill with Products"
        className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <FileText className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Add New Supplier Bill</h2>
              <p className="text-xs text-slate-500">
                Record a supplier procurement invoice with product line items.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="overflow-y-auto p-6 space-y-5 flex-1">
            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
                <span>{error}</span>
              </div>
            )}

            {/* Mode Selector Tabs */}
            <div className="flex rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setMode("po")}
                className={`flex-1 rounded-lg py-2 text-xs font-semibold transition ${
                  mode === "po"
                    ? "bg-white text-blue-600 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                1. Import from Purchase Order (PO)
              </button>
              <button
                type="button"
                onClick={() => setMode("manual")}
                className={`flex-1 rounded-lg py-2 text-xs font-semibold transition ${
                  mode === "manual"
                    ? "bg-white text-blue-600 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                2. Direct / Manual Product Entry
              </button>
            </div>

            {/* Top Grid: PO / Supplier / Bill Numbers */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {mode === "po" ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Select Purchase Order *
                  </label>
                  <select
                    value={selectedPoId}
                    onChange={(e) => handleSelectPo(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
                  >
                    <option value="">-- Choose Purchase Order --</option>
                    {purchaseOrders.map((po) => (
                      <option key={po.id} value={po.id}>
                        {po.poNo} - {po.supplierName} ({po.lines.length} items)
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Select Supplier *
                  </label>
                  <select
                    value={selectedSupplierId}
                    onChange={(e) => setSelectedSupplierId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
                  >
                    {initialSuppliers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.code || "SUP"})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Supplier Bill # *
                </label>
                <input
                  type="text"
                  value={billNo}
                  onChange={(e) => setBillNo(e.target.value)}
                  placeholder="e.g. BILL-2024-094"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 focus:border-blue-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  PO Reference #
                </label>
                <input
                  type="text"
                  value={poNo}
                  onChange={(e) => setPoNo(e.target.value)}
                  placeholder="e.g. PO-2024-001"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Dates Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Bill Issue Date
                </label>
                <input
                  type="text"
                  value={billDate}
                  onChange={(e) => setBillDate(e.target.value)}
                  placeholder="e.g. 15 Nov 2024"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Payment Due Date
                </label>
                <input
                  type="text"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  placeholder="e.g. 30 Nov 2024"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Product Picker Box (Manual Mode or adding additional products to PO) */}
            <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-blue-900 flex items-center gap-1.5 mb-2.5">
                <Package className="h-4 w-4 text-blue-600" />
                Add Product to Bill
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                <div className="sm:col-span-5">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Select Product / Part
                  </label>
                  <select
                    value={selectedProductId}
                    onChange={(e) => handleProductPickerChange(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
                  >
                    <option value="">-- Choose from Catalog --</option>
                    {filteredProducts.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.code}) - {formatCurrency(p.purchasePrice)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Quantity
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={itemQuantity}
                    onChange={(e) => setItemQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Unit Cost (৳)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={itemUnitCost}
                    onChange={(e) => setItemUnitCost(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="w-full inline-flex items-center justify-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Item
                  </button>
                </div>
              </div>
            </div>

            {/* Bill Line Items Table */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Bill Line Items ({items.length})
                </h4>
                {items.length > 0 && (
                  <span className="text-xs font-semibold text-slate-500">
                    Total Qty: {items.reduce((sum, it) => sum + it.quantity, 0)} pcs
                  </span>
                )}
              </div>

              {items.length > 0 ? (
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                      <tr>
                        <th className="py-2.5 px-3">Product</th>
                        <th className="py-2.5 px-3">SKU</th>
                        <th className="py-2.5 px-3 w-24 text-center">Qty</th>
                        <th className="py-2.5 px-3 w-28 text-right">Unit Cost (৳)</th>
                        <th className="py-2.5 px-3 text-right">Total</th>
                        <th className="py-2.5 px-3 w-10 text-center"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {items.map((it, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50">
                          <td className="py-2 px-3 font-medium text-slate-800">{it.name}</td>
                          <td className="py-2 px-3 text-slate-400 font-mono text-[11px]">
                            {it.code}
                          </td>
                          <td className="py-2 px-3 text-center">
                            <input
                              type="number"
                              min="1"
                              value={it.quantity}
                              onChange={(e) =>
                                handleUpdateLineQty(idx, parseInt(e.target.value) || 1)
                              }
                              className="w-16 rounded border border-slate-200 px-1.5 py-0.5 text-center text-xs font-bold text-slate-900"
                            />
                          </td>
                          <td className="py-2 px-3 text-right">
                            <input
                              type="number"
                              min="0"
                              value={it.unitCost}
                              onChange={(e) =>
                                handleUpdateLineCost(idx, parseFloat(e.target.value) || 0)
                              }
                              className="w-20 rounded border border-slate-200 px-1.5 py-0.5 text-right text-xs text-slate-800"
                            />
                          </td>
                          <td className="py-2 px-3 text-right font-bold text-slate-900">
                            {formatCurrency(it.totalCost)}
                          </td>
                          <td className="py-2 px-3 text-center">
                            <button
                              type="button"
                              onClick={() => handleRemoveItem(idx)}
                              className="text-slate-400 hover:text-rose-600 transition"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-400">
                  No line items added yet. Choose a Purchase Order above or pick products from the catalog to add.
                </div>
              )}
            </div>

            {/* Financial Summary & Initial Payment */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div>
                <span className="text-xs text-slate-500 block mb-1">Total Bill Amount</span>
                <span className="text-lg font-bold text-slate-900">
                  {formatCurrency(totalAmount)}
                </span>
              </div>

              <div>
                <label className="text-xs text-slate-500 block mb-1">
                  Initial Downpayment (৳)
                </label>
                <input
                  type="number"
                  min="0"
                  max={totalAmount}
                  value={initialPayment || ""}
                  onChange={(e) =>
                    setInitialPayment(
                      Math.min(totalAmount, Math.max(0, parseFloat(e.target.value) || 0))
                    )
                  }
                  placeholder="0 (Unpaid)"
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-emerald-600 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <span className="text-xs text-slate-500 block mb-1">Balance Due</span>
                <span
                  className={`text-lg font-bold ${
                    balanceDue > 0 ? "text-rose-600" : "text-emerald-600"
                  }`}
                >
                  {formatCurrency(balanceDue)}
                </span>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Bill Notes / Memo
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional supplier invoice notes, receipt reference, or terms..."
                className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Modal Footer */}
          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-6 py-3.5">
            <div className="text-xs text-slate-500">
              Supplier: <span className="font-semibold text-slate-800">{selectedSupplier.name}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={items.length === 0}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <Check className="h-4 w-4" />
                Save Supplier Bill ({formatCurrency(totalAmount)})
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
