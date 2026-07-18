import { PageHeader, KPICard, SectionCard } from "@/components/ui-shared";
import { Activity, Users, CheckCircle, Wifi, AlertTriangle, XCircle } from "lucide-react";

const logEntries = [
  { time: "14:32:01", event: "WebSocket connection established", source: "ws-gateway", level: "info" },
  { time: "14:31:58", event: "Message delivered to user alex_chen", source: "msg-service", level: "info" },
  { time: "14:31:45", event: "Voice message upload completed (245KB)", source: "media-service", level: "info" },
  { time: "14:31:30", event: "Push notification failed: token expired", source: "push-service", level: "warning" },
  { time: "14:31:15", event: "Rate limit triggered for user spam_bot_x", source: "rate-limiter", level: "warning" },
  { time: "14:30:55", event: "Connection dropped: timeout", source: "ws-gateway", level: "error" },
  { time: "14:30:40", event: "Message queue processing: 142 pending", source: "msg-queue", level: "info" },
  { time: "14:30:22", event: "Auto-moderation: message flagged", source: "mod-service", level: "warning" },
];

const services = [
  { name: "WebSocket Gateway", status: "healthy", uptime: "99.99%", latency: "12ms" },
  { name: "Message Queue", status: "healthy", uptime: "99.98%", latency: "8ms" },
  { name: "Media Storage", status: "healthy", uptime: "99.95%", latency: "45ms" },
  { name: "Push Notifications", status: "delayed", uptime: "98.50%", latency: "230ms" },
];

export default function RealtimeStatusPage() {
  return (
    <div className="animate-fade-in space-y-8">
      <PageHeader title="Realtime Status" description="System health and live monitoring" />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <KPICard title="Connection Status" value="Online" icon={<Wifi className="h-4.5 w-4.5" />} change="99.9% uptime" changeType="up" />
        <KPICard title="Delivery Success" value="99.7%" icon={<CheckCircle className="h-4.5 w-4.5" />} change="0.3% failed" changeType="up" />
        <KPICard title="Active Connections" value="2,847" icon={<Users className="h-4.5 w-4.5" />} change="+128 last hour" changeType="up" />
        <KPICard title="Avg Latency" value="42ms" icon={<Activity className="h-4.5 w-4.5" />} change="Normal" changeType="up" />
      </div>

      {/* Service Status */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        {services.map((s) => (
          <div key={s.name} className="glass-card-interactive p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className={`h-3 w-3 rounded-full ${s.status === "healthy" ? "bg-success" : s.status === "delayed" ? "bg-warning animate-pulse" : "bg-destructive"}`} />
              <div className="text-sm font-bold">{s.name}</div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-secondary/60 rounded-xl p-3">
                <div className="text-2xs text-muted-foreground font-bold uppercase tracking-wider">Uptime</div>
                <div className="text-sm font-bold mt-1">{s.uptime}</div>
              </div>
              <div className="bg-secondary/60 rounded-xl p-3">
                <div className="text-2xs text-muted-foreground font-bold uppercase tracking-wider">Latency</div>
                <div className="text-sm font-bold mt-1">{s.latency}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Log stream */}
      <SectionCard
        title="Live Log Stream"
        action={
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-success animate-pulse" />
            <span className="text-xs text-success font-semibold">Live · {logEntries.length} entries</span>
          </div>
        }
      >
        <div className="font-mono text-xs">
          {logEntries.map((l, i) => (
            <div key={i} className="px-6 py-3 flex items-start gap-5 hover:bg-secondary/40 transition-all border-b border-border/40 last:border-0">
              <span className="text-muted-foreground shrink-0 w-16 font-medium">{l.time}</span>
              <span className={`shrink-0 w-16 font-bold ${
                l.level === "error" ? "text-destructive" : l.level === "warning" ? "text-warning" : "text-muted-foreground"
              }`}>
                {l.level === "error" && <XCircle className="h-3 w-3 inline mr-1" />}
                {l.level === "warning" && <AlertTriangle className="h-3 w-3 inline mr-1" />}
                {l.level.toUpperCase()}
              </span>
              <span className="text-primary/50 shrink-0 font-medium">[{l.source}]</span>
              <span className="text-foreground font-medium">{l.event}</span>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
