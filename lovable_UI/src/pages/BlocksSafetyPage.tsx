import { PageHeader, StatusBadge, TabBar, PremiumButton } from "@/components/ui-shared";
import { Unlock, VolumeX, Shield, ChevronRight } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const blockedUsers = [
  { id: 1, username: "toxic_player", reason: "Hate speech", blockedAt: "Jan 15, 2024", blockedBy: "mod_lisa", avatar: "TP", reports: 12 },
  { id: 2, username: "spam_bot_x", reason: "Spam", blockedAt: "Jan 14, 2024", blockedBy: "system", avatar: "SB", reports: 28 },
  { id: 3, username: "old_troll", reason: "Harassment", blockedAt: "Jan 10, 2024", blockedBy: "admin", avatar: "OT", reports: 8 },
];

const mutedUsers = [
  { id: 1, username: "jake_91", reason: "Minor violation", mutedUntil: "Jan 20, 2024", mutedBy: "mod_lisa", avatar: "J9" },
  { id: 2, username: "rowdy_user", reason: "Spam", mutedUntil: "Jan 18, 2024", mutedBy: "admin", avatar: "RU" },
];

const restrictions = [
  { id: 1, username: "new_user_42", restriction: "Voice disabled", reason: "Pending verification", since: "Jan 12, 2024", avatar: "NU" },
  { id: 2, username: "flagged_acc", restriction: "Media disabled", reason: "Under investigation", since: "Jan 11, 2024", avatar: "FA" },
];

export default function BlocksSafetyPage() {
  const [tab, setTab] = useState("blocked");
  const navigate = useNavigate();

  return (
    <div className="animate-fade-in">
      <PageHeader title="Blocks & Safety" description="Manage blocked users, mutes, and restrictions" />

      <TabBar
        tabs={[
          { key: "blocked", label: "Blocked", count: blockedUsers.length },
          { key: "muted", label: "Muted", count: mutedUsers.length },
          { key: "restrictions", label: "Restrictions", count: restrictions.length },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === "blocked" && (
        <div className="space-y-3">
          {blockedUsers.map((u) => (
            <div key={u.id} className="glass-card-interactive px-6 py-5">
              <div className="flex items-center gap-4">
                <div className="h-11 w-11 rounded-xl bg-destructive/8 flex items-center justify-center text-sm font-bold text-destructive shrink-0">{u.avatar}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-bold cursor-pointer hover:text-primary transition-colors" onClick={() => navigate("/users")}>{u.username}</span>
                    <StatusBadge status={u.reason} variant="danger" dot={false} />
                    <span className="text-[11px] font-bold text-destructive">{u.reports} reports</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="text-2xs text-muted-foreground font-medium">Blocked {u.blockedAt}</span>
                    <span className="text-2xs text-muted-foreground">· by {u.blockedBy}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <PremiumButton variant="default" size="sm" icon={<Unlock className="h-3 w-3" />}>Unblock</PremiumButton>
                  <PremiumButton variant="ghost" size="sm" icon={<ChevronRight className="h-3.5 w-3.5" />} onClick={() => navigate("/users")}>Profile</PremiumButton>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "muted" && (
        <div className="space-y-3">
          {mutedUsers.map((u) => (
            <div key={u.id} className="glass-card-interactive px-6 py-5">
              <div className="flex items-center gap-4">
                <div className="h-11 w-11 rounded-xl bg-warning/8 flex items-center justify-center text-sm font-bold text-warning shrink-0">{u.avatar}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-bold cursor-pointer hover:text-primary transition-colors" onClick={() => navigate("/users")}>{u.username}</span>
                    <StatusBadge status={u.reason} variant="warning" dot={false} />
                  </div>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="text-2xs text-muted-foreground font-medium">Until {u.mutedUntil}</span>
                    <span className="text-2xs text-muted-foreground">· by {u.mutedBy}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <PremiumButton variant="default" size="sm" icon={<VolumeX className="h-3 w-3" />}>Unmute</PremiumButton>
                  <PremiumButton variant="ghost" size="sm" icon={<ChevronRight className="h-3.5 w-3.5" />} onClick={() => navigate("/users")}>Profile</PremiumButton>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "restrictions" && (
        <div className="space-y-3">
          {restrictions.map((r) => (
            <div key={r.id} className="glass-card-interactive px-6 py-5">
              <div className="flex items-center gap-4">
                <div className="h-11 w-11 rounded-xl bg-secondary flex items-center justify-center text-sm font-bold text-muted-foreground shrink-0">{r.avatar}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-bold cursor-pointer hover:text-primary transition-colors" onClick={() => navigate("/users")}>{r.username}</span>
                    <StatusBadge status={r.restriction} variant="muted" dot={false} />
                  </div>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="text-2xs text-muted-foreground font-medium">{r.reason}</span>
                    <span className="text-2xs text-muted-foreground">· Since {r.since}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <PremiumButton variant="primary" size="sm" icon={<Shield className="h-3 w-3" />}>Lift</PremiumButton>
                  <PremiumButton variant="ghost" size="sm" icon={<ChevronRight className="h-3.5 w-3.5" />} onClick={() => navigate("/users")}>Profile</PremiumButton>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
