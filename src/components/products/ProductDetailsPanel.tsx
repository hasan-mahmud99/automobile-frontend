"use client";

import {
  Barcode,
  Boxes,
  DollarSign,
  FileText,
  Image as ImageIcon,
  Layers,
  MapPin,
  Package,
  Pencil,
  Percent,
  Tag,
  TrendingUp,
  Truck,
  X,
} from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import InventoryStatusBadge from "@/components/inventory/InventoryStatusBadge";
import CategoryBadge from "@/components/products/CategoryBadge";
import { getInventoryStatus } from "@/data/inventory";
import { getProductDetail } from "@/data/productDetails";
import {
  getEffectiveDealerPrice,
  getEffectiveMinWholesaleQty,
  getEffectiveWholesalePrice,
  type Product,
} from "@/data/products";
import { formatCurrency } from "@/lib/currency";
import { getProductBarcode } from "@/lib/barcode";

type DetailTab = "details" | "stock" | "pricing" | "images";

const tabs: { id: DetailTab; label: string }[] = [
  { id: "details", label: "Details" },
  { id: "stock", label: "Stock" },
  { id: "pricing", label: "Pricing" },
  { id: "images", label: "Images" },
];

interface ProductDetailsPanelProps {
  product: Product | null;
  onEditClick: () => void;
  onClose?: () => void;
  onViewBarcode?: (product: Product) => void;
}

export default function ProductDetailsPanel({
  product,
  onEditClick,
  onClose,
  onViewBarcode,
}: ProductDetailsPanelProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>("details");

  if (!product) {
    return (
      <div className="flex h-full min-h-[300px] flex-col items-center justify-center gap-2 rounded-2xl border border-slate-100 bg-white p-6 text-center shadow-sm">
        <Package className="h-8 w-8 text-slate-300" strokeWidth={1.5} />
        <p className="text-sm font-semibold text-slate-700">No product selected</p>
        <p className="max-w-xs text-sm text-slate-400">
          Click any product in the table to inspect details, inventory, and pricing.
        </p>
      </div>
    );
  }

  const detail = getProductDetail(product.code);
  const Icon = product.icon;
  const stockStatus = getInventoryStatus(product.stock, product.reorderLevel);

  // Compute pricing metrics if detail not in static seed
  const profitPerUnit = detail?.profitPerUnit ?? (product.sellingPrice - product.purchasePrice);
  const profitMargin =
    detail?.profitMargin ??
    (product.purchasePrice > 0
      ? ((product.sellingPrice - product.purchasePrice) / product.purchasePrice) * 100
      : 0);

  const displayBarcode = product.barcode || detail?.barcode || getProductBarcode(product);

  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6 animate-in fade-in duration-200">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Package className="h-5 w-5 text-slate-700" strokeWidth={2} />
          <h2 className="text-base font-bold text-slate-900">Product Details</h2>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onEditClick}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 cursor-pointer"
          >
            <Pencil className="h-3.5 w-3.5 text-slate-500" />
            Edit
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              title="Close panel"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl ${product.iconClassName}`}
        >
          <Icon className="h-7 w-7" strokeWidth={1.5} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-bold text-slate-900 leading-snug">{product.name}</p>
            <InventoryStatusBadge status={stockStatus} />
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            SKU: <span className="font-mono font-medium text-slate-700">{product.code}</span>
          </p>
          <div className="mt-1 flex items-center justify-between gap-2">
            <p className="text-xs text-slate-400 font-mono truncate">
              Barcode: <span className="text-slate-800 font-semibold">{displayBarcode}</span>
            </p>
            {onViewBarcode && (
              <button
                type="button"
                onClick={() => onViewBarcode(product)}
                className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 hover:bg-blue-100 transition cursor-pointer shrink-0"
              >
                <Barcode className="h-3 w-3" />
                <span>Print Label</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex rounded-xl bg-slate-100 p-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition ${
              activeTab === tab.id
                ? "bg-white text-blue-600 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab: Details */}
      {activeTab === "details" && (
        <div className="divide-y divide-slate-50 text-sm">
          <DetailRow icon={Tag} label="Category" value={<CategoryBadge category={product.category} />} />
          <DetailRow icon={Truck} label="Brand" value={product.brand} />
          <DetailRow icon={Boxes} label="Unit" value={product.unit} />
          <DetailRow icon={DollarSign} label="Purchase Price" value={formatCurrency(product.purchasePrice)} />
          <DetailRow icon={DollarSign} label="Selling Price" value={formatCurrency(product.sellingPrice)} />
          <DetailRow icon={Layers} label="Current Stock" value={`${product.stock} ${product.unit || "pcs"}`} />
          <DetailRow icon={Layers} label="Reorder Level" value={`${product.reorderLevel} ${product.unit || "pcs"}`} />
          <DetailRow
            icon={MapPin}
            label="Location"
            value={product.warehouse || detail?.location || "Main Warehouse"}
          />
          <DetailRow
            icon={Truck}
            label="Supplier"
            value={
              <Link href="/suppliers" className="text-blue-600 hover:text-blue-700">
                {detail?.supplier ?? "General Suppliers"}
              </Link>
            }
          />
          <div className="py-2.5">
            <span className="flex items-center gap-2 text-slate-500 text-xs">
              <FileText className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              Description / Notes
            </span>
            <p className="mt-1 text-xs text-slate-700">
              {product.description || detail?.description || "No description available."}
            </p>
          </div>
        </div>
      )}

      {/* Tab: Stock */}
      {activeTab === "stock" && (
        <div className="divide-y divide-slate-50 text-sm">
          <DetailRow
            icon={Layers}
            label="Current Stock"
            value={<span className="font-bold text-slate-900">{product.stock} {product.unit || "pcs"}</span>}
          />
          <DetailRow
            icon={Boxes}
            label="Reserved Stock"
            value={`${detail?.reservedStock ?? 0} ${product.unit || "pcs"}`}
          />
          <DetailRow
            icon={Boxes}
            label="Available Stock"
            value={<span className="text-emerald-600 font-semibold">{detail?.availableStock ?? product.stock} {product.unit || "pcs"}</span>}
          />
          <DetailRow
            icon={Boxes}
            label="Maximum Stock"
            value={`${detail?.maximumStock ?? (product.reorderLevel * 5)} ${product.unit || "pcs"}`}
          />
          <DetailRow
            icon={Layers}
            label="Reorder Alert"
            value={`${product.reorderLevel} ${product.unit || "pcs"}`}
          />
          <DetailRow
            icon={MapPin}
            label="Assigned Warehouse"
            value={product.warehouse || detail?.location || "Main Warehouse"}
          />
        </div>
      )}

      {/* Tab: Pricing */}
      {activeTab === "pricing" && (
        <div className="divide-y divide-slate-50 text-sm">
          <DetailRow
            icon={DollarSign}
            label="Purchase Cost (Buy)"
            value={formatCurrency(product.purchasePrice)}
          />
          <DetailRow
            icon={DollarSign}
            label="Retail Selling Price"
            value={<span className="font-bold text-emerald-600">{formatCurrency(product.sellingPrice)}</span>}
          />
          <DetailRow
            icon={DollarSign}
            label="Wholesale Price"
            value={
              <span className="font-bold text-blue-600">
                {formatCurrency(getEffectiveWholesalePrice(product))}
              </span>
            }
          />
          <DetailRow
            icon={DollarSign}
            label="Dealer Price"
            value={
              <span className="font-bold text-violet-600">
                {formatCurrency(getEffectiveDealerPrice(product))}
              </span>
            }
          />
          <DetailRow
            icon={Package}
            label="Min Wholesale Qty"
            value={`${getEffectiveMinWholesaleQty(product)} ${product.unit}`}
          />
          <DetailRow
            icon={TrendingUp}
            label="Gross Profit per Unit"
            value={
              <span className={profitPerUnit >= 0 ? "text-emerald-600 font-bold" : "text-rose-600 font-bold"}>
                {formatCurrency(profitPerUnit)}
              </span>
            }
          />
          <DetailRow
            icon={Percent}
            label="Profit Margin"
            value={
              <span className={profitMargin >= 0 ? "text-emerald-600 font-bold" : "text-rose-600 font-bold"}>
                {profitMargin.toFixed(1)}%
              </span>
            }
          />
        </div>
      )}

      {/* Tab: Images */}
      {activeTab === "images" && (
        <div className="flex flex-col items-center gap-3 py-6 text-center">
          <span
            className={`flex h-24 w-24 shrink-0 items-center justify-center rounded-xl ${product.iconClassName}`}
          >
            <Icon className="h-12 w-12" strokeWidth={1.5} />
          </span>
          <p className="flex items-center gap-1.5 text-xs text-slate-400">
            <ImageIcon className="h-4 w-4" />
            Standard product catalog placeholder icon.
          </p>
        </div>
      )}
    </div>
  );
}

function DetailRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Tag;
  label: string;
  value: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5 text-xs">
      <span className="flex items-center gap-1.5 text-slate-500">
        <Icon className="h-3.5 w-3.5 shrink-0 text-slate-400" />
        {label}
      </span>
      <div className="text-right font-semibold text-slate-900">{value}</div>
    </div>
  );
}
