"use client";

import StatCard from "@/components/common/StatCard";
import type { PrimaryStat } from "@/data/dashboard";

export default function PrimaryStatCard({
  stat,
  comparisonLabel = "vs yesterday",
  onClick,
  href,
  title,
}: {
  stat: PrimaryStat;
  comparisonLabel?: string;
  onClick?: () => void;
  href?: string;
  title?: string;
}) {
  return (
    <StatCard
      icon={stat.icon}
      iconClassName={stat.iconClassName}
      label={stat.label}
      value={stat.value}
      trend={stat.trend}
      comparisonLabel={comparisonLabel}
      onClick={onClick}
      href={href}
      title={title}
    />
  );
}
