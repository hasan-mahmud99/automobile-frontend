import { MapPin } from "lucide-react";

interface AddressInformationCardProps {
  billingAddress: string;
  onBillingAddressChange: (value: string) => void;
  shippingAddress: string;
  onShippingAddressChange: (value: string) => void;
  billingAddressError?: string;
}

const textareaClassName =
  "w-full resize-none rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100";
const labelClassName = "mb-1.5 block text-sm font-semibold text-slate-800";

export default function AddressInformationCard({
  billingAddress,
  onBillingAddressChange,
  shippingAddress,
  onShippingAddressChange,
  billingAddressError,
}: AddressInformationCardProps) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center gap-2.5">
        <MapPin className="h-5 w-5 text-slate-700" strokeWidth={2} />
        <h2 className="text-base font-bold text-slate-900">Address Information</h2>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="billing-address" className={labelClassName}>
            Billing Address <span className="text-red-500">*</span>
          </label>
          <textarea
            id="billing-address"
            rows={3}
            value={billingAddress}
            onChange={(event) => onBillingAddressChange(event.target.value)}
            placeholder="House, road, area, city, postcode..."
            className={textareaClassName}
          />
          {billingAddressError && <p className="mt-1 text-xs text-red-600">{billingAddressError}</p>}
        </div>

        <div>
          <label htmlFor="shipping-address" className={labelClassName}>
            Shipping Address
          </label>
          <textarea
            id="shipping-address"
            rows={3}
            value={shippingAddress}
            onChange={(event) => onShippingAddressChange(event.target.value)}
            placeholder="House, road, area, city, postcode..."
            className={textareaClassName}
          />
        </div>
      </div>
    </div>
  );
}
