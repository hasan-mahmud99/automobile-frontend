"use client";

import { Columns3 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export interface ColumnOption {
  id: string;
  label: string;
}

interface ColumnsMenuProps {
  options: ColumnOption[];
  visibleIds: Set<string>;
  onToggle: (id: string) => void;
}

export default function ColumnsMenu({ options, visibleIds, onToggle }: ColumnsMenuProps) {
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
        aria-expanded={isOpen}
        className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
      >
        <Columns3 className="h-4 w-4" strokeWidth={2} />
        Columns
      </button>

      {isOpen && (
        <div className="absolute right-0 z-20 mt-2 w-52 overflow-hidden rounded-xl border border-slate-100 bg-white py-1.5 shadow-lg">
          {options.map((option) => (
            <label
              key={option.id}
              className="flex w-full cursor-pointer items-center gap-2.5 px-4 py-2.5 text-left text-sm text-slate-600 hover:bg-slate-50"
            >
              <input
                type="checkbox"
                checked={visibleIds.has(option.id)}
                onChange={() => onToggle(option.id)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-2 focus:ring-blue-200"
              />
              {option.label}
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
