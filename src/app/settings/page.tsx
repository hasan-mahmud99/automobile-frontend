import type { Metadata } from "next";
import AppShell from "@/components/layout/AppShell";
import SettingsWorkspace from "@/components/settings/SettingsWorkspace";

export const metadata: Metadata = {
  title: "Settings | PartsPro",
  description: "Configure store profile, POS receipts, tax rules, currency and system preferences.",
};

export default function SettingsPage() {
  return (
    <AppShell
      activeNavId="settings"
      searchPlaceholder="Search system settings..."
    >
      <SettingsWorkspace />
    </AppShell>
  );
}
