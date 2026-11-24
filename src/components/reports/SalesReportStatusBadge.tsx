import type { SalesReportStatus } from "@/data/salesReports";

const toneByStatus: Record<SalesReportStatus, string> = {
  Completed: "bg-emerald-100 text-emerald-700",
  Pending: "bg-amber-100 text-amber-700",
  Processing: "bg-blue-100 text-blue-700",
};

export default function SalesReportStatusBadge({ status }: { status: SalesReportStatus }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${toneByStatus[status]}`}>
      {status}
    </span>
  );
}
