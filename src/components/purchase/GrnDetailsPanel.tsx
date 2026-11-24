import { ClipboardList } from "lucide-react";
import type { ReactNode } from "react";
import GrnStatusBadge from "@/components/purchase/GrnStatusBadge";
import type { GoodsReceivedRecord } from "@/data/goodsReceived";
import { formatCurrency } from "@/lib/currency";

interface GrnDetailsPanelProps {
  record: GoodsReceivedRecord | null;
}

export default function GrnDetailsPanel({ record }: GrnDetailsPanelProps) {
  if (!record) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 rounded-2xl border border-slate-100 bg-white p-6 text-center shadow-sm">
        <ClipboardList className="h-8 w-8 text-slate-300" strokeWidth={1.5} />
        <p className="text-sm font-semibold text-slate-700">No GRN selected</p>
        <p className="max-w-xs text-sm text-slate-400">Select a record from the list to view its details.</p>
      </div>
    );
  }

  const itemsTotal = record.items.reduce((sum, item) => sum + item.quantity * item.unitCost, 0);

  const summaryRows: Array<{ label: string; value: ReactNode }> = [
    { label: "GRN Number", value: record.grnNo },
    { label: "PO Number", value: record.poNo },
    { label: "Supplier", value: record.supplierName },
    { label: "Receive Date", value: record.date },
    { label: "Warehouse", value: record.warehouse },
    { label: "Received By", value: record.receivedBy },
    { label: "Status", value: <GrnStatusBadge status={record.status} /> },
  ];

  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
        <ClipboardList className="h-5 w-5 text-slate-700" strokeWidth={2} />
        GRN Details
      </h2>

      <div className="divide-y divide-slate-50 text-sm">
        {summaryRows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-4 py-2.5">
            <span className="text-slate-500">{row.label}</span>
            <span className="font-semibold text-slate-900">{row.value}</span>
          </div>
        ))}
      </div>

      <div>
        <h3 className="mb-3 text-sm font-bold text-slate-900">Received Items</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[320px] border-collapse text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-400">
                <th className="pb-2 pr-2 font-medium">Product</th>
                <th className="pb-2 pr-2 font-medium">Qty</th>
                <th className="pb-2 pr-2 font-medium">Unit Cost (৳)</th>
                <th className="pb-2 font-medium">Total (৳)</th>
              </tr>
            </thead>
            <tbody>
              {record.items.map((item) => {
                const Icon = item.icon;
                return (
                  <tr key={item.id} className="border-t border-slate-50">
                    <td className="py-2.5 pr-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${item.iconClassName}`}
                        >
                          <Icon className="h-4 w-4" strokeWidth={1.75} />
                        </span>
                        <span className="whitespace-nowrap text-sm font-medium text-slate-900">{item.name}</span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap py-2.5 pr-2 text-slate-600">{item.quantity}</td>
                    <td className="whitespace-nowrap py-2.5 pr-2 text-slate-600">
                      {item.unitCost.toLocaleString("en-US")}
                    </td>
                    <td className="whitespace-nowrap py-2.5 font-semibold text-slate-900">
                      {(item.quantity * item.unitCost).toLocaleString("en-US")}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-center justify-between rounded-xl bg-blue-50 px-4 py-3">
        <span className="text-sm font-bold text-blue-700">Total Value (৳)</span>
        <span className="text-lg font-bold text-blue-700">{formatCurrency(itemsTotal)}</span>
      </div>
    </div>
  );
}
