"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  FileEdit,
  MapPin,
  Package,
  User,
  Warehouse as WarehouseIcon,
  X,
} from "lucide-react";
import type { InventoryMovementRecord } from "@/data/inventoryReports";
import { warehouses, type Warehouse } from "@/data/stockMovement";
import { loadStoredProducts, saveStoredProducts, type Product } from "@/data/products";
import { formatCurrency, formatNumber } from "@/lib/currency";

interface EditStockMovementModalProps {
  record: InventoryMovementRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (updatedRecord: InventoryMovementRecord) => void;
}

export default function EditStockMovementModal({
  record,
  isOpen,
  onClose,
  onSuccess,
}: EditStockMovementModalProps) {
  const [referenceNo, setReferenceNo] = useState("");
  const [dateStr, setDateStr] = useState("");
  const [warehouse, setWarehouse] = useState<Warehouse>(warehouses[0]);
  const [quantity, setQuantity] = useState("10");
  const [remarks, setRemarks] = useState("");
  const [performedBy, setPerformedBy] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && record) {
      setReferenceNo(record.referenceNo);
      setDateStr(record.dateISO || new Date().toISOString().split("T")[0]);
      const matchedWarehouse =
        warehouses.find((w) => record.warehouse.includes(w)) || warehouses[0];
      setWarehouse(matchedWarehouse);
      setQuantity(Math.abs(record.quantity).toString());
      setRemarks(record.remarks);
      setPerformedBy(record.performedBy || "Admin");
      setError(null);
    }
  }, [isOpen, record]);

  if (!isOpen || !record) return null;

  const { product, type } = record;
  const parsedQty = parseInt(quantity, 10) || 0;
  const originalQty = Math.abs(record.quantity);
  const qtyDiff = parsedQty - originalQty;

  // Signed new quantity based on movement type
  let newSignedQty = parsedQty;
  if (type === "Stock Out" || (type === "Adjustment" && record.quantity < 0)) {
    newSignedQty = -parsedQty;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!record) return;

    if (!referenceNo.trim()) {
      setError("Reference number is required.");
      return;
    }

    if (parsedQty <= 0) {
      setError("Quantity must be greater than 0.");
      return;
    }

    // Recalculate stock impact if quantity changed
    if (qtyDiff !== 0) {
      const allProds = loadStoredProducts();
      const currentProd = allProds.find((p) => p.id === product.id) || product;
      let stockCorrection = 0;
      if (type === "Stock In") {
        stockCorrection = qtyDiff;
      } else if (type === "Stock Out" || type === "Transfer") {
        stockCorrection = -qtyDiff;
      } else if (type === "Adjustment") {
        stockCorrection = record.quantity >= 0 ? qtyDiff : -qtyDiff;
      }

      const updatedStock = Math.max(0, currentProd.stock + stockCorrection);
      const updatedProd: Product = { ...currentProd, stock: updatedStock };
      const updatedProds = allProds.map((p) => (p.id === product.id ? updatedProd : p));
      saveStoredProducts(updatedProds);
    }

    const updatedRecord: InventoryMovementRecord = {
      ...record,
      referenceNo: referenceNo.trim(),
      dateISO: dateStr,
      warehouse,
      quantity: newSignedQty,
      remarks: remarks.trim(),
      performedBy: performedBy.trim() || "Admin",
      totalValue: parsedQty * (record.unitPrice || product.purchasePrice || 450),
    };

    onSuccess(updatedRecord);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs cursor-pointer"
      />

      {/* Modal Dialog */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Edit Stock Movement"
        className="relative flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl animate-in fade-in"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <FileEdit className="h-5 w-5" strokeWidth={2.25} />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">Edit Movement Record</h2>
              <p className="text-xs text-slate-500 font-mono">{record.referenceNo}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
              <span>{error}</span>
            </div>
          )}

          {/* Product Banner */}
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 flex items-center justify-between">
            <div>
              <span className="font-bold text-slate-900 text-sm block">{product.name}</span>
              <span className="text-xs text-slate-500 font-mono">
                {product.code} • {product.category}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Type</span>
              <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                {type}
              </span>
            </div>
          </div>

          {/* Reference & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Reference Number *
              </label>
              <input
                type="text"
                required
                value={referenceNo}
                onChange={(e) => setReferenceNo(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-mono font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Date *
              </label>
              <input
                type="date"
                required
                value={dateStr}
                onChange={(e) => setDateStr(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
              />
            </div>
          </div>

          {/* Quantity & Warehouse */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Quantity * ({product.unit || "pcs"})
              </label>
              <input
                type="number"
                min="1"
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Warehouse *
              </label>
              <select
                value={warehouse}
                onChange={(e) => setWarehouse(e.target.value as Warehouse)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none"
              >
                {warehouses.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Remarks */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Remarks / Notes *
            </label>
            <input
              type="text"
              required
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
            />
          </div>

          {/* Authorized By */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Authorized / Handled By
            </label>
            <input
              type="text"
              value={performedBy}
              onChange={(e) => setPerformedBy(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 focus:outline-none"
            />
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 cursor-pointer transition"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
