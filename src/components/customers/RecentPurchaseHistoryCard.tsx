import Link from "next/link";
import StatusBadge from "@/components/common/StatusBadge";
import type { PurchaseHistoryRow } from "@/data/customers";
import { getInvoiceDetail } from "@/data/sales";
import { formatCurrency } from "@/lib/currency";

interface RecentPurchaseHistoryCardProps {
  purchases: PurchaseHistoryRow[];
}

function InvoiceNoCell({ invoiceNo }: { invoiceNo: string }) {
  const isLinkable = Boolean(getInvoiceDetail(invoiceNo));

  if (!isLinkable) {
    return <span className="font-semibold text-slate-600">{invoiceNo}</span>;
  }

  return (
    <Link href={`/sales/${invoiceNo}`} className="font-semibold text-blue-600 hover:text-blue-700 hover:underline">
      {invoiceNo}
    </Link>
  );
}

export default function RecentPurchaseHistoryCard({ purchases }: RecentPurchaseHistoryCardProps) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-bold text-slate-900">Recent Purchase History</h2>
        <Link
          href="/sales"
          className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
        >
          View All
        </Link>
      </div>

      {purchases.length === 0 ? (
        <p className="mt-4 py-6 text-center text-sm text-slate-400">No purchase history yet.</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-400">
                <th className="pb-2 pr-3 font-medium">#</th>
                <th className="pb-2 pr-3 font-medium">Invoice No</th>
                <th className="pb-2 pr-3 font-medium">Date</th>
                <th className="pb-2 pr-3 font-medium">Items</th>
                <th className="pb-2 pr-3 font-medium">Total Amount</th>
                <th className="pb-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {purchases.map((purchase, index) => (
                <tr key={purchase.invoiceNo} className="border-t border-slate-50">
                  <td className="whitespace-nowrap py-2.5 pr-3 text-slate-400">{index + 1}</td>
                  <td className="whitespace-nowrap py-2.5 pr-3">
                    <InvoiceNoCell invoiceNo={purchase.invoiceNo} />
                  </td>
                  <td className="whitespace-nowrap py-2.5 pr-3 text-slate-500">{purchase.date}</td>
                  <td className="whitespace-nowrap py-2.5 pr-3 text-slate-600">{purchase.items}</td>
                  <td className="whitespace-nowrap py-2.5 pr-3 font-medium text-slate-900">
                    {formatCurrency(purchase.totalAmount)}
                  </td>
                  <td className="whitespace-nowrap py-2.5">
                    <StatusBadge status={purchase.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
