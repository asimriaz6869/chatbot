import { useState } from "react";
import { PageHeader, StatusBadge, TabBar, PremiumButton } from "@/components/ui-shared";
import { X, AlertTriangle, Trash2, VolumeX, Shield, MessageSquare, Image, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

const tabs = [
  { key: "pending", label: "Pending", count: 2 },
  { key: "under review", label: "Under Review", count: 2 },
  { key: "resolved", label: "Resolved", count: 1 },
];

const mockReports = [
  { id: 1, reporter: "sarah_m", reported: "jake_91", reason: "Harassment", content: "Sending threatening messages repeatedly", status: "pending" as const, time: "2m ago", avatar: "J9", mediaAttached: true, conversationSnippet: "I swear if you don't..." },
  { id: 2, reporter: "new_user_42", reported: "toxic_player", reason: "Hate speech", content: "Using slurs and offensive language in chat", status: "pending" as const, time: "15m ago", avatar: "TP", mediaAttached: false, conversationSnippet: "[Filtered content]" },
  { id: 3, reporter: "emma_w", reported: "spam_bot_x", reason: "Spam", content: "Flooding chat with promotional links", status: "under review" as const, time: "1h ago", avatar: "SB", mediaAttached: false, conversationSnippet: "Check out this amazing deal at..." },
  { id: 4, reporter: "alex_chen", reported: "jake_91", reason: "Impersonation", content: "Pretending to be a moderator", status: "under review" as const, time: "3h ago", avatar: "J9", mediaAttached: true, conversationSnippet: "I'm a mod, you need to..." },
  { id: 5, reporter: "mod_lisa", reported: "old_troll", reason: "Inappropriate content", content: "Sharing NSFW images", status: "resolved" as const, time: "1d ago", avatar: "OT", mediaAttached: true, conversationSnippet: "[Image removed]" },
];

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState("pending");
  const [selected, setSelected] = useState<typeof mockReports[0] | null>(null);
  const navigate = useNavigate();

  const filtered = mockReports.filter((r) => r.status === activeTab);

  return (
    <div className="animate-fade-in">
      <PageHeader title="Reports" description="Review and handle user reports" />

      <TabBar tabs={tabs} active={activeTab} onChange={(k) => { setActiveTab(k); setSelected(null); }} />

      <div className="flex gap-6">
        {/* List */}
        <div className="flex-1 space-y-3">
          {filtered.map((r) => (
            <div
              key={r.id}
              className={`glass-card-interactive px-6 py-5 ${selected?.id === r.id ? "!border-primary/25 !bg-primary/[0.02] !shadow-glow" : ""}`}
              onClick={() => setSelected(r)}
            >
              <div className="flex items-center gap-4">
                <div className="h-11 w-11 rounded-xl bg-destructive/8 flex items-center justify-center text-sm font-bold text-destructive shrink-0">
                  {r.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-bold">{r.reported}</span>
                    <StatusBadge status={r.reason} variant={r.reason === "Harassment" || r.reason === "Hate speech" ? "danger" : "warning"} dot={false} />
                    {r.mediaAttached && (
                      <span className="text-2xs text-muted-foreground flex items-center gap-1 font-medium"><Image className="h-3 w-3" /> Media</span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-1 truncate">{r.content}</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="text-2xs text-muted-foreground font-medium">by {r.reporter}</span>
                    <span className="text-2xs text-muted-foreground">· {r.time}</span>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground/30 shrink-0" />
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-20 text-sm text-muted-foreground font-medium">No {activeTab} reports</div>
          )}
        </div>

        {/* Detail */}
        {selected && (
          <div className="w-[420px] glass-card-elevated animate-slide-in-right shrink-0 self-start sticky top-[76px] overflow-hidden">
            <div className="relative">
              <div className="h-12 bg-gradient-to-r from-destructive/8 via-destructive/3 to-transparent" />
              <div className="px-6 pb-5 -mt-2">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Report Details</h3>
                  <button onClick={() => setSelected(null)} className="h-8 w-8 rounded-xl hover:bg-secondary flex items-center justify-center transition-colors"><X className="h-4 w-4" /></button>
                </div>
                <div className="flex items-center gap-4">
                  <div className="h-14 w-14 rounded-2xl bg-destructive/8 flex items-center justify-center text-base font-bold text-destructive border-2 border-card shadow-lg">
                    {selected.avatar}
                  </div>
                  <div>
                    <div className="font-bold text-lg cursor-pointer hover:text-primary transition-colors" onClick={() => navigate("/users")}>{selected.reported}</div>
                    <StatusBadge status={selected.reason} variant={selected.reason === "Harassment" || selected.reason === "Hate speech" ? "danger" : "warning"} />
                  </div>
                </div>
              </div>
            </div>

            <div className="px-6 pb-6 space-y-5 max-h-[500px] overflow-y-auto">
              <div className="space-y-3 text-sm">
                <div className="flex justify-between items-center py-2.5 border-b">
                  <span className="text-muted-foreground font-medium">Reporter</span>
                  <span className="font-semibold cursor-pointer hover:text-primary transition-colors" onClick={() => navigate("/users")}>{selected.reporter}</span>
                </div>
                <div className="flex justify-between items-center py-2.5">
                  <span className="text-muted-foreground font-medium">Time</span>
                  <span className="font-medium">{selected.time}</span>
                </div>
              </div>

              <div>
                <span className="section-header">Report Content</span>
                <div className="mt-2.5 p-4 bg-secondary/60 rounded-xl text-sm font-medium leading-relaxed">{selected.content}</div>
              </div>

              <div>
                <span className="section-header">Conversation Snippet</span>
                <div className="mt-2.5 p-4 bg-secondary/60 rounded-xl text-sm italic text-muted-foreground cursor-pointer hover:bg-secondary/80 transition-all" onClick={() => navigate("/conversations")}>
                  "{selected.conversationSnippet}"
                  <span className="block text-2xs text-primary mt-2 not-italic font-bold">View full conversation →</span>
                </div>
              </div>

              {selected.mediaAttached && (
                <div>
                  <span className="section-header">Attached Media</span>
                  <div className="mt-2.5 h-28 bg-gradient-to-br from-secondary/60 to-secondary/30 rounded-xl flex items-center justify-center cursor-pointer hover:from-secondary/80 transition-all" onClick={() => navigate("/media")}>
                    <Image className="h-7 w-7 text-muted-foreground/20" />
                  </div>
                </div>
              )}

              <div className="space-y-2 pt-2">
                <PremiumButton variant="default" size="md" className="w-full" icon={<MessageSquare className="h-3.5 w-3.5" />} onClick={() => navigate("/conversations")}>
                  View Conversation
                </PremiumButton>
                <PremiumButton variant="default" size="md" className="w-full">
                  Dismiss Report
                </PremiumButton>
                <PremiumButton variant="warning" size="md" className="w-full" icon={<AlertTriangle className="h-3.5 w-3.5" />}>
                  Warn User
                </PremiumButton>
                <PremiumButton variant="default" size="md" className="w-full" icon={<Trash2 className="h-3.5 w-3.5" />}>
                  Delete Content
                </PremiumButton>
                <PremiumButton variant="default" size="md" className="w-full" icon={<VolumeX className="h-3.5 w-3.5" />}>
                  Mute User
                </PremiumButton>
                <PremiumButton variant="danger" size="md" className="w-full" icon={<Shield className="h-3.5 w-3.5" />}>
                  Block User
                </PremiumButton>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
