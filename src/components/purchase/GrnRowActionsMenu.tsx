"use client";

import { Ban, FileDown, MoreVertical } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface GrnRowActionsMenuProps {
  grnNo: string;
  canCancel: boolean;
  onDownload: () => void;
  onCancel: () => void;
}

export default function GrnRowActionsMenu({ grnNo, canCancel, onDownload, onCancel }: GrnRowActionsMenuProps) {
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
        title={`More actions for ${grnNo}`}
        aria-label={`More actions for ${grnNo}`}
        aria-expanded={isOpen}
        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 active:scale-95 cursor-pointer"
      >
        <MoreVertical className="h-4 w-4" strokeWidth={2} />
      </button>

      {isOpen && (
        <div className="absolute right-0 z-30 mt-2 w-48 overflow-hidden rounded-xl border border-slate-100 bg-white py-1.5 shadow-xl animate-in zoom-in-95 duration-100">
          <button
            type="button"
            onClick={() => {
              onDownload();
              setIsOpen(false);
            }}
            className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-xs font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
          >
            <FileDown className="h-4 w-4 text-slate-500" strokeWidth={2} />
            Download PDF
          </button>
          {canCancel && (
            <button
              type="button"
              onClick={() => {
                onCancel();
                setIsOpen(false);
              }}
              className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-xs font-semibold text-rose-600 transition hover:bg-rose-50 cursor-pointer"
            >
              <Ban className="h-4 w-4" strokeWidth={2} />
              Cancel GRN
            </button>
          )}
        </div>
      )}
    </div>
  );
}
