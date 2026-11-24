"use client";

import {
  AlertCircle,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  Package,
  Plus,
  RefreshCw,
  Search,
  ShoppingBag,
  Trash2,
  Warehouse as WarehouseIcon,
  X,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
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
import { toDateInputValue } from "@/data/purchase";

interface CreatePurchaseOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateOrder: (order: PurchaseOrderRecord) => void;
}

interface FormLineItem {
  product: Product;
  orderedQty: number;
  unitCost: number;
}

export default function CreatePurchaseOrderModal({
  isOpen,
  onClose,
  onCreateOrder,
}: CreatePurchaseOrderModalProps) {
  const [poNo, setPoNo] = useState(() => `PO-2024-${Math.floor(1000 + Math.random() * 9000)}`);
  const [supplierId, setSupplierId] = useState(() => initialSuppliers[0]?.id || "");
  const [warehouse, setWarehouse] = useState<Warehouse>(warehouses[0]);
  const [status, setStatus] = useState<PurchaseOrderStatus>("Approved");
  const [poDate, setPoDate] = useState(() => toDateInputValue(new Date()));
  const [expectedDelivery, setExpectedDelivery] = useState(() =>
    toDateInputValue(new Date(Date.now() + 7 * 86400000)),
  );
  const [formLines, setFormLines] = useState<FormLineItem[]>(() => [
    { product: initialProducts[0], orderedQty: 25, unitCost: initialProducts[0].purchasePrice },
    { product: initialProducts[1], orderedQty: 15, unitCost: initialProducts[1].purchasePrice },
  ]);

  // Product search state
  const [productQuery, setProductQuery] = useState("");
  const [isCatalogOpen, setIsCatalogOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Filtered catalog products
  const matchingProducts = useMemo(() => {
    const q = productQuery.trim().toLowerCase();
    if (!q) return initialProducts.slice(0, 6);
    return initialProducts.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q),
    );
  }, [productQuery]);

  if (!isOpen) return null;

  function handleAutoGeneratePo() {
    setPoNo(`PO-2024-${Math.floor(1000 + Math.random() * 9000)}`);
  }

  function handleAddProduct(product: Product) {
    setErrorMessage(null);
    setFormLines((current) => {
      const existing = current.find((item) => item.product.id === product.id);
      if (existing) {
        return current.map((item) =>
          item.product.id === product.id
            ? { ...item, orderedQty: item.orderedQty + 1 }
            : item,
        );
      }
      return [...current, { product, orderedQty: 10, unitCost: product.purchasePrice }];
    });
    setProductQuery("");
    setIsCatalogOpen(false);
  }

  function handleUpdateQty(productId: string, qty: number) {
    const validQty = Math.max(1, qty);
    setFormLines((current) =>
      current.map((item) =>
        item.product.id === productId ? { ...item, orderedQty: validQty } : item,
      ),
    );
  }

  function handleUpdateCost(productId: string, cost: number) {
    const validCost = Math.max(0, cost);
    setFormLines((current) =>
      current.map((item) =>
        item.product.id === productId ? { ...item, unitCost: validCost } : item,
      ),
    );
  }

  function handleRemoveLine(productId: string) {
    setFormLines((current) => current.filter((item) => item.product.id !== productId));
  }

  // Totals
  const totalAmount = formLines.reduce(
    (sum, item) => sum + item.orderedQty * item.unitCost,
    0,
  );
  const totalQty = formLines.reduce((sum, item) => sum + item.orderedQty, 0);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!supplierId) {
      setErrorMessage("Please select a supplier for this order.");
      return;
    }

    if (formLines.length === 0) {
      setErrorMessage("Please add at least one product line item.");
      return;
    }

    const supplier = initialSuppliers.find((s) => s.id === supplierId) || initialSuppliers[0];

    const lines: PurchaseOrderLine[] = formLines.map((item) => ({
      productId: item.product.id,
      name: item.product.name,
      code: item.product.code,
      icon: item.product.icon,
      iconClassName: item.product.iconClassName,
      orderedQty: item.orderedQty,
      alreadyReceivedQty: 0,
      unitCost: item.unitCost,
    }));

    const dateObj = new Date(poDate);
    const expDateObj = new Date(expectedDelivery);

    const newRecord: PurchaseOrderRecord = {
      id: `po-${Date.now()}`,
      poNo: poNo.trim() || `PO-2024-${Math.floor(1000 + Math.random() * 9000)}`,
      supplierId: supplier.id,
      supplierName: supplier.name,
      supplierCountryFlag: supplier.country?.flag,
      status: status,
      poDateISO: poDate,
      poDate: formatPoDate(isNaN(dateObj.getTime()) ? new Date() : dateObj),
      expectedDeliveryISO: expectedDelivery,
      expectedDelivery: formatPoDate(isNaN(expDateObj.getTime()) ? new Date() : expDateObj),
      warehouse: warehouse,
      lines: lines,
    };

    onCreateOrder(newRecord);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="flex h-[92vh] w-full max-w-4xl flex-col rounded-2xl border border-slate-100 bg-white shadow-2xl animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 shadow-inner">
              <ShoppingBag className="h-6 w-6" strokeWidth={2} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-slate-900">Create Purchase Order</h3>
                <span className="rounded-md bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-700">
                  New Order
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Replenish inventory stock and assign expected delivery schedules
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            {errorMessage && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Basic Information Grid */}
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4">
              <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                1. Order Information
              </h4>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {/* PO Number */}
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    PO Number <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={poNo}
                      onChange={(e) => setPoNo(e.target.value)}
                      required
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800 pr-9 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                    />
                    <button
                      type="button"
                      onClick={handleAutoGeneratePo}
                      title="Generate new PO number"
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-blue-600"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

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

                {/* Status */}
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Order Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as PurchaseOrderStatus)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 cursor-pointer"
                  >
                    <option value="Approved">Approved (Ready to receive)</option>
                    <option value="Pending">Pending (Needs approval)</option>
                    <option value="Partially Received">Partially Received</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

                {/* PO Date */}
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Order Date
                  </label>
                  <input
                    type="date"
                    value={poDate}
                    onChange={(e) => setPoDate(e.target.value)}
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
                    value={expectedDelivery}
                    min={poDate}
                    onChange={(e) => setExpectedDelivery(e.target.value)}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                  />
                </div>
              </div>
            </div>

            {/* Products Section */}
            <div className="rounded-xl border border-slate-200/80 bg-white p-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 mb-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  2. Order Line Items ({formLines.length} products added)
                </h4>

                {/* Quick Search & Add Dropdown */}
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
                        const alreadyAdded = formLines.some((l) => l.product.id === p.id);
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
                                <p className="text-[10px] text-slate-400">
                                  {p.code} · Stock: {p.stock}
                                </p>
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
              {formLines.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center">
                  <Package className="mx-auto h-7 w-7 text-slate-300" />
                  <p className="mt-2 text-xs font-semibold text-slate-600">No products added yet</p>
                  <p className="text-[11px] text-slate-400">
                    Use the search bar above to select products to purchase.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-100">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-100 bg-slate-50 text-[11px] font-semibold text-slate-500">
                      <tr>
                        <th className="py-2.5 pl-3 pr-2">Product</th>
                        <th className="py-2.5 px-2">SKU</th>
                        <th className="py-2.5 px-2 text-center w-28">Order Qty</th>
                        <th className="py-2.5 px-2 text-right w-28">Unit Cost (৳)</th>
                        <th className="py-2.5 px-2 text-right w-28">Subtotal</th>
                        <th className="py-2.5 pl-2 pr-3 text-center w-12">Remove</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {formLines.map(({ product, orderedQty, unitCost }) => {
                        const Icon = product.icon;
                        const lineSubtotal = orderedQty * unitCost;

                        return (
                          <tr key={product.id} className="hover:bg-slate-50/70 transition">
                            <td className="py-2.5 pl-3 pr-2">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${product.iconClassName}`}
                                >
                                  <Icon className="h-4 w-4" />
                                </span>
                                <div>
                                  <p className="font-semibold text-slate-800">{product.name}</p>
                                  <p className="text-[10px] text-slate-400">{product.category}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-2.5 px-2 font-mono text-[11px] text-slate-600">
                              {product.code}
                            </td>
                            <td className="py-2.5 px-2 text-center">
                              <input
                                type="number"
                                min={1}
                                value={orderedQty}
                                onChange={(e) =>
                                  handleUpdateQty(product.id, parseInt(e.target.value) || 1)
                                }
                                className="w-20 rounded-lg border border-slate-200 bg-white px-2 py-1 text-center text-xs font-semibold text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                              />
                            </td>
                            <td className="py-2.5 px-2 text-right">
                              <input
                                type="number"
                                min={0}
                                value={unitCost}
                                onChange={(e) =>
                                  handleUpdateCost(product.id, parseFloat(e.target.value) || 0)
                                }
                                className="w-24 rounded-lg border border-slate-200 bg-white px-2 py-1 text-right text-xs font-semibold text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                              />
                            </td>
                            <td className="py-2.5 px-2 text-right font-bold text-slate-800">
                              {formatCurrency(lineSubtotal)}
                            </td>
                            <td className="py-2.5 pl-2 pr-3 text-center">
                              <button
                                type="button"
                                onClick={() => handleRemoveLine(product.id)}
                                title="Remove line item"
                                className="inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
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
              )}

              {/* Quick Order Totals Ribbon */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
                <div className="flex items-center gap-4">
                  <span>
                    Items: <strong className="text-slate-800">{formLines.length}</strong>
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

          {/* Modal Footer */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/50 px-6 py-4">
            <Link
              href="/purchase"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 transition hover:text-blue-800 hover:underline"
            >
              <span>Open advanced full-page creator with barcode scanning</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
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
                <Plus className="h-4 w-4" strokeWidth={2.5} />
                <span>Create Purchase Order</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
