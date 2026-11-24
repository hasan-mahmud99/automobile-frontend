import type { Metadata } from "next";
import AppShell from "@/components/layout/AppShell";
import PurchaseReportWorkspace from "@/components/reports/PurchaseReportWorkspace";

export const metadata: Metadata = {
  title: "Purchase Report | PartsPro",
  description: "View and analyze your purchase performance with detailed reports and insights.",
};

export default function PurchaseReportPage() {
  return (
    <AppShell activeNavId="reports-purchase">
      <PurchaseReportWorkspace />
    </AppShell>
  );
}
