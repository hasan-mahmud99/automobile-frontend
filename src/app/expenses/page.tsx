import type { Metadata } from "next";
import AppShell from "@/components/layout/AppShell";
import ExpensesWorkspace from "@/components/expenses/ExpensesWorkspace";

export const metadata: Metadata = {
  title: "Expenses | PartsPro",
  description: "Track and manage shop operational overhead, utilities, rent and miscellaneous expenses.",
};

export default function ExpensesPage() {
  return (
    <AppShell
      activeNavId="expenses"
      searchPlaceholder="Search expense vouchers, categories..."
    >
      <ExpensesWorkspace />
    </AppShell>
  );
}
