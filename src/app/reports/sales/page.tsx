import type { Metadata } from "next";
import AppShell from "@/components/layout/AppShell";
import SalesReportWorkspace from "@/components/reports/SalesReportWorkspace";

export const metadata: Metadata = {
  title: "Sales Report | PartsPro",
  description: "View and analyze your sales performance with detailed reports and insights.",
};

export default function SalesReportPage() {
  return (
    <AppShell activeNavId="reports-sales">
      <SalesReportWorkspace />
    </AppShell>
  );
}
