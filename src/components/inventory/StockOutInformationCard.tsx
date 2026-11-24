import { AlertTriangle, Building2, Calendar, ShoppingCart, Wrench } from "lucide-react";
import type { Customer } from "@/data/customers";
import {
  damagedReasonOptions,
  internalUseOptions,
  issueStatusOptions,
  issueTypeOptions,
  warehouses,
  type Warehouse,
} from "@/data/stockOut";

interface StockOutInformationCardProps {
  issueType: string;
  onIssueTypeChange: (value: string) => void;
  issueDate: string;
  onIssueDateChange: (value: string) => void;
  referenceNo: string;
  onReferenceNoChange: (value: string) => void;
  issueStatus: string;
  onIssueStatusChange: (value: string) => void;
  customers: Customer[];
  customerId: string;
  onCustomerChange: (customerId: string) => void;
  internalOrDamageReason: string;
  onInternalOrDamageReasonChange: (reason: string) => void;
  isBillable: boolean;
  onIsBillableChange: (billable: boolean) => void;
  remarks: string;
  onRemarksChange: (value: string) => void;
  warehouse: Warehouse;
  onWarehouseChange: (value: Warehouse) => void;
}

const inputClassName =
  "w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100";
const labelClassName = "mb-1.5 block text-sm font-semibold text-slate-800";

export default function StockOutInformationCard({
  issueType,
  onIssueTypeChange,
  issueDate,
  onIssueDateChange,
  referenceNo,
  onReferenceNoChange,
  issueStatus,
  onIssueStatusChange,
  customers,
  customerId,
  onCustomerChange,
  internalOrDamageReason,
  onInternalOrDamageReasonChange,
  isBillable,
  onIsBillableChange,
  remarks,
  onRemarksChange,
  warehouse,
  onWarehouseChange,
}: StockOutInformationCardProps) {
  const isDamaged = issueType === "Damaged / Return";
  const isInternal = issueType === "Internal Use";
  const isServiceCenter = issueType === "Service Center Request";

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
            1
          </span>
          <h2 className="text-base font-bold text-slate-900">Stock Out Information</h2>
        </div>

        {/* Dynamic Context Tag */}
        {isDamaged && (
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 border border-rose-200">
            <AlertTriangle className="h-3.5 w-3.5" />
            Inventory Loss Write-Off (Non-Billable)
          </span>
        )}
        {isInternal && (
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700 border border-violet-200">
            <Building2 className="h-3.5 w-3.5" />
            Internal Store Consumption (Non-Billable)
          </span>
        )}
        {issueType === "Sales Order" && (
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
            <ShoppingCart className="h-3.5 w-3.5" />
            Customer Sale &amp; Revenue Generation
          </span>
        )}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2">
        <div className="flex flex-col gap-4">
          <div>
            <label htmlFor="stock-out-issue-type" className={labelClassName}>
              Issue Type <span className="text-red-500">*</span>
            </label>
            <select
              id="stock-out-issue-type"
              value={issueType}
              onChange={(event) => onIssueTypeChange(event.target.value)}
              className={inputClassName}
            >
              {issueTypeOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="stock-out-reference" className={labelClassName}>
              Reference / Tracking No.
            </label>
            <input
              id="stock-out-reference"
              type="text"
              value={referenceNo}
              onChange={(event) => onReferenceNoChange(event.target.value)}
              placeholder={
                isDamaged
                  ? "Damage RMA / Scrap Reference No."
                  : isInternal
                  ? "Requisition / Maintenance Slip No."
                  : "Invoice / Job Card / Reference No."
              }
              className={inputClassName}
            />
          </div>

          {/* Conditional Destination / Customer / Reason */}
          {isDamaged ? (
            <div>
              <label htmlFor="stock-out-damage-reason" className={labelClassName}>
                Damage Cause / Disposal Category <span className="text-red-500">*</span>
              </label>
              <select
                id="stock-out-damage-reason"
                value={internalOrDamageReason}
                onChange={(e) => onInternalOrDamageReasonChange(e.target.value)}
                className={inputClassName}
              >
                {damagedReasonOptions.map((reason) => (
                  <option key={reason} value={reason}>
                    {reason}
                  </option>
                ))}
              </select>
            </div>
          ) : isInternal ? (
            <div>
              <label htmlFor="stock-out-internal-purpose" className={labelClassName}>
                Department / Operational Purpose <span className="text-red-500">*</span>
              </label>
              <select
                id="stock-out-internal-purpose"
                value={internalOrDamageReason}
                onChange={(e) => onInternalOrDamageReasonChange(e.target.value)}
                className={inputClassName}
              >
                {internalUseOptions.map((purpose) => (
                  <option key={purpose} value={purpose}>
                    {purpose}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="stock-out-customer" className="text-sm font-semibold text-slate-800">
                  {isServiceCenter ? "Customer / Vehicle Owner" : "Customer"}
                </label>
                {isServiceCenter && (
                  <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isBillable}
                      onChange={(e) => onIsBillableChange(e.target.checked)}
                      className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-100"
                    />
                    Billable to Customer
                  </label>
                )}
              </div>
              <select
                id="stock-out-customer"
                value={customerId}
                onChange={(event) => onCustomerChange(event.target.value)}
                className={inputClassName}
              >
                <option value="">Select Customer (Optional)</option>
                {customers.map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.name} {customer.phone ? `(${customer.phone})` : ""}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label htmlFor="stock-out-warehouse" className={labelClassName}>
              Source Warehouse <span className="text-red-500">*</span>
            </label>
            <select
              id="stock-out-warehouse"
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
        </div>

        <div className="flex flex-col gap-4">
          <div>
            <label htmlFor="stock-out-date" className={labelClassName}>
              Issue Date <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                id="stock-out-date"
                type="date"
                value={issueDate}
                onChange={(event) => onIssueDateChange(event.target.value)}
                className={`${inputClassName} pr-10`}
              />
              <Calendar
                className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                strokeWidth={2}
              />
            </div>
          </div>

          <div>
            <label htmlFor="stock-out-expected-status" className={labelClassName}>
              Issue Status
            </label>
            <select
              id="stock-out-expected-status"
              value={issueStatus}
              onChange={(event) => onIssueStatusChange(event.target.value)}
              className={inputClassName}
            >
              {issueStatusOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-1 flex-col">
            <label htmlFor="stock-out-remarks" className={labelClassName}>
              {isDamaged
                ? "Inspection Notes / Defect Details"
                : isInternal
                ? "Work Order / Purpose Details"
                : "Remarks (Optional)"}
            </label>
            <textarea
              id="stock-out-remarks"
              value={remarks}
              onChange={(event) => onRemarksChange(event.target.value)}
              placeholder={
                isDamaged
                  ? "Describe physical damage, broken seals, or inspection findings..."
                  : isInternal
                  ? "Specify technician, vehicle number, or workshop purpose..."
                  : "Add any additional remarks or notes..."
              }
              className={`${inputClassName} min-h-[84px] flex-1 resize-none`}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
