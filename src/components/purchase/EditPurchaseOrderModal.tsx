"use client";

import {
  AlertCircle,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Edit3,
  Package,
  Plus,
  RefreshCw,
  Search,
  ShoppingBag,
  Trash2,
  Warehouse as WarehouseIcon,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { initialProducts, type Product } from "@/data/products";
import {
  computePoTotal,
  computePoTotalQty,
  formatPoDate,
  type PurchaseOrderLine,
  type PurchaseOrderRecord,
  type PurchaseOrderStatus,
} from "@/data/purchaseOrders";
import { initialSuppliers } from "@/data/suppliers";
import { warehouses, type Warehouse } from "@/data/stockMovement";
import { formatCurrency } from "@/lib/currency";

interface EditPurchaseOrderModalProps {
  po: PurchaseOrderRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedPo: PurchaseOrderRecord) => void;
}

interface EditableLine {
  productId: string;
  name: string;
  code: string;
  orderedQty: number;
  alreadyReceivedQty: number;
  unitCost: number;
  icon: any;
  iconClassName: string;
}

export default function EditPurchaseOrderModal({
  po,
  isOpen,
  onClose,
  onSave,
}: EditPurchaseOrderModalProps) {
  const [supplierId, setSupplierId] = useState("");
  const [warehouse, setWarehouse] = useState<Warehouse>(warehouses[0]);
  const [status, setStatus] = useState<PurchaseOrderStatus>("Approved");
  const [poDateISO, setPoDateISO] = useState("");
  const [expectedDeliveryISO, setExpectedDeliveryISO] = useState("");
  const [lines, setLines] = useState<EditableLine[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Catalog picker
  const [productQuery, setProductQuery] = useState("");
  const [isCatalogOpen, setIsCatalogOpen] = useState(false);

  useEffect(() => {
    if (!po || !isOpen) return;

    setSupplierId(po.supplierId);
    setWarehouse(po.warehouse || warehouses[0]);
    setStatus(po.status);
    setPoDateISO(po.poDateISO || new Date().toISOString().split("T")[0]);
    setExpectedDeliveryISO(po.expectedDeliveryISO || new Date().toISOString().split("T")[0]);
    setLines(
      po.lines.map((l) => ({
        productId: l.productId,
        name: l.name,
        code: l.code,
        orderedQty: l.orderedQty,
        alreadyReceivedQty: l.alreadyReceivedQty,
        unitCost: l.unitCost,
        icon: l.icon,
        iconClassName: l.iconClassName,
      })),
    );
    setErrorMessage(null);
  }, [po, isOpen]);

  const matchingProducts = useMemo(() => {
    const q = productQuery.trim().toLowerCase();
    if (!q) return initialProducts.slice(0, 6);
    return initialProducts.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q),
    );
  }, [productQuery]);

  if (!isOpen || !po) return null;

  function handleUpdateQty(productId: string, val: number) {
    const qty = Math.max(1, val);
    setLines((current) =>
      current.map((l) => (l.productId === productId ? { ...l, orderedQty: qty } : l)),
    );
  }

  function handleUpdateCost(productId: string, val: number) {
    const cost = Math.max(0, val);
    setLines((current) =>
      current.map((l) => (l.productId === productId ? { ...l, unitCost: cost } : l)),
    );
  }

  function handleRemoveLine(productId: string) {
    setLines((current) => current.filter((l) => l.productId !== productId));
  }

  function handleAddProduct(prod: Product) {
    setLines((current) => {
      const existing = current.find((l) => l.productId === prod.id);
      if (existing) {
        return current.map((l) =>
          l.productId === prod.id ? { ...l, orderedQty: l.orderedQty + 1 } : l,
        );
      }
      return [
        ...current,
        {
          productId: prod.id,
          name: prod.name,
          code: prod.code,
          orderedQty: 10,
          alreadyReceivedQty: 0,
          unitCost: prod.purchasePrice,
          icon: prod.icon,
          iconClassName: prod.iconClassName,
        },
      ];
    });
    setProductQuery("");
    setIsCatalogOpen(false);
  }

  const totalAmount = lines.reduce((sum, l) => sum + l.orderedQty * l.unitCost, 0);
  const totalQty = lines.reduce((sum, l) => sum + l.orderedQty, 0);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!po) return;

    if (!supplierId) {
      setErrorMessage("Please select a supplier.");
      return;
    }

    if (lines.length === 0) {
      setErrorMessage("Purchase order must have at least one product item.");
      return;
    }

    const supplier = initialSuppliers.find((s) => s.id === supplierId) || initialSuppliers[0];
    const dateObj = new Date(poDateISO);
    const expObj = new Date(expectedDeliveryISO);

    const updatedPo: PurchaseOrderRecord = {
      ...po,
      supplierId: supplier.id,
      supplierName: supplier.name,
      supplierCountryFlag: supplier.country?.flag,
      status: status,
      warehouse: warehouse,
      poDateISO: poDateISO,
      poDate: formatPoDate(isNaN(dateObj.getTime()) ? new Date() : dateObj),
      expectedDeliveryISO: expectedDeliveryISO,
      expectedDelivery: formatPoDate(isNaN(expObj.getTime()) ? new Date() : expObj),
      lines: lines.map((l) => ({
        productId: l.productId,
        name: l.name,
        code: l.code,
        icon: l.icon,
        iconClassName: l.iconClassName,
        orderedQty: l.orderedQty,
        alreadyReceivedQty: l.alreadyReceivedQty,
        unitCost: l.unitCost,
      })),
    };

    onSave(updatedPo);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="flex h-[92vh] w-full max-w-4xl flex-col rounded-2xl border border-slate-100 bg-white shadow-2xl animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600 shadow-inner">
              <Edit3 className="h-6 w-6" strokeWidth={2} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-slate-900">Edit Purchase Order</h3>
                <span className="rounded-md bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-bold text-slate-800">
                  {po.poNo}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Update supplier, destination warehouse, line items, and schedule dates
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" strokeWidth={2} />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            {errorMessage && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* General Info */}
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4">
              <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                1. Order Information
              </h4>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {/* Supplier */}
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Supplier <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={supplierId}
                    onChange={(e) => setSupplierId(e.target.value)}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 cursor-pointer"
                  >
                    {initialSuppliers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.country?.name || "Global"})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Warehouse */}
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Destination Warehouse
                  </label>
                  <select
                    value={warehouse}
                    onChange={(e) => setWarehouse(e.target.value as Warehouse)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 cursor-pointer"
                  >
                    {warehouses.map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Order Status */}
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as PurchaseOrderStatus)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 cursor-pointer"
                  >
                    <option value="Approved">Approved</option>
                    <option value="Pending">Pending</option>
                    <option value="Partially Received">Partially Received</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>

                {/* Order Date */}
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Order Date
                  </label>
                  <input
                    type="date"
                    value={poDateISO}
                    onChange={(e) => setPoDateISO(e.target.value)}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                  />
                </div>

                {/* Expected Delivery */}
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Expected Delivery Date
                  </label>
                  <input
                    type="date"
                    value={expectedDeliveryISO}
                    min={poDateISO}
                    onChange={(e) => setExpectedDeliveryISO(e.target.value)}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                  />
                </div>
              </div>
            </div>

            {/* Line Items */}
            <div className="rounded-xl border border-slate-200/80 bg-white p-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 mb-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  2. Order Line Items ({lines.length} products)
                </h4>

                {/* Search & Add */}
                <div className="relative min-w-[260px]">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={productQuery}
                      onChange={(e) => {
                        setProductQuery(e.target.value);
                        setIsCatalogOpen(true);
                      }}
                      onFocus={() => setIsCatalogOpen(true)}
                      placeholder="+ Search & Add Product..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-3 focus:ring-blue-100 transition"
                    />
                  </div>

                  {isCatalogOpen && (
                    <div className="absolute right-0 z-30 mt-1 max-h-56 w-80 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
                      <div className="px-2 py-1 text-[11px] font-semibold text-slate-400 border-b border-slate-100 flex items-center justify-between">
                        <span>Click product to add</span>
                        <button
                          type="button"
                          onClick={() => setIsCatalogOpen(false)}
                          className="text-slate-400 hover:text-slate-600"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                      {matchingProducts.map((p) => {
                        const Icon = p.icon;
                        const alreadyAdded = lines.some((l) => l.productId === p.id);
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => handleAddProduct(p)}
                            className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition hover:bg-slate-50"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded ${p.iconClassName}`}
                              >
                                <Icon className="h-3.5 w-3.5" />
                              </span>
                              <div className="truncate">
                                <p className="font-semibold text-slate-800 truncate">{p.name}</p>
                                <p className="text-[10px] text-slate-400">{p.code}</p>
                              </div>
                            </div>
                            <span className="shrink-0 font-semibold text-blue-600 text-[11px]">
                              {formatCurrency(p.purchasePrice)}
                              {alreadyAdded && " (+1)"}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Items Table */}
              <div className="overflow-x-auto rounded-xl border border-slate-100">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-100 bg-slate-50 text-[11px] font-semibold text-slate-500">
                    <tr>
                      <th className="py-2.5 pl-3 pr-2">Product</th>
                      <th className="py-2.5 px-2">SKU</th>
                      <th className="py-2.5 px-2 text-center w-28">Order Qty</th>
                      <th className="py-2.5 px-2 text-center w-24">Received</th>
                      <th className="py-2.5 px-2 text-right w-28">Unit Cost (৳)</th>
                      <th className="py-2.5 px-2 text-right w-28">Subtotal</th>
                      <th className="py-2.5 pl-2 pr-3 text-center w-12">Remove</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {lines.map((line) => {
                      const Icon = line.icon || Package;
                      const subtotal = line.orderedQty * line.unitCost;

                      return (
                        <tr key={line.productId} className="hover:bg-slate-50/70 transition">
                          <td className="py-2.5 pl-3 pr-2">
                            <div className="flex items-center gap-2">
                              <span
                                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${line.iconClassName}`}
                              >
                                <Icon className="h-4 w-4" />
                              </span>
                              <div>
                                <p className="font-semibold text-slate-800">{line.name}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-2.5 px-2 font-mono text-[11px] text-slate-600">
                            {line.code}
                          </td>
                          <td className="py-2.5 px-2 text-center">
                            <input
                              type="number"
                              min={1}
                              value={line.orderedQty}
                              onChange={(e) =>
                                handleUpdateQty(line.productId, parseInt(e.target.value) || 1)
                              }
                              className="w-20 rounded-lg border border-slate-200 bg-white px-2 py-1 text-center text-xs font-semibold text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                            />
                          </td>
                          <td className="py-2.5 px-2 text-center font-medium text-slate-500">
                            {line.alreadyReceivedQty}
                          </td>
                          <td className="py-2.5 px-2 text-right">
                            <input
                              type="number"
                              min={0}
                              value={line.unitCost}
                              onChange={(e) =>
                                handleUpdateCost(line.productId, parseFloat(e.target.value) || 0)
                              }
                              className="w-24 rounded-lg border border-slate-200 bg-white px-2 py-1 text-right text-xs font-semibold text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                            />
                          </td>
                          <td className="py-2.5 px-2 text-right font-bold text-slate-800">
                            {formatCurrency(subtotal)}
                          </td>
                          <td className="py-2.5 pl-2 pr-3 text-center">
                            <button
                              type="button"
                              onClick={() => handleRemoveLine(line.productId)}
                              disabled={lines.length <= 1}
                              title={
                                lines.length <= 1
                                  ? "At least one product required"
                                  : "Remove line item"
                              }
                              className="inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30 disabled:cursor-not-allowed"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Totals */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
                <div className="flex items-center gap-4">
                  <span>
                    Items: <strong className="text-slate-800">{lines.length}</strong>
                  </span>
                  <span>
                    Total Qty: <strong className="text-slate-800">{totalQty} units</strong>
                  </span>
                </div>
                <div>
                  <span>Total Order Commitment: </span>
                  <strong className="text-sm font-bold text-blue-700">
                    {formatCurrency(totalAmount)}
                  </strong>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50/50 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700 active:scale-95"
            >
              <Check className="h-4 w-4" strokeWidth={2.5} />
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
