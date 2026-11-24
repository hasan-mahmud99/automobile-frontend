"use client";

import { useEffect, useMemo, useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import PanelCard from "@/components/common/PanelCard";
import ViewAllLink from "@/components/common/ViewAllLink";
import { stockCategories as defaultCategories } from "@/data/dashboard";
import { initialProducts, loadStoredProducts, type Product } from "@/data/products";
import { formatNumber } from "@/lib/currency";

export default function CategoryStockChart() {
  const [products, setProducts] = useState<Product[]>(initialProducts);

  useEffect(() => {
    const loaded = loadStoredProducts();
    if (loaded && loaded.length > 0) {
      setProducts(loaded);
    }
  }, []);

  const totalCount = products.length > 0 ? products.length : 1250;

  const categoriesData = useMemo(() => {
    if (products.length === 0) return defaultCategories;

    const countMap: Record<string, number> = {};
    for (const p of products) {
      const cat = p.category || "Accessories";
      countMap[cat] = (countMap[cat] || 0) + 1;
    }

    const total = products.length;

    return defaultCategories.map((cat) => {
      const count = countMap[cat.label] || 0;
      const percentage = total > 0 ? Math.round((count / total) * 100) : cat.percentage;
      return {
        ...cat,
        percentage: percentage > 0 ? percentage : cat.percentage,
      };
    });
  }, [products]);

  return (
    <PanelCard title="Category Wise Stock" action={<ViewAllLink href="/products" />}>
      <div className="relative mx-auto h-44 w-44">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip
              formatter={(val) => [`${val}%`, "Share"]}
              contentStyle={{ borderRadius: "12px", border: "1px solid #e2e8f0", fontSize: "12px" }}
            />
            <Pie
              data={categoriesData}
              dataKey="percentage"
              nameKey="label"
              innerRadius={54}
              outerRadius={78}
              paddingAngle={2}
              stroke="none"
            >
              {categoriesData.map((entry) => (
                <Cell key={entry.id} fill={entry.colorHex} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <p className="text-lg font-bold text-slate-900">{formatNumber(totalCount)}</p>
          <p className="text-xs text-slate-400">Products</p>
        </div>
      </div>

      <ul className="mt-5 space-y-2">
        {categoriesData.map((entry) => (
          <li key={entry.id} className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 text-slate-600">
              <span className={`h-2.5 w-2.5 rounded-full ${entry.colorClassName}`} />
              {entry.label}
            </span>
            <span className="font-semibold text-slate-900">{entry.percentage}%</span>
          </li>
        ))}
      </ul>
    </PanelCard>
  );
}
