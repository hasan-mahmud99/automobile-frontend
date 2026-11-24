import { Box } from "lucide-react";
import { inventoryStatusOptions, type InventoryStatus } from "@/data/inventory";
import { warehouses, type Warehouse } from "@/data/stockMovement";

const dotClassByStatus: Record<InventoryStatus, string> = {
  "In Stock": "bg-emerald-500",
  "Low Stock": "bg-amber-500",
  "Out of Stock": "bg-rose-500",
};

interface ProductInventoryInformationCardProps {
  openingStock: string;
  onOpeningStockChange: (value: string) => void;
  reorderLevel: string;
  onReorderLevelChange: (value: string) => void;
  warehouse: Warehouse;
  onWarehouseChange: (value: Warehouse) => void;
  stockStatus: InventoryStatus;
  onStockStatusChange: (value: InventoryStatus) => void;
  openingStockError?: string;
}

const inputClassName =
  "w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100";
const labelClassName = "mb-1.5 block text-sm font-semibold text-slate-800";

export default function ProductInventoryInformationCard({
  openingStock,
  onOpeningStockChange,
  reorderLevel,
  onReorderLevelChange,
  warehouse,
  onWarehouseChange,
  stockStatus,
  onStockStatusChange,
  openingStockError,
}: ProductInventoryInformationCardProps) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center gap-2.5">
        <Box className="h-5 w-5 text-slate-700" strokeWidth={2} />
        <h2 className="text-base font-bold text-slate-900">Inventory Information</h2>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="product-opening-stock" className={labelClassName}>
            Opening Stock <span className="text-red-500">*</span>
          </label>
          <input
            id="product-opening-stock"
            type="number"
            min={0}
            value={openingStock}
            onChange={(event) => onOpeningStockChange(event.target.value)}
            placeholder="0"
            className={inputClassName}
          />
          {openingStockError && <p className="mt-1 text-xs text-red-600">{openingStockError}</p>}
        </div>

        <div>
          <label htmlFor="product-reorder-level" className={labelClassName}>
            Reorder Level <span className="text-red-500">*</span>
          </label>
          <input
            id="product-reorder-level"
            type="number"
            min={0}
            value={reorderLevel}
            onChange={(event) => onReorderLevelChange(event.target.value)}
            placeholder="10"
            className={inputClassName}
          />
        </div>

        <div>
          <label htmlFor="product-warehouse" className={labelClassName}>
            Warehouse <span className="text-red-500">*</span>
          </label>
          <select
            id="product-warehouse"
            value={warehouse}
            onChange={(event) => onWarehouseChange(event.target.value as Warehouse)}
            className={inputClassName}
          >
            {warehouses.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="product-stock-status" className={labelClassName}>
            Stock Status
          </label>
          <div className="relative">
            <span
              className={`pointer-events-none absolute left-3.5 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full ${dotClassByStatus[stockStatus]}`}
            />
            <select
              id="product-stock-status"
              value={stockStatus}
              onChange={(event) => onStockStatusChange(event.target.value as InventoryStatus)}
              className={`${inputClassName} pl-9`}
            >
              {inventoryStatusOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
