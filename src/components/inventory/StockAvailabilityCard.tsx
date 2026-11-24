import { Warehouse } from "lucide-react";
import type { StockTransferLineItem } from "@/data/stockTransfer";
import type { Warehouse as WarehouseName } from "@/data/stockMovement";

interface StockAvailabilityCardProps {
  lines: StockTransferLineItem[];
  fromWarehouse: WarehouseName;
}

export default function StockAvailabilityCard({ lines, fromWarehouse }: StockAvailabilityCardProps) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
        <Warehouse className="h-5 w-5 text-slate-700" strokeWidth={2} />
        Stock Availability ({fromWarehouse})
      </h2>

      {lines.length === 0 ? (
        <p className="mt-4 py-4 text-center text-sm text-slate-400">Add items to see availability.</p>
      ) : (
        <div className="mt-3 divide-y divide-slate-50">
          {lines.map((line) => {
            const Icon = line.icon;
            return (
              <div key={line.id} className="flex items-center justify-between gap-3 py-2.5">
                <span className="flex min-w-0 items-center gap-2.5">
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${line.iconClassName}`}>
                    <Icon className="h-4 w-4" strokeWidth={1.75} />
                  </span>
                  <span className="truncate text-sm font-medium text-slate-900">{line.name}</span>
                </span>
                <span className="shrink-0 text-sm font-bold text-slate-900">{line.availableStock}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
