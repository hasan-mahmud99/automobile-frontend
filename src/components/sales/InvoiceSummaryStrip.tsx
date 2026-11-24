import { Calendar, FileText, User, Wallet } from "lucide-react";
import PaymentMethodBadge from "@/components/sales/PaymentMethodBadge";
import StatusBadge from "@/components/common/StatusBadge";
import type { SalesInvoice } from "@/data/sales";

interface InvoiceSummaryStripProps {
  invoice: SalesInvoice;
}

export default function InvoiceSummaryStrip({ invoice }: InvoiceSummaryStripProps) {
  return (
    <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-5">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
          <FileText className="h-5 w-5" strokeWidth={2.25} />
        </span>
        <div>
          <p className="text-xs text-slate-400">Invoice No</p>
          <p className="text-base font-bold text-slate-900">{invoice.invoiceNo}</p>
          <div className="mt-0.5">
            <StatusBadge status={invoice.status} />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
          <Calendar className="h-5 w-5" strokeWidth={2.25} />
        </span>
        <div>
          <p className="text-xs text-slate-400">Invoice Date</p>
          <p className="text-base font-bold text-slate-900">{invoice.date}</p>
          <p className="text-xs text-slate-400">{invoice.time}</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
          <User className="h-5 w-5" strokeWidth={2.25} />
        </span>
        <div>
          <p className="text-xs text-slate-400">Sales Person</p>
          <p className="text-base font-bold text-slate-900">Admin</p>
          <p className="text-xs text-slate-400">Administrator</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
          <Wallet className="h-5 w-5" strokeWidth={2.25} />
        </span>
        <div>
          <p className="text-xs text-slate-400">Payment Method</p>
          <div className="mt-0.5">
            <PaymentMethodBadge method={invoice.paymentMethod} />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
          <User className="h-5 w-5" strokeWidth={2.25} />
        </span>
        <div>
          <p className="text-xs text-slate-400">Customer</p>
          <p className="truncate text-base font-bold text-slate-900">{invoice.customer}</p>
        </div>
      </div>
    </div>
  );
}
