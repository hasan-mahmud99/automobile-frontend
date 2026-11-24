import { paymentMethods, type PaymentMethodId, type PaymentMethodOption } from "@/data/pos";

interface PaymentMethodPickerProps {
  selected: PaymentMethodId;
  onChange: (method: PaymentMethodId) => void;
  methods?: PaymentMethodOption[];
}

export default function PaymentMethodPicker({
  selected,
  onChange,
  methods = paymentMethods,
}: PaymentMethodPickerProps) {
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Payment method">
      {methods.map((method) => {
        const Icon = method.icon;
        const isActive = method.id === selected;

        return (
          <button
            key={method.id}
            type="button"
            role="radio"
            aria-checked={isActive}
            onClick={() => onChange(method.id)}
            className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
              isActive
                ? "border-blue-600 bg-blue-600 text-white shadow-sm shadow-blue-200"
                : "border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Icon className="h-4 w-4" strokeWidth={2} />
            {method.label}
          </button>
        );
      })}
    </div>
  );
}
