import { Minus, Plus } from "lucide-react";
import Link from "next/link";
import Modal from "@/components/common/Modal";
import CategoryBadge from "@/components/products/CategoryBadge";
import InventoryStatusBadge from "@/components/inventory/InventoryStatusBadge";
import StockBadge from "@/components/products/StockBadge";
import type { InventoryItem } from "@/data/inventory";
import { formatCurrency } from "@/lib/currency";

interface InventoryDetailsModalProps {
  item: InventoryItem | null;
  onClose: () => void;
}

export default function InventoryDetailsModal({ item, onClose }: InventoryDetailsModalProps) {
  if (!item) return null;
  const { product } = item;
  const Icon = product.icon;

  return (
    <Modal title="Inventory Item Details" isOpen onClose={onClose}>
      <div className="flex flex-col gap-5">
        <div className="flex items-center gap-3">
          <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${product.iconClassName}`}>
            <Icon className="h-6 w-6" strokeWidth={1.75} />
          </span>
          <div>
            <p className="font-bold text-slate-900">{product.name}</p>
            <p className="text-sm text-slate-500">{product.code}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-slate-400">Category</p>
            <div className="mt-1">
              <CategoryBadge category={product.category} />
            </div>
          </div>
          <div>
            <p className="text-slate-400">Brand</p>
            <p className="mt-1.5 font-medium text-slate-800">{product.brand}</p>
          </div>
          <div>
            <p className="text-slate-400">Warehouse</p>
            <p className="mt-1.5 font-medium text-slate-800">{product.warehouse ?? "Main Warehouse"}</p>
          </div>
          <div>
            <p className="text-slate-400">Current Stock</p>
            <div className="mt-1">
              <StockBadge stock={product.stock} />
            </div>
          </div>
          <div>
            <p className="text-slate-400">Unit</p>
            <p className="mt-1.5 font-medium text-slate-800">{product.unit}</p>
          </div>
          <div>
            <p className="text-slate-400">Reorder Level</p>
            <p className="mt-1.5 font-medium text-slate-800">{product.reorderLevel}</p>
          </div>
          <div>
            <p className="text-slate-400">Status</p>
            <div className="mt-1">
              <InventoryStatusBadge status={item.status} />
            </div>
          </div>
          <div>
            <p className="text-slate-400">Purchase Price</p>
            <p className="mt-1.5 font-medium text-slate-800">{formatCurrency(product.purchasePrice)}</p>
          </div>
          <div>
            <p className="text-slate-400">Selling Price</p>
            <p className="mt-1.5 font-medium text-slate-800">{formatCurrency(product.sellingPrice)}</p>
          </div>
          <div className="col-span-2">
            <p className="text-slate-400">Last Updated</p>
            <p className="mt-1.5 font-medium text-slate-800">
              {item.lastUpdated.date} at {item.lastUpdated.time}
            </p>
          </div>
        </div>

        {/* Quick Action Footer */}
        <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <Link
              href={`/inventory/stock-in?productId=${product.id}`}
              className="flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5 text-emerald-600" />
              Stock In
            </Link>
            <Link
              href={`/inventory/stock-out?productId=${product.id}`}
              className="flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 cursor-pointer"
            >
              <Minus className="h-3.5 w-3.5 text-rose-600" />
              Stock Out
            </Link>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
}
