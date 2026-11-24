"use client";

import { useState } from "react";
import { Building2, Calendar, CheckCircle2, FileText, Package, Plus, Printer, Trash2, X } from "lucide-react";
import type { SupplierBill, SupplierBillItem } from "@/data/supplierBills";
import { initialProducts } from "@/data/products";
import { formatCurrency } from "@/lib/currency";

interface SupplierBillDetailsModalProps {
  bill: SupplierBill | null;
  onClose: () => void;
  onPayBill?: (bill: SupplierBill) => void;
  onAddProductToBill?: (billId: string, item: SupplierBillItem) => void;
  onRemoveProductFromBill?: (billId: string, itemIndex: number) => void;
}

export default function SupplierBillDetailsModal({
  bill,
  onClose,
  onPayBill,
  onAddProductToBill,
  onRemoveProductFromBill,
}: SupplierBillDetailsModalProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [quantity, setQuantity] = useState<number>(1);
  const [unitCost, setUnitCost] = useState<number>(0);
  const [addError, setAddError] = useState<string | null>(null);

  if (!bill) return null;

  const items = bill.items || [];
  const totalItemQty = items.reduce((sum, it) => sum + it.quantity, 0);

  function handleProductChange(prodId: string) {
    setSelectedProductId(prodId);
    const prod = initialProducts.find((p) => p.id === prodId);
    if (prod) {
      setUnitCost(prod.purchasePrice);
      setQuantity(1);
    }
  }

  function handleAddProductSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!bill) return;
    if (!selectedProductId) {
      setAddError("Please select a product from the list.");
      return;
    }
    if (quantity <= 0) {
      setAddError("Quantity must be greater than 0.");
      return;
    }
    const prod = initialProducts.find((p) => p.id === selectedProductId);
    if (!prod) return;

    const newItem: SupplierBillItem = {
      productId: prod.id,
      name: prod.name,
      code: prod.code,
      quantity,
      unitCost,
      totalCost: quantity * unitCost,
    };

    if (onAddProductToBill) {
      onAddProductToBill(bill.id, newItem);
    }
    setShowAddForm(false);
    setSelectedProductId("");
    setQuantity(1);
    setUnitCost(0);
    setAddError(null);
  }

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
        aria-label="Supplier Bill Details"
        className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 font-bold">
              <FileText className="h-5 w-5" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">{bill.billNo}</h2>
                <span
                  className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    bill.status === "Paid"
                      ? "bg-emerald-100 text-emerald-700"
                      : bill.status === "Partially Paid"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-rose-100 text-rose-700"
                  }`}
                >
                  {bill.status}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                PO Reference: <span className="font-semibold text-blue-600">{bill.poNo}</span> • Supplier: <span className="font-semibold text-slate-800">{bill.supplierName}</span>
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

        {/* Body */}
        <div className="overflow-y-auto p-6 space-y-5">
          {/* Metadata Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4 text-xs">
            <div>
              <span className="text-slate-400 block">Bill Date</span>
              <span className="font-semibold text-slate-900">{bill.billDate}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Due Date</span>
              <span className="font-semibold text-slate-900">{bill.dueDate}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Aging</span>
              <span className={`font-semibold ${bill.agingDays > 30 ? "text-rose-600 font-bold" : "text-slate-900"}`}>
                {bill.agingDays} days
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Supplier Code</span>
              <span className="font-semibold text-slate-900">{bill.supplierCode}</span>
            </div>
          </div>

          {/* Products in this Bill */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                <Package className="h-4 w-4 text-slate-400" />
                Products & Procurement Items ({items.length} {items.length === 1 ? "part" : "parts"})
              </h3>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-500">
                  Total Qty: {totalItemQty} pcs
                </span>
                {onAddProductToBill && (
                  <button
                    type="button"
                    onClick={() => setShowAddForm((v) => !v)}
                    className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-600 hover:bg-blue-100 cursor-pointer"
                  >
                    <Plus className="h-3 w-3" />
                    <span>{showAddForm ? "Cancel" : "Add Product"}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Quick Add Product Inline Form */}
            {showAddForm && (
              <form
                onSubmit={handleAddProductSubmit}
                className="mb-3 rounded-xl border border-blue-200 bg-blue-50/60 p-3 space-y-2.5"
              >
                <div className="text-xs font-bold text-blue-900">Add Part to this Bill</div>
                {addError && (
                  <div className="text-xs text-rose-600 font-medium">{addError}</div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
                  <div className="sm:col-span-6">
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Part / Item
                    </label>
                    <select
                      value={selectedProductId}
                      onChange={(e) => handleProductChange(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none"
                    >
                      <option value="">-- Select Product --</option>
                      {initialProducts.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.code}) - {formatCurrency(p.purchasePrice)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Qty
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-semibold text-slate-900 focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Unit (৳)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={unitCost}
                      onChange={(e) => setUnitCost(Math.max(0, parseFloat(e.target.value) || 0))}
                      className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-semibold text-slate-900 focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      className="w-full rounded-lg bg-blue-600 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
                    >
                      + Add
                    </button>
                  </div>
                </div>
              </form>
            )}

            {items.length > 0 ? (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                    <tr>
                      <th className="py-2.5 px-3">Product Name</th>
                      <th className="py-2.5 px-3">SKU / Code</th>
                      <th className="py-2.5 px-3 text-center">Quantity</th>
                      <th className="py-2.5 px-3 text-right">Unit Cost</th>
                      <th className="py-2.5 px-3 text-right">Total Cost</th>
                      {onRemoveProductFromBill && <th className="py-2.5 px-3 w-8"></th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {items.map((it, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50">
                        <td className="py-2.5 px-3 font-medium text-slate-800">{it.name}</td>
                        <td className="py-2.5 px-3 text-slate-400 font-mono">{it.code}</td>
                        <td className="py-2.5 px-3 text-center font-bold text-slate-900">{it.quantity} pcs</td>
                        <td className="py-2.5 px-3 text-right text-slate-600">{formatCurrency(it.unitCost)}</td>
                        <td className="py-2.5 px-3 text-right font-bold text-slate-900">{formatCurrency(it.totalCost)}</td>
                        {onRemoveProductFromBill && (
                          <td className="py-2.5 px-3 text-center">
                            <button
                              type="button"
                              onClick={() => onRemoveProductFromBill(bill.id, idx)}
                              className="text-slate-400 hover:text-rose-600"
                              title="Remove item"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-400">
                No individual item breakdown recorded for this legacy bill. Total procurement value: {formatCurrency(bill.totalAmount)}.
              </div>
            )}
          </div>

          {/* Financials Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div>
              <span className="text-xs text-slate-500 block">Total Bill Amount:</span>
              <span className="text-base font-bold text-slate-900">{formatCurrency(bill.totalAmount)}</span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Paid So Far:</span>
              <span className="text-base font-bold text-emerald-600">{formatCurrency(bill.paidAmount)}</span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Balance Payable:</span>
              <span className={`text-base font-bold ${bill.balanceDue > 0 ? "text-rose-600" : "text-emerald-600"}`}>
                {formatCurrency(bill.balanceDue)}
              </span>
            </div>
          </div>

          {bill.notes && (
            <div className="rounded-xl border border-slate-100 bg-white p-3 text-xs text-slate-600">
              <span className="font-semibold text-slate-800 block mb-0.5">Notes:</span>
              <p>{bill.notes}</p>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-6 py-3.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-100 cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5 text-slate-500" />
            Print Voucher
          </button>

          <div className="flex items-center gap-2">
            {bill.balanceDue > 0 && onPayBill && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onPayBill(bill);
                }}
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 cursor-pointer"
              >
                Pay Bill ({formatCurrency(bill.balanceDue)})
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
