import { Shield } from "lucide-react";

export interface StatusOption<T extends string> {
  value: T;
  badgeLabel: string;
  badgeClassName: string;
}

interface StatusOptionsCardProps<T extends string> {
  title: string;
  fieldLabel: string;
  options: StatusOption<T>[];
  selected: T;
  onChange: (value: T) => void;
}

export default function StatusOptionsCard<T extends string>({
  title,
  fieldLabel,
  options,
  selected,
  onChange,
}: StatusOptionsCardProps<T>) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center gap-2.5">
        <Shield className="h-5 w-5 text-slate-700" strokeWidth={2} />
        <h2 className="text-base font-bold text-slate-900">{title}</h2>
      </div>

      <p className="mt-3 text-sm font-semibold text-slate-800">{fieldLabel}</p>
      <div className="mt-2 flex flex-col gap-3">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex cursor-pointer flex-wrap items-center gap-3 rounded-xl border border-transparent p-1.5 transition hover:bg-slate-50"
          >
            <input
              type="radio"
              name={fieldLabel}
              value={option.value}
              checked={selected === option.value}
              onChange={() => onChange(option.value)}
              className="h-4 w-4 border-slate-300 text-blue-600 focus:ring-2 focus:ring-blue-200"
            />
            <span className="text-sm font-medium text-slate-700">{option.value}</span>
            <span className={`ml-auto inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${option.badgeClassName}`}>
              {option.badgeLabel}
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}
