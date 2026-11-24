import { FileText, IdCard } from "lucide-react";
import { paymentTermsOptions } from "@/data/customers";
import { CURRENCY_SYMBOL } from "@/lib/currency";

interface SupplierAdditionalInformationCardProps {
  taxVatNumber: string;
  onTaxVatNumberChange: (value: string) => void;
  creditLimit: string;
  onCreditLimitChange: (value: string) => void;
  paymentTerms: string;
  onPaymentTermsChange: (value: string) => void;
  notes: string;
  onNotesChange: (value: string) => void;
}

const inputClassName =
  "w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100";
const iconInputClassName = `${inputClassName} pl-10`;
const labelClassName = "mb-1.5 block text-sm font-semibold text-slate-800";

export default function SupplierAdditionalInformationCard({
  taxVatNumber,
  onTaxVatNumberChange,
  creditLimit,
  onCreditLimitChange,
  paymentTerms,
  onPaymentTermsChange,
  notes,
  onNotesChange,
}: SupplierAdditionalInformationCardProps) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center gap-2.5">
        <FileText className="h-5 w-5 text-slate-700" strokeWidth={2} />
        <h2 className="text-base font-bold text-slate-900">Additional Information</h2>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="supplier-tax-vat" className={labelClassName}>
            Tax/VAT Number (Optional)
          </label>
          <div className="relative">
            <IdCard
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              strokeWidth={2}
            />
            <input
              id="supplier-tax-vat"
              type="text"
              value={taxVatNumber}
              onChange={(event) => onTaxVatNumberChange(event.target.value)}
              placeholder="BIN-123456789"
              className={iconInputClassName}
            />
          </div>
        </div>

        <div>
          <label htmlFor="supplier-credit-limit" className={labelClassName}>
            Credit Limit ({CURRENCY_SYMBOL}) (Optional)
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400">
              {CURRENCY_SYMBOL}
            </span>
            <input
              id="supplier-credit-limit"
              type="number"
              min={0}
              value={creditLimit}
              onChange={(event) => onCreditLimitChange(event.target.value)}
              placeholder="0"
              className={`${inputClassName} pl-9`}
            />
          </div>
        </div>

        <div>
          <label htmlFor="supplier-payment-terms" className={labelClassName}>
            Payment Terms
          </label>
          <select
            id="supplier-payment-terms"
            value={paymentTerms}
            onChange={(event) => onPaymentTermsChange(event.target.value)}
            className={inputClassName}
          >
            {paymentTermsOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="supplier-notes" className={labelClassName}>
            Notes (Optional)
          </label>
          <textarea
            id="supplier-notes"
            rows={1}
            value={notes}
            onChange={(event) => onNotesChange(event.target.value)}
            placeholder="Add any notes about this supplier..."
            className={`${inputClassName} resize-none`}
          />
        </div>
      </div>
    </div>
  );
}
