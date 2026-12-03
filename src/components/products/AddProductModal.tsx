"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Box,
  Check,
  ExternalLink,
  Layers,
  Plus,
  RefreshCw,
  Sparkles,
  Tag,
  Warehouse as WarehouseIcon,
  X,
} from "lucide-react";
import Link from "next/link";
import {
  getCategoryIcon,
  productBrands,
  productCategories,
  type Product,
  type ProductBrand,
  type ProductCategory,
  type ProductStatus,
  type ProductType,
  type ProductUnit,
} from "@/data/products";
import { loadStoredBrands, loadStoredCategories } from "@/data/categories";
import { warehouses, type Warehouse } from "@/data/stockMovement";
import { formatCurrency } from "@/lib/currency";
import { generateEAN13Barcode } from "@/lib/barcode";

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveProduct: (product: Product) => void;
  editingProduct?: Product | null;
}

export default function AddProductModal({
  isOpen,
  onClose,
  onSaveProduct,
  editingProduct,
}: AddProductModalProps) {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [barcode, setBarcode] = useState("");
  const [category, setCategory] = useState<ProductCategory>("Bike Parts");
  const [brand, setBrand] = useState<ProductBrand>(productBrands[0]);
  const [unit, setUnit] = useState<ProductUnit>("pcs");
  const [productType, setProductType] = useState<ProductType>("Bike Parts");
  const [purchasePrice, setPurchasePrice] = useState("");
  const [sellingPrice, setSellingPrice] = useState("");
  const [wholesalePrice, setWholesalePrice] = useState("");
  const [dealerPrice, setDealerPrice] = useState("");
  const [minWholesaleQty, setMinWholesaleQty] = useState("10");
  const [stock, setStock] = useState("10");
  const [reorderLevel, setReorderLevel] = useState("5");
  const [warehouse, setWarehouse] = useState<Warehouse>(warehouses[0]);
  const [status, setStatus] = useState<ProductStatus>("Active");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);

  const [availableCategories, setAvailableCategories] = useState<string[]>([...productCategories]);
  const [availableBrands, setAvailableBrands] = useState<string[]>([...productBrands]);

  useEffect(() => {
    if (isOpen) {
      const storedCats = loadStoredCategories();
      if (storedCats && storedCats.length > 0) {
        const merged = Array.from(new Set([...productCategories, ...storedCats.map((c) => c.name)]));
        setAvailableCategories(merged);
      }
      const storedBr = loadStoredBrands();
      if (storedBr && storedBr.length > 0) {
        const merged = Array.from(new Set([...productBrands, ...storedBr.map((b) => b.name)]));
        setAvailableBrands(merged);
      }

      if (editingProduct) {
        setName(editingProduct.name);
        setCode(editingProduct.code);
        setBarcode(editingProduct.barcode || "");
        setCategory(editingProduct.category);
        setBrand(editingProduct.brand);
        setUnit(editingProduct.unit);
        setProductType(editingProduct.productType || "Bike Parts");
        setPurchasePrice(editingProduct.purchasePrice.toString());
        setSellingPrice(editingProduct.sellingPrice.toString());
        setWholesalePrice(editingProduct.wholesalePrice ? editingProduct.wholesalePrice.toString() : "");
        setDealerPrice(editingProduct.dealerPrice ? editingProduct.dealerPrice.toString() : "");
        setMinWholesaleQty((editingProduct.minWholesaleQty || 10).toString());
        setStock(editingProduct.stock.toString());
        setReorderLevel(editingProduct.reorderLevel.toString());
        const matchWh = warehouses.find((w) => w === editingProduct.warehouse) || warehouses[0];
        setWarehouse(matchWh);
        setStatus(editingProduct.status);
        setDescription(editingProduct.description || "");
      } else {
        setName("");
        const rand = Math.floor(100 + Math.random() * 900);
        setCode(`PRD-${rand}`);
        setBarcode(generateEAN13Barcode());
        setCategory("Bike Parts");
        setBrand(productBrands[0]);
        setUnit("pcs");
        setProductType("Bike Parts");
        setPurchasePrice("");
        setSellingPrice("");
        setWholesalePrice("");
        setDealerPrice("");
        setMinWholesaleQty("10");
        setStock("15");
        setReorderLevel("5");
        setWarehouse(warehouses[0]);
        setStatus("Active");
        setDescription("");
      }
      setError(null);
    }
  }, [isOpen, editingProduct]);

  function handleGenerateCode() {
    const prefix = category
      .split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase();
    const rand = Math.floor(100 + Math.random() * 900);
    setCode(`${prefix}-${rand}`);
    setBarcode(generateEAN13Barcode());
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!name.trim()) {
      setError("Product Name is required.");
      return;
    }
    if (!code.trim()) {
      setError("Product SKU / Code is required.");
      return;
    }

    const buyPrice = parseFloat(purchasePrice);
    if (isNaN(buyPrice) || buyPrice <= 0) {
      setError("Please provide a valid Purchase Price.");
      return;
    }

    const sellPrice = parseFloat(sellingPrice);
    if (isNaN(sellPrice) || sellPrice <= 0) {
      setError("Please provide a valid Selling Price.");
      return;
    }

    const stockQty = parseInt(stock, 10);
    if (isNaN(stockQty) || stockQty < 0) {
      setError("Please provide a valid Stock quantity.");
      return;
    }

    const reorder = parseInt(reorderLevel, 10) || 5;
    const parsedWholesale = parseFloat(wholesalePrice);
    const parsedDealer = parseFloat(dealerPrice);
    const parsedMinQty = parseInt(minWholesaleQty, 10);

    const newProduct: Product = {
      id: editingProduct?.id || `prd-${Date.now()}`,
      name: name.trim(),
      code: code.trim(),
      barcode: barcode.trim() || undefined,
      category,
      brand,
      unit,
      productType,
      purchasePrice: buyPrice,
      sellingPrice: sellPrice,
      wholesalePrice: !isNaN(parsedWholesale) && parsedWholesale > 0 ? parsedWholesale : undefined,
      dealerPrice: !isNaN(parsedDealer) && parsedDealer > 0 ? parsedDealer : undefined,
      minWholesaleQty: !isNaN(parsedMinQty) && parsedMinQty > 0 ? parsedMinQty : 10,
      stock: stockQty,
      reorderLevel: reorder,
      warehouse,
      status,
      icon: getCategoryIcon(category),
      iconClassName: editingProduct?.iconClassName || "bg-blue-100 text-blue-700",
      description: description.trim() || undefined,
    };

    onSaveProduct(newProduct);
    onClose();
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <button
        type="button"
        aria-label="Close modal"
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={editingProduct ? "Edit Product" : "Add Product"}
        className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Box className="h-5 w-5" strokeWidth={2} />
            </span>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {editingProduct ? `Edit "${editingProduct.name}"` : "Add New Product"}
              </h2>
              <p className="text-xs text-slate-500">
                Enter product specifications, inventory levels, and pricing details.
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
          <div className="overflow-y-auto p-6 space-y-4 flex-1">
            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
                <span>{error}</span>
              </div>
            )}

            {/* Basic Info */}
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Motul 7100 4T 10W-40 Synthetic Oil (1L)"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-700">
                      SKU / Product Code *
                    </label>
                    <button
                      type="button"
                      onClick={handleGenerateCode}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 hover:text-blue-700"
                    >
                      <RefreshCw className="h-2.5 w-2.5" />
                      Generate
                    </button>
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="e.g. MO-7100"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-700">
                      Barcode (EAN-13)
                    </label>
                    <button
                      type="button"
                      onClick={() => setBarcode(generateEAN13Barcode())}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 hover:text-emerald-700"
                    >
                      <RefreshCw className="h-2.5 w-2.5" />
                      Generate
                    </button>
                  </div>
                  <input
                    type="text"
                    placeholder="e.g. 8901234567895"
                    value={barcode}
                    onChange={(e) => setBarcode(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono text-slate-800 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Categorization */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ProductCategory)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
                >
                  {availableCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Brand *
                </label>
                <select
                  value={brand}
                  onChange={(e) => setBrand(e.target.value as ProductBrand)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
                >
                  {availableBrands.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Unit *
                </label>
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value as ProductUnit)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
                >
                  <option value="pcs">Pieces (pcs)</option>
                  <option value="set">Set</option>
                  <option value="Liter (L)">Liter (L)</option>
                </select>
              </div>
            </div>

            {/* Pricing & Stock Grid */}
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Pricing & Inventory
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Purchase Price (৳) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    required
                    placeholder="e.g. 500"
                    value={purchasePrice}
                    onChange={(e) => setPurchasePrice(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Retail Selling Price (৳) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    required
                    placeholder="e.g. 800"
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-emerald-600 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Wholesale Price (৳)
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    placeholder="e.g. 700"
                    value={wholesalePrice}
                    onChange={(e) => setWholesalePrice(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-blue-600 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Dealer Price (৳)
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    placeholder="e.g. 650"
                    value={dealerPrice}
                    onChange={(e) => setDealerPrice(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-violet-600 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Min Wholesale Qty
                  </label>
                  <input
                    type="number"
                    min="1"
                    placeholder="10"
                    value={minWholesaleQty}
                    onChange={(e) => setMinWholesaleQty(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Stock Quantity *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Reorder Alert Level
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={reorderLevel}
                    onChange={(e) => setReorderLevel(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Warehouse
                  </label>
                  <select
                    value={warehouse}
                    onChange={(e) => setWarehouse(e.target.value as Warehouse)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
                  >
                    {warehouses.map((wh) => (
                      <option key={wh} value={wh}>
                        {wh}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Status & Description */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Product Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ProductStatus)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
                >
                  <option value="Active">Active (Ready for Sales)</option>
                  <option value="Draft">Draft (Not Visible)</option>
                  <option value="Inactive">Inactive (Archived)</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Description / Specification
                </label>
                <input
                  type="text"
                  placeholder="e.g. OEM grade replacement brake pad for Yamaha FZS V2/V3"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-6 py-3.5">
            <Link
              href="/products/add"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700"
            >
              <span>Need full wizard? Open full page</span>
              <ExternalLink className="h-3 w-3" />
            </Link>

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
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 cursor-pointer"
              >
                <Check className="h-4 w-4" />
                {editingProduct ? "Update Product" : "Save Product"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
