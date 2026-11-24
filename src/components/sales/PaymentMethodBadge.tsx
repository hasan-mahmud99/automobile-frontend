import { paymentMethods, type PaymentMethodId } from "@/data/pos";

const toneByMethod: Record<PaymentMethodId, string> = {
  cash: "bg-emerald-50 text-emerald-700",
  bkash: "bg-pink-50 text-pink-600",
  nagad: "bg-amber-50 text-amber-700",
  bank: "bg-blue-50 text-blue-700",
  due: "bg-slate-100 text-slate-600",
};

export default function PaymentMethodBadge({ method }: { method: PaymentMethodId }) {
  const option = paymentMethods.find((item) => item.id === method);
  if (!option) return null;

  const Icon = option.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${toneByMethod[method]}`}
    >
      <Icon className="h-3.5 w-3.5" strokeWidth={2} />
      {option.label}
    </span>
  );
}
