"use client";

import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import PanelCard from "@/components/common/PanelCard";
import { movementByType, totalMovementUnits, type MovementTypeShare } from "@/data/inventoryReports";
import { formatNumber } from "@/lib/currency";

interface StockMovementByTypeChartProps {
  customBreakdown?: MovementTypeShare[];
  customTotalUnits?: number;
}

export default function StockMovementByTypeChart({
  customBreakdown,
  customTotalUnits,
}: StockMovementByTypeChartProps) {
  const data = customBreakdown && customBreakdown.length > 0 ? customBreakdown : movementByType;
  const totalUnits = customTotalUnits !== undefined ? customTotalUnits : totalMovementUnits;

  return (
    <PanelCard title="Stock Movement by Type" className="min-w-0 overflow-hidden">
      <div className="flex flex-col items-center gap-5">
        <div className="relative h-44 w-44 shrink-0 flex items-center justify-center mx-auto">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="units"
                nameKey="type"
                cx="50%"
                cy="50%"
                innerRadius={54}
                outerRadius={80}
                paddingAngle={2}
                stroke="none"
              >
                {data.map((entry) => (
                  <Cell key={entry.type} fill={entry.colorHex} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <p className="text-xl font-bold text-slate-900">{formatNumber(totalUnits)}</p>
            <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Total Units</p>
          </div>
        </div>

        <ul className="w-full divide-y divide-slate-100 border-t border-slate-100 pt-2">
          {data.map((entry) => (
            <li key={entry.type} className="flex items-center justify-between gap-2 py-2 text-xs">
              <span className="flex items-center gap-2 text-slate-700 min-w-0">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: entry.colorHex }} />
                <span className="truncate font-medium">{entry.type}</span>
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-500">
                  {entry.percentage}%
                </span>
                <span className="font-bold text-slate-900 font-mono">
                  {formatNumber(entry.units)} pcs
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </PanelCard>
  );
}
