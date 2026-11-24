import PanelCard from "@/components/common/PanelCard";
import StatusBadge from "@/components/common/StatusBadge";
import ViewAllLink from "@/components/common/ViewAllLink";
import { recentPurchases } from "@/data/dashboard";

export default function RecentPurchasesTable() {
  return (
    <PanelCard title="Recent Purchases" action={<ViewAllLink href="/purchase" />}>
      <div className="-mx-5 overflow-x-auto">
        <table className="w-full min-w-[420px] border-collapse text-sm">
          <thead>
            <tr className="text-left text-xs text-slate-400">
              <th className="px-5 pb-2 font-medium">#</th>
              <th className="px-5 pb-2 font-medium">Bill No</th>
              <th className="px-5 pb-2 font-medium">Supplier</th>
              <th className="px-5 pb-2 font-medium">Items</th>
              <th className="px-5 pb-2 font-medium">Total</th>
              <th className="px-5 pb-2 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {recentPurchases.map((purchase) => (
              <tr key={purchase.id} className="border-t border-slate-50">
                <td className="whitespace-nowrap px-5 py-3 text-slate-400">{purchase.serial}</td>
                <td className="whitespace-nowrap px-5 py-3 font-medium text-blue-600">{purchase.billNo}</td>
                <td className="whitespace-nowrap px-5 py-3 text-slate-700">{purchase.supplier}</td>
                <td className="whitespace-nowrap px-5 py-3 text-slate-500">{purchase.items}</td>
                <td className="whitespace-nowrap px-5 py-3 font-semibold text-slate-900">{purchase.total}</td>
                <td className="whitespace-nowrap px-5 py-3">
                  <StatusBadge status={purchase.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PanelCard>
  );
}
