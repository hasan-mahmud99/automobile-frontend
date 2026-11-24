"use client";

import { MoreVertical, Pencil, Power, PowerOff, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface RowActionsMenuProps {
  itemName: string;
  isActive: boolean;
  onToggleActive: () => void;
  onDelete: () => void;
  onEdit?: () => void;
}

export default function RowActionsMenu({ itemName, isActive, onToggleActive, onDelete, onEdit }: RowActionsMenuProps) {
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
        aria-label={`More actions for ${itemName}`}
        aria-expanded={isOpen}
        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
      >
        <MoreVertical className="h-4 w-4" strokeWidth={2} />
      </button>

      {isOpen && (
        <div className="absolute right-0 z-20 mt-2 w-44 overflow-hidden rounded-xl border border-slate-100 bg-white py-1.5 shadow-lg">
          {onEdit && (
            <button
              type="button"
              onClick={() => {
                onEdit();
                setIsOpen(false);
              }}
              className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            >
              <Pencil className="h-4 w-4 text-slate-400" strokeWidth={2} />
              Edit
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              onToggleActive();
              setIsOpen(false);
            }}
            className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          >
            {isActive ? (
              <PowerOff className="h-4 w-4 text-slate-400" strokeWidth={2} />
            ) : (
              <Power className="h-4 w-4 text-slate-400" strokeWidth={2} />
            )}
            {isActive ? "Deactivate" : "Activate"}
          </button>
          <button
            type="button"
            onClick={() => {
              onDelete();
              setIsOpen(false);
            }}
            className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" strokeWidth={2} />
            Delete
          </button>
        </div>
      )}
    </div>
  );
}
