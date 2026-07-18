import { PageHeader } from "@/components/ui-shared";

export default function BillingPage() {
  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader title="Billing" description="Manage your subscription, invoices and payment methods" />
      <div className="rounded-xl border bg-card p-12 text-center">
        <p className="text-muted-foreground text-sm">Billing management coming soon. View invoices, manage plans, and update payment methods.</p>
      </div>
    </div>
  );
}
