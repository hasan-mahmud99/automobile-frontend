import type { MovementType } from "@/data/inventoryReports";

const toneClassName: Record<MovementType, string> = {
  "Stock In": "bg-emerald-100 text-emerald-700",
  "Stock Out": "bg-rose-100 text-rose-600",
  Transfer: "bg-blue-100 text-blue-700",
  Adjustment: "bg-violet-100 text-violet-700",
};

export default function InventoryMovementTypeBadge({ type }: { type: MovementType }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${toneClassName[type]}`}>
      {type}
    </span>
  );
}
