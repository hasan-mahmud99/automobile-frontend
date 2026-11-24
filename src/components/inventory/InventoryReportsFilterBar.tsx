import { Calendar, Search } from "lucide-react";
import { reportTypes, type ReportType } from "@/data/inventoryReports";
import { productCategories } from "@/data/products";
import { warehouses } from "@/data/stockMovement";

interface InventoryReportsFilterBarProps {
  reportType: ReportType;
  onReportTypeChange: (value: ReportType) => void;
  dateFrom: string;
  onDateFromChange: (value: string) => void;
  dateTo: string;
  onDateToChange: (value: string) => void;
  warehouse: string;
  onWarehouseChange: (value: string) => void;
  category: string;
  onCategoryChange: (value: string) => void;
  onGenerate: () => void;
}

const inputClassName =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100";
const labelClassName = "mb-1.5 block text-sm font-semibold text-slate-800";

export default function InventoryReportsFilterBar({
  reportType,
  onReportTypeChange,
  dateFrom,
  onDateFromChange,
  dateTo,
  onDateToChange,
  warehouse,
  onWarehouseChange,
  category,
  onCategoryChange,
  onGenerate,
}: InventoryReportsFilterBarProps) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onGenerate();
        }}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6"
      >
        <div>
          <label htmlFor="report-type" className={labelClassName}>
            Report Type
          </label>
          <select
            id="report-type"
            value={reportType}
            onChange={(event) => onReportTypeChange(event.target.value as ReportType)}
            className={inputClassName}
          >
            {reportTypes.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="report-date-from" className={labelClassName}>
            From Date
          </label>
          <div className="relative">
            <input
              id="report-date-from"
              type="date"
              value={dateFrom}
              max={dateTo}
              onChange={(event) => onDateFromChange(event.target.value)}
              className={`${inputClassName} pr-10`}
            />
            <Calendar
              className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              strokeWidth={2}
            />
          </div>
        </div>

        <div>
          <label htmlFor="report-date-to" className={labelClassName}>
            To Date
          </label>
          <div className="relative">
            <input
              id="report-date-to"
              type="date"
              value={dateTo}
              min={dateFrom}
              onChange={(event) => onDateToChange(event.target.value)}
              className={`${inputClassName} pr-10`}
            />
            <Calendar
              className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              strokeWidth={2}
            />
          </div>
        </div>

        <div>
          <label htmlFor="report-warehouse" className={labelClassName}>
            Warehouse
          </label>
          <select
            id="report-warehouse"
            value={warehouse}
            onChange={(event) => onWarehouseChange(event.target.value)}
            className={inputClassName}
          >
            <option value="all">All Warehouses</option>
            {warehouses.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="report-category" className={labelClassName}>
            Product Category
          </label>
          <select
            id="report-category"
            value={category}
            onChange={(event) => onCategoryChange(event.target.value)}
            className={inputClassName}
          >
            <option value="all">All Categories</option>
            {productCategories.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end">
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700"
          >
            <Search className="h-4 w-4" strokeWidth={2} />
            Generate Report
          </button>
        </div>
      </form>
    </div>
  );
}
