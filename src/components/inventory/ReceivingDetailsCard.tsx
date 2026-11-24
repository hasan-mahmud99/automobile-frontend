import { Calendar, ClipboardCheck } from "lucide-react";
import { receivedByOptions, warehouses, type Warehouse } from "@/data/stockIn";

interface ReceivingDetailsCardProps {
  receivingDate: string;
  onReceivingDateChange: (value: string) => void;
  warehouse: Warehouse;
  onWarehouseChange: (value: Warehouse) => void;
  receivedBy: string;
  onReceivedByChange: (value: string) => void;
  remarks: string;
  onRemarksChange: (value: string) => void;
}

const inputClassName =
  "w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100";
const labelClassName = "mb-1.5 block text-sm font-semibold text-slate-800";

export default function ReceivingDetailsCard({
  receivingDate,
  onReceivingDateChange,
  warehouse,
  onWarehouseChange,
  receivedBy,
  onReceivedByChange,
  remarks,
  onRemarksChange,
}: ReceivingDetailsCardProps) {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
        <ClipboardCheck className="h-5 w-5 text-slate-700" strokeWidth={2} />
        Receiving Details
      </h2>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="receiving-date" className={labelClassName}>
            Receiving Date <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              id="receiving-date"
              type="date"
              value={receivingDate}
              onChange={(event) => onReceivingDateChange(event.target.value)}
              className={`${inputClassName} pr-10`}
            />
            <Calendar
              className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              strokeWidth={2}
            />
          </div>
        </div>

        <div>
          <label htmlFor="receiving-warehouse" className={labelClassName}>
            Warehouse <span className="text-red-500">*</span>
          </label>
          <select
            id="receiving-warehouse"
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
          <label htmlFor="received-by" className={labelClassName}>
            Received By <span className="text-red-500">*</span>
          </label>
          <select
            id="received-by"
            value={receivedBy}
            onChange={(event) => onReceivedByChange(event.target.value)}
            className={inputClassName}
          >
            {receivedByOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-3">
          <label htmlFor="receiving-remarks" className={labelClassName}>
            Remarks (Optional)
          </label>
          <textarea
            id="receiving-remarks"
            rows={2}
            value={remarks}
            onChange={(event) => onRemarksChange(event.target.value)}
            placeholder="Add any remarks about this stock in..."
            className={`${inputClassName} resize-none`}
          />
        </div>
      </div>
    </div>
  );
}
