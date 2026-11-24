import PanelCard from "@/components/common/PanelCard";
import ViewAllLink from "@/components/common/ViewAllLink";
import { formatCurrency } from "@/lib/currency";

interface CollectionActivityEntry {
  date: string;
  amount: number;
  ref: string;
}

interface CollectionActivityCardProps {
  entries: CollectionActivityEntry[];
  onViewAll?: () => void;
}

export default function CollectionActivityCard({ entries, onViewAll }: CollectionActivityCardProps) {
  return (
    <PanelCard title="Collection Activity" action={<ViewAllLink onClick={onViewAll} />}>
      {entries.length === 0 ? (
        <p className="py-4 text-center text-sm text-slate-400">No collection activity yet.</p>
      ) : (
        <ul className="space-y-4">
          {entries.map((entry) => (
            <li key={entry.ref} className="flex items-start gap-3">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
              <div className="min-w-0 flex-1">
                <p className="text-xs text-slate-400">{entry.date}</p>
                <p className="text-sm text-slate-700">
                  <span className="font-semibold text-emerald-600">{formatCurrency(entry.amount)}</span> Payment
                  received (Ref: {entry.ref})
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </PanelCard>
  );
}
