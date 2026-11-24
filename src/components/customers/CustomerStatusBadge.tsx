import type { CustomerStatus } from "@/data/customers";

const toneByStatus: Record<CustomerStatus, string> = {
  Active: "bg-emerald-100 text-emerald-700",
  Inactive: "bg-rose-100 text-rose-600",
  Blocked: "bg-amber-100 text-amber-700",
};

export default function CustomerStatusBadge({ status }: { status: CustomerStatus }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${toneByStatus[status]}`}>
      {status}
    </span>
  );
}
