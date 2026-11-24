import { ChevronDown } from "lucide-react";

interface PeriodSelectProps {
  options: string[];
  defaultValue?: string;
  value?: string;
  onChange?: (value: string) => void;
  label: string;
}

export default function PeriodSelect({
  options,
  defaultValue,
  value,
  onChange,
  label,
}: PeriodSelectProps) {
  return (
    <div className="relative shrink-0">
      <select
        defaultValue={defaultValue}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        aria-label={label}
        className="appearance-none rounded-lg border border-slate-200 bg-white py-1.5 pl-3 pr-8 text-sm font-medium text-slate-600 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer hover:border-slate-300 transition"
      >
        {options.map((option) => (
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
  );
}
