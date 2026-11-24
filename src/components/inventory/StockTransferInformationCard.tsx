import { ArrowLeftRight, Calendar, RefreshCw } from "lucide-react";
import { transferStatusOptions, warehouses, type TransferStatus, type Warehouse } from "@/data/stockTransfer";

interface StockTransferInformationCardProps {
  referenceNo: string;
  onReferenceNoChange: (value: string) => void;
  onRegenerateReferenceNo: () => void;
  transferDate: string;
  onTransferDateChange: (value: string) => void;
  status: TransferStatus;
  onStatusChange: (value: TransferStatus) => void;
  fromWarehouse: Warehouse;
  onFromWarehouseChange: (value: Warehouse) => void;
  toWarehouse: Warehouse;
  onToWarehouseChange: (value: Warehouse) => void;
  onSwapWarehouses: () => void;
  reference: string;
  onReferenceChange: (value: string) => void;
  remarks: string;
  onRemarksChange: (value: string) => void;
}

const inputClassName =
  "w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100";
const labelClassName = "mb-1.5 block text-sm font-semibold text-slate-800";

export default function StockTransferInformationCard({
  referenceNo,
  onReferenceNoChange,
  onRegenerateReferenceNo,
  transferDate,
  onTransferDateChange,
  status,
  onStatusChange,
  fromWarehouse,
  onFromWarehouseChange,
  toWarehouse,
  onToWarehouseChange,
  onSwapWarehouses,
  reference,
  onReferenceChange,
  remarks,
  onRemarksChange,
}: StockTransferInformationCardProps) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center gap-2.5">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
          1
        </span>
        <h2 className="text-base font-bold text-slate-900">Transfer Information</h2>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="stock-transfer-reference-no" className={labelClassName}>
            Transfer No. <span className="text-red-500">*</span>
          </label>
          <div className="flex items-center gap-2">
            <input
              id="stock-transfer-reference-no"
              type="text"
              value={referenceNo}
              onChange={(event) => onReferenceNoChange(event.target.value)}
              className={inputClassName}
            />
            <button
              type="button"
              onClick={onRegenerateReferenceNo}
              aria-label="Generate new transfer number"
              title="Generate new transfer number"
              className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50"
            >
              <RefreshCw className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="stock-transfer-date" className={labelClassName}>
            Transfer Date <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              id="stock-transfer-date"
              type="date"
              value={transferDate}
              onChange={(event) => onTransferDateChange(event.target.value)}
              className={`${inputClassName} pr-10`}
            />
            <Calendar
              className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              strokeWidth={2}
            />
          </div>
        </div>

        <div>
          <label htmlFor="stock-transfer-status" className={labelClassName}>
            Status
          </label>
          <select
            id="stock-transfer-status"
            value={status}
            onChange={(event) => onStatusChange(event.target.value as TransferStatus)}
            className={inputClassName}
          >
            {transferStatusOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 flex flex-col items-stretch gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor="stock-transfer-from" className={labelClassName}>
            From Warehouse <span className="text-red-500">*</span>
          </label>
          <select
            id="stock-transfer-from"
            value={fromWarehouse}
            onChange={(event) => onFromWarehouseChange(event.target.value as Warehouse)}
            className={inputClassName}
          >
            {warehouses.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={onSwapWarehouses}
          aria-label="Swap From and To warehouses"
          title="Swap From and To warehouses"
          className="flex h-[42px] w-[42px] shrink-0 items-center justify-center self-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50 sm:self-end"
        >
          <ArrowLeftRight className="h-4 w-4" strokeWidth={2} />
        </button>

        <div className="flex-1">
          <label htmlFor="stock-transfer-to" className={labelClassName}>
            To Warehouse <span className="text-red-500">*</span>
          </label>
          <select
            id="stock-transfer-to"
            value={toWarehouse}
            onChange={(event) => onToWarehouseChange(event.target.value as Warehouse)}
            className={inputClassName}
          >
            {warehouses.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="stock-transfer-reference" className={labelClassName}>
            Reference (Optional)
          </label>
          <input
            id="stock-transfer-reference"
            type="text"
            value={reference}
            onChange={(event) => onReferenceChange(event.target.value)}
            placeholder="Purchase Order / Work Order / Job Card / Reference No."
            className={inputClassName}
          />
        </div>

        <div>
          <label htmlFor="stock-transfer-remarks" className={labelClassName}>
            Remarks (Optional)
          </label>
          <textarea
            id="stock-transfer-remarks"
            rows={1}
            value={remarks}
            onChange={(event) => onRemarksChange(event.target.value)}
            placeholder="Add any remarks..."
            className={`${inputClassName} resize-none`}
          />
        </div>
      </div>
    </div>
  );
}
