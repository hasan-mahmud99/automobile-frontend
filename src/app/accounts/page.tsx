import type { Metadata } from "next";
import AppShell from "@/components/layout/AppShell";
import AccountsWorkspace from "@/components/accounts/AccountsWorkspace";

export const metadata: Metadata = {
  title: "Accounts Overview | PartsPro",
  description: "Monitor liquid cash registers, bank balances, receivables, payables and cashflow.",
};

export default function AccountsPage() {
  return (
    <AppShell
      activeNavId="accounts-overview"
      searchPlaceholder="Search accounts, cash transactions..."
    >
      <AccountsWorkspace initialTab="overview" />
    </AppShell>
  );
}
