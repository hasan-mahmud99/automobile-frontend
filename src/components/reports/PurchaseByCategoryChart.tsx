"use client";

import { useEffect, useState } from "react";
import { Cell, Pie, PieChart } from "recharts";
import PanelCard from "@/components/common/PanelCard";
import { purchaseByCategory, totalPurchase } from "@/data/purchaseReports";
import { formatCurrency } from "@/lib/currency";

export default function PurchaseByCategoryChart() {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  return (
    <PanelCard title="Purchase by Category" className="min-w-0 overflow-hidden">
      <div className="flex flex-col items-center gap-5">
        <div className="relative h-44 w-44 shrink-0 flex items-center justify-center mx-auto">
          {isMounted ? (
            <PieChart width={176} height={176}>
              <Pie
                data={purchaseByCategory}
                dataKey="value"
                nameKey="category"
                cx={88}
                cy={88}
                innerRadius={54}
                outerRadius={80}
                paddingAngle={2}
                stroke="none"
              >
                {purchaseByCategory.map((entry) => (
                  <Cell key={entry.category} fill={entry.colorHex} />
                ))}
              </Pie>
            </PieChart>
          ) : (
            <div className="h-40 w-40 rounded-full border-4 border-slate-100 border-dashed animate-pulse" />
          )}

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <p className="text-base font-bold text-slate-900">{formatCurrency(totalPurchase)}</p>
            <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Total Purchase</p>
          </div>
        </div>

        <ul className="w-full divide-y divide-slate-100 border-t border-slate-100 pt-2">
          {purchaseByCategory.map((entry) => (
            <li key={entry.category} className="flex items-center justify-between gap-2 py-2 text-xs">
              <span className="flex items-center gap-2 text-slate-700 min-w-0">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: entry.colorHex }} />
                <span className="truncate font-medium">{entry.category}</span>
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-500">
                  {entry.percentage}%
                </span>
                <span className="font-bold text-slate-900 font-mono">
                  {formatCurrency(entry.value)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </PanelCard>
  );
}
