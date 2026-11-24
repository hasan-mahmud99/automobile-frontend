import { Building2, Eye, FileDown, PackageOpen, Printer, Trash2 } from "lucide-react";
import GrnStatusBadge from "@/components/purchase/GrnStatusBadge";
import type { GoodsReceivedRecord } from "@/data/goodsReceived";
import { formatCurrency } from "@/lib/currency";

interface GoodsReceivedTableProps {
  records: GoodsReceivedRecord[];
  selectedId: string | null;
  startIndex?: number;
  onView: (record: GoodsReceivedRecord) => void;
  onPrint: (record: GoodsReceivedRecord) => void;
  onDownload: (record: GoodsReceivedRecord) => void;
  onCancel: (record: GoodsReceivedRecord) => void;
}

export default function GoodsReceivedTable({
  records,
  selectedId,
  startIndex = 1,
  onView,
  onPrint,
  onDownload,
  onCancel,
}: GoodsReceivedTableProps) {
  if (records.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
          <PackageOpen className="h-6 w-6" strokeWidth={1.5} />
        </span>
        <p className="mt-2 text-base font-bold text-slate-800">No GRN records found</p>
        <p className="max-w-xs text-xs text-slate-400">
          Try adjusting your filters, search term, or date range to find matching goods receipts.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[880px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-left text-xs font-semibold text-slate-500">
            <th className="py-3 pl-3 pr-2 w-12 font-mono">#</th>
            <th className="py-3 pr-3 min-w-[130px]">GRN No.</th>
            <th className="py-3 pr-3 min-w-[120px]">PO No.</th>
            <th className="py-3 pr-3 min-w-[110px]">Date</th>
            <th className="py-3 pr-3 min-w-[170px]">Supplier</th>
            <th className="py-3 pr-3 min-w-[90px]">Units</th>
            <th className="py-3 pr-3 text-right min-w-[130px]">Total Value (৳)</th>
            <th className="py-3 pr-3 text-center min-w-[110px]">Status</th>
            <th className="py-3 pr-4 text-right min-w-[160px] font-semibold whitespace-nowrap">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {records.map((record, index) => {
            const isSelected = selectedId === record.id;
            const isCancelled = record.status === "Cancelled";

            return (
              <tr
                key={record.id}
                className={`transition-colors ${
                  isSelected ? "bg-blue-50/70" : "hover:bg-slate-50/70"
                }`}
              >
                <td className="whitespace-nowrap py-3.5 pl-3 pr-2 font-mono text-xs text-slate-400">
                  {startIndex + index}
                </td>
                <td className="whitespace-nowrap py-3.5 pr-3">
                  <button
                    type="button"
                    onClick={() => onView(record)}
                    title={`View ${record.grnNo} details`}
                    className="font-mono font-bold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
                  >
                    {record.grnNo}
                  </button>
                </td>
                <td className="whitespace-nowrap py-3.5 pr-3 font-mono font-medium text-slate-700">
                  {record.poNo}
                </td>
                <td className="whitespace-nowrap py-3.5 pr-3 text-slate-600">{record.date}</td>
                <td className="whitespace-nowrap py-3.5 pr-3">
                  <div className="flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span className="font-semibold text-slate-900 truncate max-w-[200px]" title={record.supplierName}>
                      {record.supplierName}
                    </span>
                  </div>
                </td>
                <td className="whitespace-nowrap py-3.5 pr-3">
                  <span className="font-medium text-slate-800">
                    {record.items.reduce((sum, item) => sum + item.quantity, 0)} units
                  </span>
                  {(record.status === "Partial" || (record.totalMissingUnits || 0) > 0) && (
                    <span className="block text-[11px] font-semibold text-amber-600">
                      ⚠️ {record.totalMissingUnits ?? record.items.reduce((s, i) => s + (i.missingQty || 0), 0)} missing
                    </span>
                  )}
                </td>
                <td className="whitespace-nowrap py-3.5 pr-3 text-right">
                  <p className="font-bold text-slate-900">{formatCurrency(record.totalValue)}</p>
                  {record.paymentStatus && (
                    <span
                      className={`inline-block text-[10px] font-semibold rounded px-1.5 py-0.5 mt-0.5 ${
                        record.paymentStatus === "Paid"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : record.paymentStatus === "Partial"
                          ? "bg-amber-50 text-amber-700 border border-amber-200"
                          : "bg-rose-50 text-rose-700 border border-rose-200"
                      }`}
                    >
                      {record.paymentStatus === "Paid"
                        ? "Paid"
                        : record.paymentStatus === "Partial"
                        ? `Paid: ${formatCurrency(record.paidAmount || 0)}`
                        : "Due / Credit"}
                    </span>
                  )}
                </td>
                <td className="whitespace-nowrap py-3.5 pr-3 text-center">
                  <GrnStatusBadge status={record.status} />
                </td>
                <td className="whitespace-nowrap py-3.5 pl-1 pr-4 text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    {/* View */}
                    <button
                      type="button"
                      onClick={() => onView(record)}
                      title={`View ${record.grnNo} details`}
                      aria-label={`View ${record.grnNo}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition hover:bg-blue-100 hover:scale-105 active:scale-95 cursor-pointer"
                    >
                      <Eye className="h-4 w-4" strokeWidth={2} />
                    </button>

                    {/* Print */}
                    <button
                      type="button"
                      onClick={() => onPrint(record)}
                      title={`Print ${record.grnNo} voucher`}
                      aria-label={`Print ${record.grnNo}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 transition hover:bg-indigo-100 hover:scale-105 active:scale-95 cursor-pointer"
                    >
                      <Printer className="h-4 w-4" strokeWidth={2} />
                    </button>

                    {/* Download PDF */}
                    <button
                      type="button"
                      onClick={() => onDownload(record)}
                      title={`Download PDF for ${record.grnNo}`}
                      aria-label={`Download PDF for ${record.grnNo}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 transition hover:bg-emerald-100 hover:scale-105 active:scale-95 cursor-pointer"
                    >
                      <FileDown className="h-4 w-4" strokeWidth={2} />
                    </button>

                    {/* Cancel GRN */}
                    <button
                      type="button"
                      onClick={() => {
                        if (!isCancelled) {
                          onCancel(record);
                        }
                      }}
                      disabled={isCancelled}
                      title={isCancelled ? "Already cancelled" : `Cancel ${record.grnNo}`}
                      aria-label={`Cancel ${record.grnNo}`}
                      className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
                        isCancelled
                          ? "bg-slate-100 text-slate-300 cursor-not-allowed"
                          : "bg-rose-50 text-rose-600 hover:bg-rose-100 hover:scale-105 active:scale-95 cursor-pointer"
                      }`}
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={2} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
