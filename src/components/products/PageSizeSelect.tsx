import { ChevronDown } from "lucide-react";
import { productsPerPageOptions } from "@/data/products";

interface PageSizeSelectProps {
  value: number;
  onChange: (value: number) => void;
}

export default function PageSizeSelect({ value, onChange }: PageSizeSelectProps) {
  return (
    <div className="flex items-center gap-2 text-sm text-slate-500">
      <span>Show</span>
      <div className="relative">
        <select
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
          aria-label="Products per page"
          className="appearance-none rounded-lg border border-slate-200 bg-white py-1.5 pl-3 pr-8 text-sm font-medium text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
        >
          {productsPerPageOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
          strokeWidth={2}
        />
      </div>
    </div>
  );
}
