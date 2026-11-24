import type { Metadata } from "next";
import AppShell from "@/components/layout/AppShell";
import DashboardWorkspace from "@/components/dashboard/DashboardWorkspace";

export const metadata: Metadata = {
  title: "Dashboard | PartsPro",
  description: "Monitor sales, purchases, stock and overall performance for your parts business.",
};

export default function DashboardPage() {
  return (
    <AppShell activeNavId="dashboard">
      <DashboardWorkspace />
    </AppShell>
  );
}
