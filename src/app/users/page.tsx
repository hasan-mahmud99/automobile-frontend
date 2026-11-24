import type { Metadata } from "next";
import AppShell from "@/components/layout/AppShell";
import UsersWorkspace from "@/components/users/UsersWorkspace";

export const metadata: Metadata = {
  title: "Users & Roles | PartsPro",
  description: "Manage system team members, assign operational roles, and configure permission levels.",
};

export default function UsersPage() {
  return (
    <AppShell
      activeNavId="users"
      searchPlaceholder="Search users, email, roles..."
    >
      <UsersWorkspace />
    </AppShell>
  );
}
