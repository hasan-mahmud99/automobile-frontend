import type { GrnStatus } from "@/data/goodsReceived";

const toneByStatus: Record<GrnStatus, string> = {
  Received: "bg-emerald-100 text-emerald-700",
  Partial: "bg-amber-100 text-amber-700",
  Pending: "bg-blue-100 text-blue-700",
  Cancelled: "bg-rose-100 text-rose-600",
};

export default function GrnStatusBadge({ status }: { status: GrnStatus }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${toneByStatus[status]}`}>
      {status}
    </span>
  );
}
