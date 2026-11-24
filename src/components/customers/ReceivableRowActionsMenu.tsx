"use client";

import { FileText, MoreVertical, Scale } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface ReceivableRowActionsMenuProps {
  customerName: string;
  onViewInvoices: () => void;
  onAdjustBalance?: () => void;
}

export default function ReceivableRowActionsMenu({
  customerName,
  onViewInvoices,
  onAdjustBalance,
}: ReceivableRowActionsMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((value) => !value)}
        aria-label={`More actions for ${customerName}`}
        aria-expanded={isOpen}
        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
      >
        <MoreVertical className="h-4 w-4" strokeWidth={2} />
      </button>

      {isOpen && (
        <div className="absolute right-0 z-20 mt-2 w-56 overflow-hidden rounded-xl border border-slate-100 bg-white py-1.5 shadow-lg">
          <button
            type="button"
            onClick={() => {
              onViewInvoices();
              setIsOpen(false);
            }}
            className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
          >
            <FileText className="h-4 w-4 text-slate-400" strokeWidth={2} />
            View Invoices
          </button>
          {onAdjustBalance && (
            <button
              type="button"
              onClick={() => {
                onAdjustBalance();
                setIsOpen(false);
              }}
              className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-xs font-medium text-amber-700 hover:bg-amber-50 cursor-pointer border-t border-slate-100"
            >
              <Scale className="h-4 w-4 text-amber-500" strokeWidth={2} />
              Adjust Balance / Opening Due
            </button>
          )}
        </div>
      )}
    </div>
  );
}
