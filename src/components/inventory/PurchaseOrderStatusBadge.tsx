import type { PurchaseOrderStatus } from "@/data/purchaseOrders";

const toneByStatus: Record<PurchaseOrderStatus, string> = {
  Approved: "bg-emerald-100 text-emerald-700",
  Pending: "bg-amber-100 text-amber-700",
  "Partially Received": "bg-blue-100 text-blue-700",
  Completed: "bg-purple-100 text-purple-700",
  Cancelled: "bg-rose-100 text-rose-700",
};

export default function PurchaseOrderStatusBadge({ status }: { status: PurchaseOrderStatus }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${toneByStatus[status]}`}>
      {status}
    </span>
  );
}
