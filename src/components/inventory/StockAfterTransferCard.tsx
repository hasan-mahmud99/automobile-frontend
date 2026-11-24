import { ArrowLeftRight } from "lucide-react";
import type { StockTransferLineItem } from "@/data/stockTransfer";
import type { Warehouse } from "@/data/stockMovement";

interface StockAfterTransferCardProps {
  lines: StockTransferLineItem[];
  fromWarehouse: Warehouse;
  toWarehouse: Warehouse;
}

export default function StockAfterTransferCard({ lines, fromWarehouse, toWarehouse }: StockAfterTransferCardProps) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
        <ArrowLeftRight className="h-5 w-5 text-slate-700" strokeWidth={2} />
        Stock After Transfer (Preview)
      </h2>

      {lines.length === 0 ? (
        <p className="mt-4 py-4 text-center text-sm text-slate-400">Add items to preview stock levels.</p>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[280px] border-collapse text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-400">
                <th className="pb-2 pr-2 font-medium">Product</th>
                <th className="pb-2 pr-2 font-medium">From ({fromWarehouse})</th>
                <th className="pb-2 font-medium">To ({toWarehouse})</th>
              </tr>
            </thead>
            <tbody>
              {lines.map((line) => {
                const Icon = line.icon;
                const fromAfter = Math.max(line.availableStock - line.quantity, 0);

                return (
                  <tr key={line.id} className="border-t border-slate-50">
                    <td className="py-2.5 pr-2">
                      <span className="flex min-w-0 items-center gap-2">
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${line.iconClassName}`}
                        >
                          <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                        </span>
                        <span className="truncate text-sm font-medium text-slate-900">{line.name}</span>
                      </span>
                    </td>
                    <td className="whitespace-nowrap py-2.5 pr-2 font-semibold text-rose-600">{fromAfter}</td>
                    <td className="whitespace-nowrap py-2.5 font-semibold text-emerald-600">{line.quantity}</td>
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
