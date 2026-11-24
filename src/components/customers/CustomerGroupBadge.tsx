import type { CustomerGroup } from "@/data/customers";

const toneByGroup: Record<CustomerGroup, string> = {
  Retailer: "bg-blue-100 text-blue-700",
  Workshop: "bg-violet-100 text-violet-700",
  Distributor: "bg-amber-100 text-amber-700",
  Corporate: "bg-emerald-100 text-emerald-700",
};

export default function CustomerGroupBadge({ group }: { group: CustomerGroup }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${toneByGroup[group]}`}>
      {group}
    </span>
  );
}
