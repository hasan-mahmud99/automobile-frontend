import type { Metadata } from "next";
import AppShell from "@/components/layout/AppShell";
import AccountsWorkspace from "@/components/accounts/AccountsWorkspace";

export const metadata: Metadata = {
  title: "General Accounts Ledger | PartsPro",
  description: "View comprehensive double-entry accounting transactions and cash activity.",
};

export default function AccountsLedgerPage() {
  return (
    <AppShell
      activeNavId="accounts-ledger"
      searchPlaceholder="Search ledger accounts, entries..."
    >
      <AccountsWorkspace initialTab="ledger" />
    </AppShell>
  );
}
