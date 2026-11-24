import { Cog } from "lucide-react";
import BarcodePattern from "@/components/sales/BarcodePattern";
import type { CustomerProfile, SalesInvoice, SalesInvoiceLineItem, ShopInfo } from "@/data/sales";
import { formatCurrency } from "@/lib/currency";

interface InvoiceReceiptProps {
  invoice: SalesInvoice;
  customer: CustomerProfile;
  lines: SalesInvoiceLineItem[];
  subtotal: number;
  discountAmount: number;
  vatAmount: number;
  grandTotal: number;
  shop: ShopInfo;
}

export default function InvoiceReceipt({
  invoice,
  customer,
  lines,
  subtotal,
  discountAmount,
  vatAmount,
  grandTotal,
  shop,
}: InvoiceReceiptProps) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 text-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-600 to-blue-700 text-white">
            <Cog className="h-6 w-6" strokeWidth={2.25} />
          </span>
          <div>
            <p className="text-lg font-bold text-slate-900">
              Parts<span className="text-sky-500">Pro</span>
            </p>
            <p className="text-xs text-slate-400">{shop.tagline}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-base font-bold text-slate-900">SALES INVOICE</p>
          <div className="mt-1 flex justify-end text-blue-600">
            <BarcodePattern value={invoice.invoiceNo} className="h-8 w-32" />
          </div>
          <p className="mt-1 text-xs font-medium text-slate-500">{invoice.invoiceNo}</p>
        </div>
      </div>

      <div className="mt-3 space-y-0.5 text-xs text-slate-500">
        <p>{shop.address}</p>
        <p>Phone: {shop.phone}</p>
        <p>Email: {shop.email}</p>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
        <div className="space-y-0.5 text-slate-500">
          <p>
            <span className="font-semibold text-slate-700">Customer:</span> {invoice.customer || customer.name}
          </p>
          <p>
            <span className="font-semibold text-slate-700">Phone:</span> {invoice.customerPhone || customer.phone || "N/A"}
          </p>
          <p>
            <span className="font-semibold text-slate-700">Address:</span> {invoice.customerAddress || customer.address || "N/A"}
          </p>
        </div>
        <div className="space-y-0.5 text-right text-slate-500">
          <p>
            <span className="font-semibold text-slate-700">Date:</span> {invoice.date}
          </p>
          <p>
            <span className="font-semibold text-slate-700">Time:</span> {invoice.time}
          </p>
          <p>
            <span className="font-semibold text-slate-700">Payment:</span>{" "}
            {invoice.paymentMethod.charAt(0).toUpperCase() + invoice.paymentMethod.slice(1)}
          </p>
          <p>
            <span className="font-semibold text-slate-700">Status:</span> {invoice.status}
          </p>
        </div>
      </div>

      <table className="mt-4 w-full min-w-[420px] border-collapse text-xs">
        <thead>
          <tr className="border-b border-slate-200 text-left text-slate-400">
            <th className="py-1.5 pr-2 font-medium">#</th>
            <th className="py-1.5 pr-2 font-medium">Product</th>
            <th className="py-1.5 pr-2 font-medium">Code</th>
            <th className="py-1.5 pr-2 font-medium">Qty</th>
            <th className="py-1.5 pr-2 font-medium">Unit Price</th>
            <th className="py-1.5 text-right font-medium">Total</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((line, index) => (
            <tr key={line.id} className="border-b border-slate-50">
              <td className="whitespace-nowrap py-1.5 pr-2 text-slate-500">{index + 1}</td>
              <td className="whitespace-nowrap py-1.5 pr-2 font-medium text-slate-800">{line.product.name}</td>
              <td className="whitespace-nowrap py-1.5 pr-2 text-slate-500">{line.product.code}</td>
              <td className="whitespace-nowrap py-1.5 pr-2 text-slate-500">{line.quantity}</td>
              <td className="whitespace-nowrap py-1.5 pr-2 text-slate-500">
                {formatCurrency(line.unitPrice)}
              </td>
              <td className="whitespace-nowrap py-1.5 text-right font-medium text-slate-800">
                {formatCurrency(Math.max(line.quantity * line.unitPrice - line.discount, 0))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-3 space-y-1 border-t border-slate-100 pt-3 text-xs">
        <div className="flex justify-end gap-6">
          <span className="text-slate-500">Subtotal</span>
          <span className="w-20 text-right font-medium text-slate-800">{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex justify-end gap-6">
          <span className="text-slate-500">Discount (-)</span>
          <span className="w-20 text-right font-medium text-slate-800">
            {formatCurrency(discountAmount)}
          </span>
        </div>
        <div className="flex justify-end gap-6">
          <span className="text-slate-500">VAT (+)</span>
          <span className="w-20 text-right font-medium text-slate-800">{formatCurrency(vatAmount)}</span>
        </div>
        <div className="flex justify-end gap-6 rounded-lg bg-blue-50 px-2 py-1.5">
          <span className="font-bold text-blue-700">Grand Total</span>
          <span className="w-20 text-right font-bold text-blue-700">{formatCurrency(grandTotal)}</span>
        </div>
        <div className="flex justify-end gap-6 rounded-lg bg-emerald-50 px-2 py-1.5">
          <span className="font-semibold text-emerald-700">Paid Amount</span>
          <span className="w-20 text-right font-semibold text-emerald-700">
            {formatCurrency(invoice.paid)}
          </span>
        </div>
        <div
          className={`flex justify-end gap-6 rounded-lg px-2 py-1.5 ${
            invoice.due > 0 ? "bg-rose-50" : "bg-emerald-50"
          }`}
        >
          <span className={`font-semibold ${invoice.due > 0 ? "text-rose-700" : "text-emerald-700"}`}>
            Due Amount
          </span>
          <span
            className={`w-20 text-right font-semibold ${
              invoice.due > 0 ? "text-rose-700" : "text-emerald-700"
            }`}
          >
            {formatCurrency(invoice.due)}
          </span>
        </div>
      </div>

      <p className="mt-6 text-center text-xs text-slate-400">Thank you for your purchase!</p>
      <div className="mt-8 flex justify-end">
        <div className="w-40 border-t border-slate-300 pt-1 text-center text-xs text-slate-400">
          Authorized Signature
        </div>
      </div>
    </div>
  );
}
