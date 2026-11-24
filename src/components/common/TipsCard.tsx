import { Info } from "lucide-react";

interface TipsCardProps {
  title: string;
  tips: string[];
}

export default function TipsCard({ title, tips }: TipsCardProps) {
  return (
    <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-5 shadow-sm sm:p-6">
      <div className="flex items-center gap-2.5">
        <Info className="h-5 w-5 text-blue-600" strokeWidth={2} />
        <h2 className="text-base font-bold text-slate-900">{title}</h2>
      </div>

      <ul className="mt-3 space-y-2 text-sm text-slate-600">
        {tips.map((tip) => (
          <li key={tip} className="flex gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400" />
            {tip}
          </li>
        ))}
      </ul>
    </div>
  );
}
