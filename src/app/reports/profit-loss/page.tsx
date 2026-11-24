import type { Metadata } from "next";
import AppShell from "@/components/layout/AppShell";
import ProfitLossWorkspace from "@/components/reports/ProfitLossWorkspace";

export const metadata: Metadata = {
  title: "Profit & Loss Report | PartsPro",
  description: "View financial statement, Cost of Goods Sold (COGS), operating margin and net business profits.",
};

export default function ProfitLossPage() {
  return (
    <AppShell
      activeNavId="reports-profit-loss"
      searchPlaceholder="Search profit loss metrics, revenue..."
    >
      <ProfitLossWorkspace />
    </AppShell>
  );
}
