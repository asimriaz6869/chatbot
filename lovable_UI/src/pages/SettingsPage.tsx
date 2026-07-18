import { PageHeader } from "@/components/ui-shared";

export default function SettingsPage() {
  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader title="Settings" description="Global platform settings and account configuration" />
      <div className="rounded-xl border bg-card p-12 text-center">
        <p className="text-muted-foreground text-sm">Platform settings coming soon. Configure account preferences, security, and integrations.</p>
      </div>
    </div>
  );
}
