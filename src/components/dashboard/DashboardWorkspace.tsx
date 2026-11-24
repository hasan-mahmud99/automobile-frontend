"use client";

import { useEffect, useState } from "react";
import DashboardPageHeader, {
  type DashboardPeriod,
} from "@/components/dashboard/DashboardPageHeader";
import StatsOverview from "@/components/dashboard/StatsOverview";
import SalesPurchaseChart from "@/components/dashboard/SalesPurchaseChart";
import CategoryStockChart from "@/components/dashboard/CategoryStockChart";
import RecentSalesTable from "@/components/dashboard/RecentSalesTable";
import RecentPurchasesTable from "@/components/dashboard/RecentPurchasesTable";
import { getCurrentUser, hasPermission, type UserAccount } from "@/lib/auth";

export default function DashboardWorkspace() {
  const [period, setPeriod] = useState<DashboardPeriod>("Today");
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);

  useEffect(() => {
    setCurrentUser(getCurrentUser());

    function handleUserChanged(e: Event) {
      const customEvent = e as CustomEvent<UserAccount>;
      setCurrentUser(customEvent.detail || getCurrentUser());
    }

    window.addEventListener("auth:userChanged", handleUserChanged);
    return () => {
      window.removeEventListener("auth:userChanged", handleUserChanged);
    };
  }, []);

  const canViewPurchases = !currentUser || hasPermission(currentUser, "purchase.view");
  const canViewSales = !currentUser || hasPermission(currentUser, "sales.view");

  return (
    <div className="flex flex-col gap-6">
      <DashboardPageHeader period={period} onPeriodChange={setPeriod} />
      <StatsOverview period={period} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <SalesPurchaseChart />
        <CategoryStockChart />
      </div>

      <div className={`grid grid-cols-1 gap-6 ${canViewPurchases && canViewSales ? "xl:grid-cols-2" : "xl:grid-cols-1"}`}>
        {canViewSales && <RecentSalesTable />}
        {canViewPurchases && <RecentPurchasesTable />}
      </div>
    </div>
  );
}
