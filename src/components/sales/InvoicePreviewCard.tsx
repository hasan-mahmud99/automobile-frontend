"use client";

import { Maximize2 } from "lucide-react";
import { useState } from "react";
import Modal from "@/components/common/Modal";
import InvoiceReceipt from "@/components/sales/InvoiceReceipt";
import type { CustomerProfile, SalesInvoice, SalesInvoiceLineItem, ShopInfo } from "@/data/sales";

interface InvoicePreviewCardProps {
  invoice: SalesInvoice;
  customer: CustomerProfile;
  lines: SalesInvoiceLineItem[];
  subtotal: number;
  discountAmount: number;
  vatAmount: number;
  grandTotal: number;
  shop: ShopInfo;
}

export default function InvoicePreviewCard(props: InvoicePreviewCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="flex h-full flex-col rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-slate-900">Invoice Preview</h2>
        <button
          type="button"
          onClick={() => setIsExpanded(true)}
          aria-label="Expand invoice preview"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
        >
          <Maximize2 className="h-4 w-4" strokeWidth={2} />
        </button>
      </div>

      <div className="mt-4">
        <InvoiceReceipt {...props} />
      </div>

      <Modal
        title={`Invoice ${props.invoice.invoiceNo}`}
        isOpen={isExpanded}
        onClose={() => setIsExpanded(false)}
      >
        <InvoiceReceipt {...props} />
      </Modal>
    </div>
  );
}
