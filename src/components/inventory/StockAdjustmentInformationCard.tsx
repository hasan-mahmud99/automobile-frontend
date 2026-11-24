import { Calendar } from "lucide-react";
import {
  adjustmentReasons,
  adjustmentTypes,
  warehouses,
  type AdjustmentReason,
  type AdjustmentType,
  type Warehouse,
} from "@/data/stockAdjustment";

interface StockAdjustmentInformationCardProps {
  adjustmentType: AdjustmentType | "";
  onAdjustmentTypeChange: (value: AdjustmentType) => void;
  adjustmentDate: string;
  onAdjustmentDateChange: (value: string) => void;
  referenceNo: string;
  onReferenceNoChange: (value: string) => void;
  reason: AdjustmentReason | "";
  onReasonChange: (value: AdjustmentReason) => void;
  warehouse: Warehouse;
  onWarehouseChange: (value: Warehouse) => void;
  remarks: string;
  onRemarksChange: (value: string) => void;
}

const inputClassName =
  "w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100";
const labelClassName = "mb-1.5 block text-sm font-semibold text-slate-800";

export default function StockAdjustmentInformationCard({
  adjustmentType,
  onAdjustmentTypeChange,
  adjustmentDate,
  onAdjustmentDateChange,
  referenceNo,
  onReferenceNoChange,
  reason,
  onReasonChange,
  warehouse,
  onWarehouseChange,
  remarks,
  onRemarksChange,
}: StockAdjustmentInformationCardProps) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center gap-2.5">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
          1
        </span>
        <h2 className="text-base font-bold text-slate-900">Adjustment Information</h2>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label htmlFor="stock-adjustment-type" className={labelClassName}>
            Adjustment Type <span className="text-red-500">*</span>
          </label>
          <select
            id="stock-adjustment-type"
            value={adjustmentType}
            onChange={(event) => onAdjustmentTypeChange(event.target.value as AdjustmentType)}
            className={inputClassName}
          >
            <option value="" disabled>
              Select Type
            </option>
            {adjustmentTypes.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="stock-adjustment-date" className={labelClassName}>
            Adjustment Date <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              id="stock-adjustment-date"
              type="date"
              value={adjustmentDate}
              onChange={(event) => onAdjustmentDateChange(event.target.value)}
              className={`${inputClassName} pr-10`}
            />
            <Calendar
              className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              strokeWidth={2}
            />
          </div>
        </div>

        <div>
          <label htmlFor="stock-adjustment-reference-no" className={labelClassName}>
            Reference No.
          </label>
          <input
            id="stock-adjustment-reference-no"
            type="text"
            value={referenceNo}
            onChange={(event) => onReferenceNoChange(event.target.value)}
            className={inputClassName}
          />
        </div>

        <div>
          <label htmlFor="stock-adjustment-reason" className={labelClassName}>
            Reason <span className="text-red-500">*</span>
          </label>
          <select
            id="stock-adjustment-reason"
            value={reason}
            onChange={(event) => onReasonChange(event.target.value as AdjustmentReason)}
            className={inputClassName}
          >
            <option value="" disabled>
              Select Reason
            </option>
            {adjustmentReasons.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="stock-adjustment-warehouse" className={labelClassName}>
            Warehouse <span className="text-red-500">*</span>
          </label>
          <select
            id="stock-adjustment-warehouse"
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
          <label htmlFor="stock-adjustment-remarks" className={labelClassName}>
            Remarks (Optional)
          </label>
          <textarea
            id="stock-adjustment-remarks"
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
