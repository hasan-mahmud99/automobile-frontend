import type { InventoryStatus } from "@/data/inventory";

const toneByStatus: Record<InventoryStatus, string> = {
  "In Stock": "bg-emerald-100 text-emerald-700",
  "Low Stock": "bg-amber-100 text-amber-700",
  "Out of Stock": "bg-rose-100 text-rose-600",
};

export default function InventoryStatusBadge({ status }: { status: InventoryStatus }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${toneByStatus[status]}`}>
      {status}
    </span>
  );
}
