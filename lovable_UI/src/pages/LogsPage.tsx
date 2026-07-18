import { PageHeader } from "@/components/ui-shared";

export default function LogsPage() {
  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader title="Logs" description="View system logs, audit trails and API activity" />
      <div className="rounded-xl border bg-card p-12 text-center">
        <p className="text-muted-foreground text-sm">Log viewer coming soon. Search and filter API logs, audit events, and error traces.</p>
      </div>
    </div>
  );
}
