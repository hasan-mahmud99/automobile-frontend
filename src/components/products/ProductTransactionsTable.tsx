import { ClipboardList } from "lucide-react";
import ProductTransactionTypeBadge from "@/components/products/ProductTransactionTypeBadge";
import type { ProductTransaction } from "@/data/productDetails";
import { formatNumber } from "@/lib/currency";

interface ProductTransactionsTableProps {
  title: string;
  transactions: ProductTransaction[];
}

export default function ProductTransactionsTable({ title, transactions }: ProductTransactionsTableProps) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
        <ClipboardList className="h-5 w-5 text-slate-700" strokeWidth={2} />
        {title}
      </h2>

      {transactions.length === 0 ? (
        <p className="py-10 text-center text-sm text-slate-400">No records found for this section.</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-400">
                <th className="pb-2 pr-3 font-medium">#</th>
                <th className="pb-2 pr-3 font-medium">Date</th>
                <th className="pb-2 pr-3 font-medium">Type</th>
                <th className="pb-2 pr-3 font-medium">Reference No.</th>
                <th className="pb-2 pr-3 font-medium">Quantity</th>
                <th className="pb-2 pr-3 font-medium">Unit Price (৳)</th>
                <th className="pb-2 pr-3 font-medium">Total Value (৳)</th>
                <th className="pb-2 font-medium">User</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((transaction, index) => {
                const totalValue = Math.abs(transaction.quantity) * transaction.unitPrice;
                const isNegative = transaction.quantity < 0;

                return (
                  <tr key={transaction.id} className="border-t border-slate-50">
                    <td className="whitespace-nowrap py-3 pr-3 text-slate-400">{index + 1}</td>
                    <td className="whitespace-nowrap py-3 pr-3 text-slate-600">{transaction.date}</td>
                    <td className="whitespace-nowrap py-3 pr-3">
                      <ProductTransactionTypeBadge type={transaction.type} />
                    </td>
                    <td className="whitespace-nowrap py-3 pr-3 font-semibold text-slate-900">
                      {transaction.referenceNo}
                    </td>
                    <td
                      className={`whitespace-nowrap py-3 pr-3 font-semibold ${
                        isNegative ? "text-rose-600" : "text-emerald-600"
                      }`}
                    >
                      {isNegative ? "" : "+"}
                      {formatNumber(transaction.quantity)}
                    </td>
                    <td className="whitespace-nowrap py-3 pr-3 text-slate-600">
                      {formatNumber(transaction.unitPrice)}
                    </td>
                    <td className="whitespace-nowrap py-3 pr-3 font-semibold text-slate-900">
                      {formatNumber(totalValue)}
                    </td>
                    <td className="whitespace-nowrap py-3 text-slate-600">{transaction.user}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
