"use client";

import StatCard from "@/components/common/StatCard";
import { salesStats, type SalesInvoice } from "@/data/sales";
import { formatCurrency } from "@/lib/currency";
import { CircleDollarSign, FileText, ShoppingCart, User } from "lucide-react";

interface SalesStatsRowProps {
  invoices?: SalesInvoice[];
  onTotalSalesClick?: () => void;
  onTotalInvoicesClick?: () => void;
}

export default function SalesStatsRow({
  invoices,
  onTotalSalesClick,
  onTotalInvoicesClick,
}: SalesStatsRowProps) {
  if (!invoices || invoices.length === 0) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" suppressHydrationWarning>
        {salesStats.map((stat) => {
          let href: string | undefined;
          let onClick: (() => void) | undefined;
          let title: string | undefined;

          if (stat.id === "total-sales") {
            onClick = onTotalSalesClick;
            title = "Click to view all sales invoices";
          } else if (stat.id === "total-invoices") {
            onClick = onTotalInvoicesClick;
            title = "Click to view sales invoices";
          } else if (stat.id === "total-customers") {
            href = "/customers";
            title = "Click to view Customer Directory";
          } else if (stat.id === "average-sale-value") {
            href = "/reports/sales";
            title = "Click to view Sales Report & Analytics";
          }

          return (
            <StatCard
              key={stat.id}
              icon={stat.icon}
              iconClassName={stat.iconClassName}
              label={stat.label}
              value={stat.value}
              trend={stat.trend}
              onClick={onClick}
              href={href}
              title={title}
            />
          );
        })}
      </div>
    );
  }

  const totalSales = invoices.reduce((sum, inv) => sum + (Number(inv.totalAmount) || 0), 0);
  const totalInvoices = invoices.length;
  const uniqueCustomers = new Set(invoices.map((inv) => inv.customer).filter(Boolean)).size;
  const avgSale = totalInvoices > 0 ? Math.round(totalSales / totalInvoices) : 0;

  const dynamicStats = [
    {
      id: "total-sales",
      label: "Total Sales",
      value: formatCurrency(totalSales),
      icon: ShoppingCart,
      iconClassName: "bg-emerald-500 text-white",
      trend: { direction: "up" as const, value: "+12%", sentiment: "good" as const },
      onClick: onTotalSalesClick,
      title: "Click to view all sales revenue",
    },
    {
      id: "total-invoices",
      label: "Total Invoices",
      value: totalInvoices.toString(),
      icon: FileText,
      iconClassName: "bg-blue-500 text-white",
      trend: { direction: "up" as const, value: "+8%", sentiment: "good" as const },
      onClick: onTotalInvoicesClick,
      title: "Click to scroll to invoice table",
    },
    {
      id: "total-customers",
      label: "Total Customers",
      value: uniqueCustomers.toString(),
      icon: User,
      iconClassName: "bg-amber-500 text-white",
      trend: { direction: "up" as const, value: "+5%", sentiment: "good" as const },
      href: "/customers",
      title: "Click to view Customer Directory & Receivables",
    },
    {
      id: "average-sale-value",
      label: "Average Sale Value",
      value: formatCurrency(avgSale),
      icon: CircleDollarSign,
      iconClassName: "bg-violet-500 text-white",
      trend: { direction: "up" as const, value: "+10%", sentiment: "good" as const },
      href: "/reports/sales",
      title: "Click to view Sales & Revenue Reports",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" suppressHydrationWarning>
      {dynamicStats.map((stat) => (
        <StatCard
          key={stat.id}
          icon={stat.icon}
          iconClassName={stat.iconClassName}
          label={stat.label}
          value={stat.value}
          trend={stat.trend}
          onClick={stat.onClick}
          href={stat.href}
          title={stat.title}
        />
      ))}
    </div>
  );
}
