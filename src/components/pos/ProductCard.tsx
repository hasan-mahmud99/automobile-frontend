"use client";

import { Check, Minus, Plus } from "lucide-react";
import { useState } from "react";
import { getStockTone, type Product } from "@/data/products";
import { formatCurrency } from "@/lib/currency";

interface ProductCardProps {
  product: Product;
  displayPrice?: number;
  priceBadge?: string;
  quantityInCart?: number;
  onAdd: (productId: string) => void;
  onIncrease?: (productId: string) => void;
  onDecrease?: (productId: string) => void;
}

const stockToneClassName = {
  healthy: "bg-emerald-100 text-emerald-700",
  low: "bg-amber-100 text-amber-700",
  critical: "bg-rose-100 text-rose-600",
} as const;

export default function ProductCard({
  product,
  displayPrice,
  priceBadge,
  quantityInCart = 0,
  onAdd,
  onIncrease,
  onDecrease,
}: ProductCardProps) {
  const [justAdded, setJustAdded] = useState(false);
  const Icon = product.icon;
  const stockTone = getStockTone(product.stock);
  const isOutOfStock = product.stock <= 0;
  const isMaxStockReached = quantityInCart >= product.stock;
  const isInCart = quantityInCart > 0;

  function handleTriggerAdd(event?: React.MouseEvent) {
    if (event) event.stopPropagation();
    if (isOutOfStock || isMaxStockReached) return;

    if (onIncrease && isInCart) {
      onIncrease(product.id);
    } else {
      onAdd(product.id);
    }

    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 700);
  }

  function handleTriggerDecrease(event: React.MouseEvent) {
    event.stopPropagation();
    if (onDecrease && isInCart) {
      onDecrease(product.id);
    }
  }

  return (
    <div
      onClick={handleTriggerAdd}
      className={`group relative flex cursor-pointer flex-col rounded-2xl border p-3 transition-all duration-200 select-none ${
        isInCart
          ? "border-blue-300 bg-blue-50/20 shadow-sm ring-2 ring-blue-500/20"
          : "border-slate-100 bg-white hover:-translate-y-0.5 hover:border-slate-200 hover:shadow-md"
      } ${isOutOfStock ? "opacity-60 cursor-not-allowed" : ""}`}
    >
      {/* Thumbnail with Cart Badge */}
      <div className="relative">
        <div
          className={`flex h-24 items-center justify-center rounded-xl transition group-hover:scale-[1.02] ${product.iconClassName}`}
        >
          <Icon className="h-10 w-10" strokeWidth={1.5} />
        </div>

        {isInCart && (
          <span className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-blue-600 px-2 py-0.5 text-[11px] font-bold text-white shadow-sm">
            <Check className="h-3 w-3" strokeWidth={3} />
            {quantityInCart} in cart
          </span>
        )}
      </div>

      <div className="mt-3 flex-1">
        <p className="line-clamp-1 text-sm font-semibold text-slate-900 group-hover:text-blue-600">
          {product.name}
        </p>
        <p className="mt-0.5 text-xs text-slate-400">
          <span className="font-medium text-slate-500">{product.code}</span>
          {product.brand && <span> | {product.brand}</span>}
        </p>
      </div>

      <div className="mt-2 flex items-center justify-between gap-1.5">
        <p className="text-lg font-bold text-slate-900">{formatCurrency(displayPrice ?? product.sellingPrice)}</p>
        {priceBadge && (
          <span className="rounded-md bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-blue-700">
            {priceBadge}
          </span>
        )}
      </div>

      <div className="mt-2 flex items-center justify-between gap-2">
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
            isOutOfStock ? "bg-slate-100 text-slate-500" : stockToneClassName[stockTone]
          }`}
        >
          {isOutOfStock ? "Out of Stock" : `Stock: ${product.stock}`}
        </span>

        {/* Action Button or Quantity Stepper */}
        {isInCart ? (
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center rounded-xl border border-blue-200 bg-white p-0.5 shadow-sm"
          >
            <button
              type="button"
              onClick={handleTriggerDecrease}
              aria-label={`Decrease ${product.name}`}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100 hover:text-red-600 active:scale-95"
            >
              <Minus className="h-3.5 w-3.5" strokeWidth={2.5} />
            </button>
            <span className="min-w-6 text-center text-xs font-bold text-blue-700">
              {quantityInCart}
            </span>
            <button
              type="button"
              onClick={handleTriggerAdd}
              disabled={isMaxStockReached}
              aria-label={`Increase ${product.name}`}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 transition hover:bg-blue-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 active:scale-95"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleTriggerAdd}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-semibold text-white shadow-sm transition active:scale-95 ${
              justAdded
                ? "bg-emerald-600 hover:bg-emerald-700"
                : isOutOfStock
                ? "cursor-not-allowed bg-slate-300"
                : "bg-blue-600 shadow-blue-200 hover:bg-blue-700"
            }`}
          >
            {justAdded ? (
              <>
                <Check className="h-4 w-4" strokeWidth={3} />
                Added!
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" strokeWidth={2.5} />
                Add
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
