"use client";

import { AlertCircle, CheckCircle2, ExternalLink, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import CustomerInformationCard from "@/components/sales/CustomerInformationCard";
import InvoiceActionsBar from "@/components/sales/InvoiceActionsBar";
import InvoiceDetailsPageHeader from "@/components/sales/InvoiceDetailsPageHeader";
import InvoiceItemsCard from "@/components/sales/InvoiceItemsCard";
import InvoiceNotesCard from "@/components/sales/InvoiceNotesCard";
import InvoicePreviewCard from "@/components/sales/InvoicePreviewCard";
import InvoiceReceipt from "@/components/sales/InvoiceReceipt";
import InvoiceSummaryStrip from "@/components/sales/InvoiceSummaryStrip";
import PaymentInformationCard from "@/components/sales/PaymentInformationCard";
import PayDueModal from "@/components/sales/PayDueModal";
import {
  getCustomerProfile,
  getInvoiceDetail,
  shopInfo,
  type CustomerProfile,
  type SalesInvoice,
  type SalesInvoiceLineItem,
} from "@/data/sales";
import { loadStoredSalesReturns, type SalesReturnRecord } from "@/data/returns";
import { formatCurrency } from "@/lib/currency";

interface ActionMessage {
  type: "success" | "error";
  text: string;
}

interface EditSnapshot {
  lines: SalesInvoiceLineItem[];
  discountAmount: number;
  vatAmount: number;
}

interface InvoiceDetailsWorkspaceProps {
  invoiceNo: string;
}

export default function InvoiceDetailsWorkspace({ invoiceNo }: InvoiceDetailsWorkspaceProps) {
  // The server page already validated this invoice exists (and calls notFound() otherwise),
  // so this lookup is guaranteed to succeed for the same static data source.
  const detail = getInvoiceDetail(invoiceNo)!;

  const [currentInvoice, setCurrentInvoice] = useState<SalesInvoice>(detail.invoice);
  const [isPayDueOpen, setIsPayDueOpen] = useState(false);
  const [lines, setLines] = useState<SalesInvoiceLineItem[]>(detail.lines);
  const [discountAmount, setDiscountAmount] = useState(detail.discountAmount);
  const [vatAmount, setVatAmount] = useState(detail.vatAmount);
  const [isEditing, setIsEditing] = useState(false);
  const [customerProfile, setCustomerProfile] = useState<CustomerProfile>(
    getCustomerProfile(detail.invoice.customer, detail.invoice.customerPhone),
  );
  const [notes, setNotes] = useState(detail.invoice.notes ?? "");
  const [actionMessage, setActionMessage] = useState<ActionMessage | null>(null);
  const snapshotRef = useRef<EditSnapshot | null>(null);

  const linkedReturns = useMemo(() => {
    if (typeof window === "undefined") return [];
    const stored = loadStoredSalesReturns();
    return stored.filter(
      (r: SalesReturnRecord) => r.invoiceNo.toLowerCase() === invoiceNo.toLowerCase()
    );
  }, [invoiceNo]);

  const totalReturned = linkedReturns.reduce(
    (sum: number, r: SalesReturnRecord) => sum + r.totalRefundAmount,
    0
  );
  const netSale = Math.max(0, currentInvoice.totalAmount - totalReturned);

  useEffect(() => {
    if (!actionMessage) return;
    const timer = window.setTimeout(() => setActionMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [actionMessage]);

  const subtotal = lines.reduce(
    (sum, line) => sum + Math.max(line.quantity * line.unitPrice - line.discount, 0),
    0,
  );
  const taxableAmount = Math.max(subtotal - discountAmount, 0);
  const grandTotal = taxableAmount + vatAmount;
  const due = Math.max(grandTotal - currentInvoice.paid, 0);

  function handlePayDueSuccess(updated: SalesInvoice, paidAmount: number) {
    setCurrentInvoice(updated);
    setActionMessage({
      type: "success",
      text: `Payment of ৳${paidAmount.toLocaleString()} recorded successfully for ${updated.invoiceNo}!`,
    });
  }

  function handleStartEdit() {
    snapshotRef.current = {
      lines: lines.map((line) => ({ ...line })),
      discountAmount,
      vatAmount,
    };
    setIsEditing(true);
  }

  function handleCancelEdit() {
    if (snapshotRef.current) {
      setLines(snapshotRef.current.lines);
      setDiscountAmount(snapshotRef.current.discountAmount);
      setVatAmount(snapshotRef.current.vatAmount);
    }
    setIsEditing(false);
  }

  function handleSaveEdit() {
    setIsEditing(false);
    setActionMessage({ type: "success", text: "Invoice updated successfully." });
  }

  function handleLineQuantityChange(id: string, quantity: number) {
    setLines((current) =>
      current.map((line) => (line.id === id ? { ...line, quantity: Math.max(quantity, 1) } : line)),
    );
  }

  function handleLineUnitPriceChange(id: string, unitPrice: number) {
    setLines((current) =>
      current.map((line) => (line.id === id ? { ...line, unitPrice: Math.max(unitPrice, 0) } : line)),
    );
  }

  function handleLineDiscountChange(id: string, discount: number) {
    setLines((current) =>
      current.map((line) => (line.id === id ? { ...line, discount: Math.max(discount, 0) } : line)),
    );
  }

  function handleSaveCustomer(phone: string, address: string) {
    setCustomerProfile((current) => ({ ...current, phone, address }));
    setActionMessage({ type: "success", text: "Customer information updated." });
  }

  function handleSaveNotes(nextNotes: string) {
    setNotes(nextNotes);
    setActionMessage({ type: "success", text: "Notes updated." });
  }

  function handlePrint() {
    window.print();
  }

  function handleDownloadPdf() {
    setActionMessage({
      type: "success",
      text: "In the print dialog, choose \"Save as PDF\" as the destination.",
    });
    window.setTimeout(() => window.print(), 300);
  }

  async function handleShare() {
    const shareData = {
      title: `Invoice ${detail.invoice.invoiceNo}`,
      text: `Sales invoice ${detail.invoice.invoiceNo} for ${detail.invoice.customer}`,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch {
        // user cancelled the share sheet; no action needed
      }
      return;
    }

    try {
      await navigator.clipboard.writeText(window.location.href);
      setActionMessage({ type: "success", text: "Invoice link copied to clipboard." });
    } catch {
      setActionMessage({ type: "error", text: "Could not copy the invoice link." });
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="print:hidden">
        <InvoiceDetailsPageHeader />
      </div>

      <div className="flex justify-end print:hidden">
        <InvoiceActionsBar
          isEditing={isEditing}
          onPrint={handlePrint}
          onDownloadPdf={handleDownloadPdf}
          onShare={handleShare}
          onStartEdit={handleStartEdit}
          onCancelEdit={handleCancelEdit}
          onSaveEdit={handleSaveEdit}
        />
      </div>

      <div className="print:hidden">
        <InvoiceSummaryStrip invoice={currentInvoice} />
      </div>

      {totalReturned > 0 && (
        <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-4 print:hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <RotateCcw className="h-4 w-4 text-blue-600" />
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Sales Return History &bull; Invoice Link
              </h3>
            </div>
            <Link
              href={`/sales/returns?invoiceNo=${detail.invoice.invoiceNo}`}
              className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1"
            >
              <span>View Return Vouchers ({linkedReturns.length})</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-3 text-xs bg-white rounded-xl p-3 border border-blue-100 shadow-2xs">
            <div>
              <span className="text-slate-400 block text-[11px]">Original Sale:</span>
              <span className="font-bold text-slate-800 text-sm">
                {formatCurrency(detail.invoice.totalAmount)}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Sales Return:</span>
              <span className="font-bold text-rose-600 text-sm">
                -{formatCurrency(totalReturned)}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Net Sale:</span>
              <span className="font-bold text-blue-700 text-base">
                {formatCurrency(netSale)}
              </span>
            </div>
          </div>
        </div>
      )}

      {actionMessage && (
        <div
          role={actionMessage.type === "error" ? "alert" : "status"}
          className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium print:hidden ${
            actionMessage.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {actionMessage.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={2.25} />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={2.25} />
          )}
          {actionMessage.text}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 print:hidden xl:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-6 xl:col-span-2">
          <InvoiceItemsCard
            lines={lines}
            isEditing={isEditing}
            onQuantityChange={handleLineQuantityChange}
            onUnitPriceChange={handleLineUnitPriceChange}
            onDiscountChange={handleLineDiscountChange}
          />

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <PaymentInformationCard
              subtotal={subtotal}
              discountAmount={discountAmount}
              vatAmount={vatAmount}
              grandTotal={grandTotal}
              paid={currentInvoice.paid}
              due={due}
              isEditing={isEditing}
              onDiscountChange={setDiscountAmount}
              onVatChange={setVatAmount}
              onPayDue={() => setIsPayDueOpen(true)}
            />
            <CustomerInformationCard profile={customerProfile} onSave={handleSaveCustomer} />
          </div>

          <InvoiceNotesCard notes={notes} onSave={handleSaveNotes} />
        </div>

        <InvoicePreviewCard
          invoice={currentInvoice}
          customer={customerProfile}
          lines={lines}
          subtotal={subtotal}
          discountAmount={discountAmount}
          vatAmount={vatAmount}
          grandTotal={grandTotal}
          shop={shopInfo}
        />
      </div>

      <div className="hidden print:block">
        <InvoiceReceipt
          invoice={currentInvoice}
          customer={customerProfile}
          lines={lines}
          subtotal={subtotal}
          discountAmount={discountAmount}
          vatAmount={vatAmount}
          grandTotal={grandTotal}
          shop={shopInfo}
        />
      </div>

      <PayDueModal
        isOpen={isPayDueOpen}
        invoice={currentInvoice}
        onClose={() => setIsPayDueOpen(false)}
        onSuccess={handlePayDueSuccess}
      />
    </div>
  );
}
