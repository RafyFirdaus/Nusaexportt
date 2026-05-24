import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Settings — Eksra AI",
  description: "Account and application settings.",
};

export default function SettingsPage() {
  return (
    <div className="p-6 lg:p-8 space-y-4">
      <h1 className="text-h2">Settings</h1>
      <p className="text-body-sm text-muted-foreground">
        Account and application settings.
      </p>
    </div>
  );
}
