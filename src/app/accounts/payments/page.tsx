import type { Metadata } from "next";
import AppShell from "@/components/layout/AppShell";
import AccountsWorkspace from "@/components/accounts/AccountsWorkspace";

export const metadata: Metadata = {
  title: "Daily Cash Book | PartsPro",
  description: "View daily counter cash flows, drawer collections, and disbursements.",
};

export default function CashBookPage() {
  return (
    <AppShell
      activeNavId="accounts-payments"
      searchPlaceholder="Search cash book records, vouchers..."
    >
      <AccountsWorkspace initialTab="payments" />
    </AppShell>
  );
}
