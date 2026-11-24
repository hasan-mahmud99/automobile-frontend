import PanelCard from "@/components/common/PanelCard";
import StatusBadge from "@/components/common/StatusBadge";
import ViewAllLink from "@/components/common/ViewAllLink";
import { recentSales } from "@/data/dashboard";

export default function RecentSalesTable() {
  return (
    <PanelCard title="Recent Sales" action={<ViewAllLink href="/sales" />}>
      <div className="-mx-5 overflow-x-auto">
        <table className="w-full min-w-[420px] border-collapse text-sm">
          <thead>
            <tr className="text-left text-xs text-slate-400">
              <th className="px-5 pb-2 font-medium">#</th>
              <th className="px-5 pb-2 font-medium">Invoice No</th>
              <th className="px-5 pb-2 font-medium">Customer</th>
              <th className="px-5 pb-2 font-medium">Items</th>
              <th className="px-5 pb-2 font-medium">Total</th>
              <th className="px-5 pb-2 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {recentSales.map((sale) => (
              <tr key={sale.id} className="border-t border-slate-50">
                <td className="whitespace-nowrap px-5 py-3 text-slate-400">{sale.serial}</td>
                <td className="whitespace-nowrap px-5 py-3 font-medium text-blue-600">{sale.invoiceNo}</td>
                <td className="whitespace-nowrap px-5 py-3 text-slate-700">{sale.customer}</td>
                <td className="whitespace-nowrap px-5 py-3 text-slate-500">{sale.items}</td>
                <td className="whitespace-nowrap px-5 py-3 font-semibold text-slate-900">{sale.total}</td>
                <td className="whitespace-nowrap px-5 py-3">
                  <StatusBadge status={sale.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PanelCard>
  );
}
