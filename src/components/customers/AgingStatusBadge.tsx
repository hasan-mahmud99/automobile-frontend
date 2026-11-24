import { agingStatusToneClassName, type AgingStatus } from "@/data/receivables";

export default function AgingStatusBadge({ status }: { status: AgingStatus }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${agingStatusToneClassName[status]}`}>
      {status}
    </span>
  );
}
