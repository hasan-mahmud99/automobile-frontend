import type { SupplierStatus } from "@/data/suppliers";

const toneByStatus: Record<SupplierStatus, string> = {
  Active: "bg-emerald-100 text-emerald-700",
  Pending: "bg-blue-100 text-blue-700",
  Inactive: "bg-rose-100 text-rose-600",
  Blocked: "bg-amber-100 text-amber-700",
};

export default function SupplierStatusBadge({ status }: { status: SupplierStatus }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${toneByStatus[status]}`}>
      {status}
    </span>
  );
}
