"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Box,
  Boxes,
  Check,
  CheckCircle2,
  Package,
  Plus,
  Scale,
  Search,
  Sparkles,
  Tag,
  Warehouse as WarehouseIcon,
  X,
} from "lucide-react";
import {
  getCategoryIcon,
  initialProducts,
  loadStoredProducts,
  saveStoredProducts,
  type Product,
} from "@/data/products";
import { warehouses, type Warehouse } from "@/data/stockMovement";
import {
  formatMovementDate,
  type InventoryMovementRecord,
  type MovementType,
} from "@/data/inventoryReports";
import { formatCurrency, formatNumber } from "@/lib/currency";

interface AddStockMovementModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newRecord: InventoryMovementRecord, updatedProduct: Product) => void;
  preSelectedProduct?: Product | null;
  preSelectedType?: MovementType;
}

const typeConfig: Record<
  MovementType,
  {
    label: string;
    prefix: string;
    icon: typeof ArrowDownLeft;
    color: string;
    activeBg: string;
    activeBorder: string;
    activeText: string;
    description: string;
  }
> = {
  "Stock In": {
    label: "Stock In (+)",
    prefix: "SI",
    icon: ArrowDownLeft,
    color: "emerald",
    activeBg: "bg-emerald-50",
    activeBorder: "border-emerald-500",
    activeText: "text-emerald-700",
    description: "Receive new inventory from supplier or purchase return",
  },
  "Stock Out": {
    label: "Stock Out (-)",
    prefix: "SO",
    icon: ArrowUpRight,
    color: "rose",
    activeBg: "bg-rose-50",
    activeBorder: "border-rose-500",
    activeText: "text-rose-700",
    description: "Issue parts to customer, workshop order, or invoice sale",
  },
  Transfer: {
    label: "Transfer (⇄)",
    prefix: "TRF",
    icon: ArrowLeftRight,
    color: "blue",
    activeBg: "bg-blue-50",
    activeBorder: "border-blue-500",
    activeText: "text-blue-700",
    description: "Relocate stock between warehouses or showrooms",
  },
  Adjustment: {
    label: "Adjustment (±)",
    prefix: "ADJ",
    icon: Scale,
    color: "purple",
    activeBg: "bg-purple-50",
    activeBorder: "border-purple-500",
    activeText: "text-purple-700",
    description: "Reconcile count discrepancies, damages, or stock audit",
  },
};

const quickRemarks: Record<MovementType, string[]> = {
  "Stock In": ["Received from supplier", "Batch purchase restock", "Purchase return received", "Initial stock count"],
  "Stock Out": ["Sold to retail customer", "Workshop service order", "Wholesale order fulfillment", "Scrapped / Damaged"],
  Transfer: ["Transfer to outlet warehouse", "Showroom replenishment", "Service center allocation", "Inter-branch balance"],
  Adjustment: ["Physical count discrepancy", "Audit recount correction", "Damaged goods write-off", "Found during audit"],
};

export default function AddStockMovementModal({
  isOpen,
  onClose,
  onSuccess,
  preSelectedProduct,
  preSelectedType,
}: AddStockMovementModalProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [selectedProductId, setSelectedProductId] = useState<string>(initialProducts[0]?.id || "bp-001");
  const [productSearch, setProductSearch] = useState("");
  const [movementType, setMovementType] = useState<MovementType>("Stock In");
  const [quantity, setQuantity] = useState("10");
  const [adjustmentSign, setAdjustmentSign] = useState<"positive" | "negative">("positive");
  const [warehouse, setWarehouse] = useState<Warehouse>(warehouses[0]);
  const [sourceWarehouse, setSourceWarehouse] = useState<Warehouse>(warehouses[0]);
  const [destWarehouse, setDestWarehouse] = useState<Warehouse>(warehouses[1] || warehouses[0]);
  const [referenceNo, setReferenceNo] = useState("");
  const [dateStr, setDateStr] = useState("2024-11-24");
  const [remarks, setRemarks] = useState("");
  const [performedBy, setPerformedBy] = useState("Admin");
  const [error, setError] = useState<string | null>(null);

  // Initialize products and defaults
  useEffect(() => {
    if (isOpen) {
      const prods = loadStoredProducts();
      if (prods && prods.length > 0) {
        setProducts(prods);
      } else {
        setProducts(initialProducts);
      }

      const targetType = preSelectedType || "Stock In";
      setMovementType(targetType);

      if (preSelectedProduct) {
        setSelectedProductId(preSelectedProduct.id);
      } else if (prods && prods.length > 0) {
        setSelectedProductId(prods[0].id);
      } else if (initialProducts.length > 0) {
        setSelectedProductId(initialProducts[0].id);
      }

      // Generate clean random reference
      const randomNum = Math.floor(1000 + Math.random() * 9000);
      const year = new Date().getFullYear();
      setReferenceNo(`${typeConfig[targetType].prefix}-${year}-${randomNum}`);
      setRemarks(quickRemarks[targetType][0]);

      // Today's ISO date string
      const todayISO = new Date().toISOString().split("T")[0] || "2024-11-24";
      setDateStr(todayISO);

      setQuantity("10");
      setAdjustmentSign("positive");
      setWarehouse(warehouses[0]);
      setSourceWarehouse(warehouses[0]);
      setDestWarehouse(warehouses[1] || warehouses[0]);
      setPerformedBy("Admin");
      setProductSearch("");
      setError(null);
    }
  }, [isOpen, preSelectedProduct, preSelectedType]);

  // Filter products by search
  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q)
    );
  }, [products, productSearch]);

  const selectedProduct =
    products.find((p) => p.id === selectedProductId) ||
    filteredProducts[0] ||
    products[0];

  if (!isOpen) return null;

  const parsedQty = parseInt(quantity, 10) || 0;

  // Calculate projected new stock
  let stockDelta = 0;
  if (movementType === "Stock In") {
    stockDelta = parsedQty;
  } else if (movementType === "Stock Out") {
    stockDelta = -parsedQty;
  } else if (movementType === "Transfer") {
    stockDelta = -parsedQty; // deducted from source
  } else if (movementType === "Adjustment") {
    stockDelta = adjustmentSign === "positive" ? parsedQty : -parsedQty;
  }

  const currentStock = selectedProduct ? selectedProduct.stock : 0;
  const projectedStock = Math.max(0, currentStock + stockDelta);
  const isOutOfStock =
    (movementType === "Stock Out" || movementType === "Transfer" || (movementType === "Adjustment" && adjustmentSign === "negative")) &&
    parsedQty > currentStock;

  function handleTypeChange(newType: MovementType) {
    setMovementType(newType);
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const year = new Date().getFullYear();
    setReferenceNo(`${typeConfig[newType].prefix}-${year}-${randomNum}`);
    setRemarks(quickRemarks[newType][0]);
    setError(null);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!selectedProduct) {
      setError("Please select a valid product.");
      return;
    }

    if (parsedQty <= 0) {
      setError("Please enter a valid quantity greater than 0.");
      return;
    }

    if (
      (movementType === "Stock Out" || movementType === "Transfer") &&
      parsedQty > currentStock
    ) {
      setError(
        `Insufficient stock! Only ${currentStock} ${selectedProduct.unit || "pcs"} available.`
      );
      return;
    }

    if (movementType === "Transfer" && sourceWarehouse === destWarehouse) {
      setError("Source and destination warehouses must be different for a transfer.");
      return;
    }

    const year = new Date().getFullYear();
    const ref = referenceNo.trim() || `${typeConfig[movementType].prefix}-${year}-${Date.now().toString().slice(-4)}`;

    // Update Product Stock in localStorage
    const allProds = loadStoredProducts();
    const currentProd = allProds.find((p) => p.id === selectedProduct.id) || selectedProduct;

    const updatedProduct: Product = {
      ...currentProd,
      stock: projectedStock,
      status: currentProd.status || "Active",
    };

    const nextProducts = allProds.map((p) =>
      p.id === currentProd.id || p.code.toLowerCase() === currentProd.code.toLowerCase()
        ? updatedProduct
        : p
    );
    saveStoredProducts(nextProducts);

    // Build the warehouse location string
    const warehouseLocation =
      movementType === "Transfer"
        ? `${sourceWarehouse} → ${destWarehouse}`
        : warehouse;

    // Date object
    const [y, m, d] = (dateStr || new Date().toISOString().split("T")[0]).split("-").map(Number);
    const dateObj = new Date(y || 2024, (m || 11) - 1, d || 24);

    const newRecord: InventoryMovementRecord = {
      id: `mov-${Date.now()}`,
      dateISO: dateStr || new Date().toISOString().split("T")[0],
      date: formatMovementDate(dateObj),
      referenceNo: ref,
      type: movementType,
      product: updatedProduct,
      warehouse: warehouseLocation,
      quantity: stockDelta,
      remarks: `${remarks.trim()} — ${performedBy}`,
      unitPrice: selectedProduct.purchasePrice || 450,
      totalValue: Math.abs(stockDelta) * (selectedProduct.purchasePrice || 450),
      performedBy,
      sourceWarehouse: movementType === "Transfer" ? sourceWarehouse : undefined,
      destinationWarehouse: movementType === "Transfer" ? destWarehouse : undefined,
    };

    onSuccess(newRecord, updatedProduct);
    onClose();
  }

  const ProductIcon =
    selectedProduct && (typeof selectedProduct.icon === "function" || typeof selectedProduct.icon === "object")
      ? selectedProduct.icon
      : Box;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs cursor-pointer"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Record Stock Movement"
        className="relative flex max-h-[94vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl animate-in fade-in"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Boxes className="h-5 w-5" strokeWidth={2.25} />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Record Stock Movement
              </h2>
              <p className="text-xs text-slate-500">
                Add a new stock in, stock out, transfer, or adjustment record
              </p>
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
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-y-auto p-6 space-y-4">
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
              <span>{error}</span>
            </div>
          )}

          {/* Movement Type Tabs */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
              Select Movement Type *
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(Object.keys(typeConfig) as MovementType[]).map((type) => {
                const conf = typeConfig[type];
                const IconComponent = conf.icon;
                const isSelected = movementType === type;

                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => handleTypeChange(type)}
                    className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border p-2.5 text-center transition cursor-pointer ${
                      isSelected
                        ? `${conf.activeBg} ${conf.activeBorder} ${conf.activeText} ring-2 ring-blue-500/20 shadow-xs font-bold`
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <IconComponent className="h-4 w-4" strokeWidth={2.25} />
                    <span className="text-xs font-semibold">{conf.label}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-1.5 text-[11px] text-slate-500">
              {typeConfig[movementType].description}
            </p>
          </div>

          {/* Searchable Product Picker */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Select Product *
              </label>
              {selectedProduct && (
                <span className="text-[11px] font-medium text-blue-600">
                  Selected: <strong>{selectedProduct.name}</strong> ({selectedProduct.stock} {selectedProduct.unit || "pcs"})
                </span>
              )}
            </div>

            {/* Product Search Input */}
            <div className="relative mb-2">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Search part by name, SKU, or category..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2 pl-9 pr-8 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-100"
              />
              {productSearch && (
                <button
                  type="button"
                  onClick={() => setProductSearch("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            {/* Scrollable Product Card List */}
            <div className="max-h-40 overflow-y-auto space-y-1.5 rounded-xl border border-slate-200 bg-white p-2">
              {filteredProducts.length === 0 ? (
                <p className="py-4 text-center text-xs text-slate-400">No matching parts found</p>
              ) : (
                filteredProducts.map((p) => {
                  const isSelected = selectedProduct?.id === p.id;
                  const Icon =
                    typeof p.icon === "function" || typeof p.icon === "object"
                      ? p.icon
                      : Box;

                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setSelectedProductId(p.id);
                        setError(null);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg p-2 text-left transition cursor-pointer ${
                        isSelected
                          ? "bg-blue-50/80 border border-blue-300 ring-1 ring-blue-400/30"
                          : "hover:bg-slate-50 border border-transparent"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${
                            p.iconClassName || "bg-slate-100 text-slate-600"
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-slate-900">{p.name}</p>
                          <p className="text-[10px] text-slate-400">
                            {p.code} • {p.brand} • {p.category}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-right">
                          <span className="block text-[11px] font-bold text-slate-800">
                            {p.stock} {p.unit || "pcs"}
                          </span>
                          <span className="block text-[10px] text-slate-400">
                            {formatCurrency(p.purchasePrice)}
                          </span>
                        </span>
                        {isSelected && (
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-white">
                            <Check className="h-3 w-3" strokeWidth={3} />
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Product Identity Snippet */}
          {selectedProduct && (
            <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs">
              <div className="flex items-center gap-2.5">
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-lg ${selectedProduct.iconClassName || "bg-blue-50 text-blue-600"}`}
                >
                  <ProductIcon className="h-4 w-4" />
                </span>
                <div>
                  <span className="font-bold text-slate-900 block">{selectedProduct.name}</span>
                  <span className="text-slate-500 font-mono text-[11px]">
                    {selectedProduct.brand} • {selectedProduct.category}
                  </span>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Available Stock</span>
                <span className="font-extrabold text-slate-900 text-sm">
                  {formatNumber(selectedProduct.stock)} {selectedProduct.unit || "pcs"}
                </span>
              </div>
            </div>
          )}

          {/* Quantity & Adjustment Direction */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-700">
                  Quantity *
                </label>
                <div className="flex items-center gap-1">
                  {[5, 10, 25, 50].map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setQuantity(chip.toString())}
                      className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 hover:bg-blue-100 hover:text-blue-700 cursor-pointer"
                    >
                      +{chip}
                    </button>
                  ))}
                </div>
              </div>
              <div className="relative">
                <input
                  type="number"
                  min="1"
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className={`w-full rounded-xl border bg-white px-3.5 py-2 text-sm font-bold text-slate-900 focus:outline-none focus:ring-4 ${
                    isOutOfStock
                      ? "border-rose-300 focus:border-rose-500 focus:ring-rose-100"
                      : "border-slate-200 focus:border-blue-500 focus:ring-blue-100"
                  }`}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">
                  {selectedProduct?.unit || "units"}
                </span>
              </div>
              {isOutOfStock && (
                <p className="mt-1 text-[11px] font-semibold text-rose-600">
                  Warning: exceeds available stock ({currentStock})!
                </p>
              )}
            </div>

            {movementType === "Adjustment" ? (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Adjustment Direction *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAdjustmentSign("positive")}
                    className={`rounded-xl border py-2 text-xs font-bold cursor-pointer transition ${
                      adjustmentSign === "positive"
                        ? "border-emerald-500 bg-emerald-50 text-emerald-700 shadow-2xs"
                        : "border-slate-200 bg-white text-slate-600"
                    }`}
                  >
                    + Increase
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdjustmentSign("negative")}
                    className={`rounded-xl border py-2 text-xs font-bold cursor-pointer transition ${
                      adjustmentSign === "negative"
                        ? "border-rose-500 bg-rose-50 text-rose-700 shadow-2xs"
                        : "border-slate-200 bg-white text-slate-600"
                    }`}
                  >
                    - Deduct
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Estimated Unit Value
                </label>
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-semibold text-slate-700">
                  {formatCurrency(selectedProduct?.purchasePrice || 450)}
                </div>
              </div>
            )}
          </div>

          {/* Warehouse Fields */}
          {movementType === "Transfer" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Source Warehouse *
                </label>
                <select
                  value={sourceWarehouse}
                  onChange={(e) => setSourceWarehouse(e.target.value as Warehouse)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none"
                >
                  {warehouses.map((w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Destination Warehouse *
                </label>
                <select
                  value={destWarehouse}
                  onChange={(e) => setDestWarehouse(e.target.value as Warehouse)}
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
          ) : (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Warehouse Location *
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
          )}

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
                placeholder="e.g. SI-2024-0099"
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
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
              />
            </div>
          </div>

          {/* Remarks & Quick Presets */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Remarks / Reason *
            </label>
            <input
              type="text"
              required
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="e.g. Batch received from manufacturer"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
            />
            {/* Quick Presets */}
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {quickRemarks[movementType].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setRemarks(preset)}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Performed By */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Authorized / Recorded By
            </label>
            <input
              type="text"
              value={performedBy}
              onChange={(e) => setPerformedBy(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 focus:outline-none"
            />
          </div>

          {/* Projected Stock Preview */}
          <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-600">Stock Impact Preview:</span>
              <span className="font-bold text-slate-900">
                {currentStock} {stockDelta >= 0 ? `+ ${stockDelta}` : `- ${Math.abs(stockDelta)}`} ={" "}
                <strong className={`font-extrabold text-sm ${stockDelta >= 0 ? "text-emerald-700" : "text-blue-700"}`}>
                  {projectedStock} {selectedProduct?.unit || "pcs"}
                </strong>
              </span>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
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
              <span>Save & Record Movement</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
