import { Calendar, Filter, RotateCcw, Search } from "lucide-react";
import { grnStatuses } from "@/data/goodsReceived";
import { initialSuppliers } from "@/data/suppliers";

interface GoodsReceivedFilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  fromDate: string;
  onFromDateChange: (value: string) => void;
  toDate: string;
  onToDateChange: (value: string) => void;
  supplierId: string;
  onSupplierChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
  onFilterSubmit?: () => void;
  onReset: () => void;
  isFiltered?: boolean;
}

const inputClassName =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 transition";
const labelClassName = "mb-1 block text-xs font-semibold text-slate-700";

export default function GoodsReceivedFilterBar({
  search,
  onSearchChange,
  fromDate,
  onFromDateChange,
  toDate,
  onToDateChange,
  supplierId,
  onSupplierChange,
  status,
  onStatusChange,
  onFilterSubmit,
  onReset,
  isFiltered,
}: GoodsReceivedFilterBarProps) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 items-end">
        {/* Search */}
        <div className="sm:col-span-2 lg:col-span-2">
          <label htmlFor="grn-filter-search" className={labelClassName}>
            Search GRN Records
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              strokeWidth={2}
            />
            <input
              id="grn-filter-search"
              type="search"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search by GRN number, PO number, supplier..."
              className={`${inputClassName} pl-10`}
            />
          </div>
        </div>

        {/* Supplier */}
        <div>
          <label htmlFor="grn-filter-supplier" className={labelClassName}>
            Supplier
          </label>
          <select
            id="grn-filter-supplier"
            value={supplierId}
            onChange={(event) => onSupplierChange(event.target.value)}
            className={`${inputClassName} cursor-pointer`}
          >
            <option value="all">All Suppliers</option>
            {initialSuppliers.map((supplier) => (
              <option key={supplier.id} value={supplier.id}>
                {supplier.name}
              </option>
            ))}
          </select>
        </div>

        {/* Status */}
        <div>
          <label htmlFor="grn-filter-status" className={labelClassName}>
            Status
          </label>
          <select
            id="grn-filter-status"
            value={status}
            onChange={(event) => onStatusChange(event.target.value)}
            className={`${inputClassName} cursor-pointer`}
          >
            <option value="all">All Statuses</option>
            {grnStatuses.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        {/* Reset Button */}
        <div>
          <button
            type="button"
            onClick={onReset}
            disabled={!isFiltered}
            className={`flex w-full items-center justify-center gap-1.5 rounded-xl border px-4 py-2 text-sm font-semibold transition ${
              isFiltered
                ? "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                : "border-slate-100 bg-slate-50/50 text-slate-300 cursor-not-allowed"
            }`}
          >
            <RotateCcw className="h-4 w-4" strokeWidth={2} />
            Reset Filters
          </button>
        </div>
      </div>
    </div>
  );
}
