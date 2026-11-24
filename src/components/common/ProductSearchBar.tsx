import { ScanLine, Search, X } from "lucide-react";
import type { RefObject } from "react";

interface ProductSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onScanClick: () => void;
  placeholder?: string;
  inputRef?: RefObject<HTMLInputElement | null>;
  onFocus?: () => void;
  onBlur?: () => void;
  onClear?: () => void;
  onKeyDown?: (event: React.KeyboardEvent<HTMLInputElement>) => void;
  autoFocus?: boolean;
}

export default function ProductSearchBar({
  value,
  onChange,
  onScanClick,
  placeholder = "Search product by name, code or brand...",
  inputRef,
  onFocus,
  onBlur,
  onClear,
  onKeyDown,
  autoFocus,
}: ProductSearchBarProps) {
  function handleClear() {
    onChange("");
    if (onClear) onClear();
    inputRef?.current?.focus();
  }

  return (
    <div className="flex items-center gap-3">
      <div className="relative flex-1">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          strokeWidth={2}
        />
        <input
          ref={inputRef}
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onFocus={onFocus}
          onBlur={onBlur}
          onKeyDown={onKeyDown}
          autoFocus={autoFocus}
          placeholder={placeholder}
          aria-label={placeholder}
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-9 text-sm text-slate-800 placeholder:text-slate-400 shadow-sm transition focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
        />

        {value && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-3.5 w-3.5" strokeWidth={2.5} />
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={onScanClick}
        aria-label="Scan barcode"
        title="Scan barcode or enter code"
        className="group relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600"
      >
        <ScanLine className="h-5 w-5 transition group-hover:scale-110" strokeWidth={2} />
      </button>
    </div>
  );
}
