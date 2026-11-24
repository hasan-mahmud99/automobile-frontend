import { FileText, X } from "lucide-react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";

interface FormActionsBarProps {
  cancelHref: string;
  onSaveAsDraft?: () => void;
  submitLabel: string;
  submitIcon: LucideIcon;
  onSubmit?: (e?: React.FormEvent) => void;
  isSubmitting?: boolean;
}

export default function FormActionsBar({
  cancelHref,
  onSaveAsDraft,
  submitLabel,
  submitIcon: SubmitIcon,
  onSubmit,
  isSubmitting,
}: FormActionsBarProps) {
  return (
    <div className="flex flex-col-reverse items-stretch justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:flex-row sm:items-center">
      <Link
        href={cancelHref}
        className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 active:scale-95"
      >
        <X className="h-4 w-4" strokeWidth={2} />
        <span>Discard / Cancel</span>
      </Link>

      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        {onSaveAsDraft && (
          <button
            type="button"
            onClick={onSaveAsDraft}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 active:scale-95 cursor-pointer"
          >
            <FileText className="h-4 w-4 text-slate-500" strokeWidth={2} />
            <span>Save as Draft</span>
          </button>
        )}
        <button
          type={onSubmit ? "button" : "submit"}
          onClick={onSubmit}
          disabled={isSubmitting}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm shadow-blue-500/20 transition hover:bg-blue-700 active:scale-95 disabled:opacity-60 cursor-pointer"
        >
          <SubmitIcon className="h-4 w-4" strokeWidth={2} />
          <span>{submitLabel}</span>
        </button>
      </div>
    </div>
  );
}
