import type { OrderStatus } from "@/data/dashboard";

const toneByStatus: Record<OrderStatus, string> = {
  Paid: "bg-emerald-100 text-emerald-700",
  Due: "bg-rose-100 text-rose-600",
  Partial: "bg-amber-100 text-amber-700",
};

export default function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${toneByStatus[status] || "bg-slate-100 text-slate-700"}`}
    >
      {status}
    </span>
  );
}
