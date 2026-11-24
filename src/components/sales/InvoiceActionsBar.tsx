import { Check, Download, Pencil, Printer, Share2, X } from "lucide-react";

interface InvoiceActionsBarProps {
  isEditing: boolean;
  onPrint: () => void;
  onDownloadPdf: () => void;
  onShare: () => void;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  onSaveEdit: () => void;
}

export default function InvoiceActionsBar({
  isEditing,
  onPrint,
  onDownloadPdf,
  onShare,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
}: InvoiceActionsBarProps) {
  if (isEditing) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onCancelEdit}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
        >
          <X className="h-4 w-4" strokeWidth={2.25} />
          Cancel
        </button>
        <button
          type="button"
          onClick={onSaveEdit}
          className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-emerald-200 transition hover:bg-emerald-700"
        >
          <Check className="h-4 w-4" strokeWidth={2.25} />
          Save Changes
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={onPrint}
        className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
      >
        <Printer className="h-4 w-4" strokeWidth={2} />
        Print
      </button>
      <button
        type="button"
        onClick={onDownloadPdf}
        className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
      >
        <Download className="h-4 w-4" strokeWidth={2} />
        Download PDF
      </button>
      <button
        type="button"
        onClick={onShare}
        className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
      >
        <Share2 className="h-4 w-4" strokeWidth={2} />
        Share
      </button>
      <button
        type="button"
        onClick={onStartEdit}
        className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700"
      >
        <Pencil className="h-4 w-4" strokeWidth={2.25} />
        Edit
      </button>
    </div>
  );
}
