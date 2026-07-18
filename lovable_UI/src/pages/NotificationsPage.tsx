import { useState } from "react";
import { Bell, Flag, Shield, Activity, AlertTriangle, Check, Settings } from "lucide-react";
import { useNavigate } from "react-router-dom";

const notifications = [
  { id: 1, type: "report", title: "New report from @user_42", desc: "Harassment report on conversation #2841", time: "2 min ago", read: false },
  { id: 2, type: "system", title: "System health warning", desc: "Message delivery latency increased to 2.1s", time: "15 min ago", read: false },
  { id: 3, type: "moderation", title: "User @spambot blocked", desc: "Auto-blocked due to spam detection", time: "1 hour ago", read: false },
  { id: 4, type: "report", title: "Report #1481 resolved", desc: "Content violation — user warned", time: "2 hours ago", read: true },
  { id: 5, type: "system", title: "All systems operational", desc: "Delivery latency back to normal", time: "3 hours ago", read: true },
  { id: 6, type: "moderation", title: "Bulk mute applied", desc: "3 users muted in conversation #2200", time: "5 hours ago", read: true },
];

const typeConfig: Record<string, { icon: typeof Bell; color: string; bg: string }> = {
  report: { icon: Flag, color: "text-warning", bg: "bg-warning/10" },
  system: { icon: AlertTriangle, color: "text-destructive", bg: "bg-destructive/10" },
  moderation: { icon: Shield, color: "text-primary", bg: "bg-primary/10" },
};

export default function NotificationsPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState(notifications);
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const filtered = filter === "unread" ? items.filter((n) => !n.read) : items;
  const unreadCount = items.filter((n) => !n.read).length;

  const markAllRead = () => setItems(items.map((n) => ({ ...n, read: true })));

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Notifications</h1>
          <p className="text-sm text-muted-foreground mt-1">{unreadCount} unread notifications</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={markAllRead} className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border text-sm font-medium hover:bg-secondary transition-colors">
            <Check className="h-3.5 w-3.5" /> Mark all read
          </button>
          <button onClick={() => navigate("/admin-settings?tab=notifications")} className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border text-sm font-medium hover:bg-secondary transition-colors">
            <Settings className="h-3.5 w-3.5" /> Settings
          </button>
        </div>
      </div>

      <div className="flex gap-1 bg-secondary/50 p-1 rounded-xl w-fit">
        {(["all", "unread"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-[13px] font-medium transition-all ${
              filter === f ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {f === "all" ? "All" : `Unread (${unreadCount})`}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {filtered.map((n) => {
          const config = typeConfig[n.type];
          const Icon = config.icon;
          return (
            <div
              key={n.id}
              onClick={() => setItems(items.map((i) => i.id === n.id ? { ...i, read: true } : i))}
              className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all hover:shadow-sm ${
                n.read ? "bg-card" : "bg-primary/[0.02] border-primary/10"
              }`}
            >
              <div className={`h-9 w-9 rounded-lg ${config.bg} flex items-center justify-center shrink-0 mt-0.5`}>
                <Icon className={`h-4 w-4 ${config.color}`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{n.title}</span>
                  {!n.read && <span className="h-2 w-2 rounded-full bg-primary shrink-0" />}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">{n.desc}</p>
              </div>
              <span className="text-xs text-muted-foreground shrink-0">{n.time}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
