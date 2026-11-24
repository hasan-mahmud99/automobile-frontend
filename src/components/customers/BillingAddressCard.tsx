import { MapPin, Pencil } from "lucide-react";

interface BillingAddressCardProps {
  billingLine1: string;
  onEditClick: () => void;
}

export default function BillingAddressCard({ billingLine1, onEditClick }: BillingAddressCardProps) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-bold text-slate-900">Billing &amp; Shipping Address</h2>
        <button
          type="button"
          onClick={onEditClick}
          className="flex items-center gap-1.5 rounded-xl border border-blue-200 px-3 py-1.5 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
        >
          <Pencil className="h-3.5 w-3.5" strokeWidth={2} />
          Edit
        </button>
      </div>

      <div className="mt-3 flex items-start gap-2.5 text-sm text-slate-600">
        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" strokeWidth={2} />
        <span>
          {billingLine1}
          <br />
          Bangladesh
        </span>
      </div>
    </div>
  );
}
