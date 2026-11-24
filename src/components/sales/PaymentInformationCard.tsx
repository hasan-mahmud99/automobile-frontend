import { CreditCard } from "lucide-react";
import { formatCurrency } from "@/lib/currency";

interface PaymentInformationCardProps {
  subtotal: number;
  discountAmount: number;
  vatAmount: number;
  grandTotal: number;
  paid: number;
  due: number;
  isEditing: boolean;
  onDiscountChange: (value: number) => void;
  onVatChange: (value: number) => void;
  onPayDue?: () => void;
}

export default function PaymentInformationCard({
  subtotal,
  discountAmount,
  vatAmount,
  grandTotal,
  paid,
  due,
  isEditing,
  onDiscountChange,
  onVatChange,
  onPayDue,
}: PaymentInformationCardProps) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-base font-bold text-slate-900">Payment Information</h2>

      <div className="mt-4 space-y-2.5 text-sm">
        <div className="flex items-center justify-between text-slate-500">
          <span>Total Amount</span>
          <span className="font-medium text-slate-900">{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex items-center justify-between text-slate-500">
          <span>Discount (-)</span>
          {isEditing ? (
            <input
              type="number"
              min={0}
              value={discountAmount}
              onChange={(event) => onDiscountChange(Number(event.target.value))}
              aria-label="Discount amount"
              className="w-24 rounded-lg border border-slate-200 px-2 py-1 text-right text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          ) : (
            <span className="font-medium text-slate-900">{formatCurrency(discountAmount)}</span>
          )}
        </div>
        <div className="flex items-center justify-between text-slate-500">
          <span>VAT (+)</span>
          {isEditing ? (
            <input
              type="number"
              min={0}
              value={vatAmount}
              onChange={(event) => onVatChange(Number(event.target.value))}
              aria-label="VAT amount"
              className="w-24 rounded-lg border border-slate-200 px-2 py-1 text-right text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          ) : (
            <span className="font-medium text-slate-900">{formatCurrency(vatAmount)}</span>
          )}
        </div>

        <div className="rounded-xl bg-blue-50 px-4 py-2.5">
          <div className="flex items-center justify-between text-base font-bold text-blue-700">
            <span>Grand Total</span>
            <span>{formatCurrency(grandTotal)}</span>
          </div>
        </div>

        <div className="rounded-xl bg-emerald-50 px-4 py-2.5">
          <div className="flex items-center justify-between font-semibold text-emerald-700">
            <span>Paid Amount</span>
            <span>{formatCurrency(paid)}</span>
          </div>
        </div>

        <div className={`rounded-xl px-4 py-2.5 ${due > 0 ? "bg-rose-50" : "bg-emerald-50"}`}>
          <div
            className={`flex items-center justify-between font-semibold ${
              due > 0 ? "text-rose-700" : "text-emerald-700"
            }`}
          >
            <span>Due Amount</span>
            <span>{formatCurrency(due)}</span>
          </div>
        </div>

        {due > 0 && onPayDue && (
          <button
            type="button"
            onClick={onPayDue}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700 shadow-xs cursor-pointer mt-2"
          >
            <CreditCard className="h-4 w-4" />
            Pay Due ({formatCurrency(due)})
          </button>
        )}
      </div>
    </div>
  );
}
