import { useState } from "react";
import { PageHeader, StatusBadge, FilterBar, FilterButton, PremiumButton, TabBar } from "@/components/ui-shared";
import { Search, X, MessageSquare, Shield, Clock, Image, Ban, VolumeX, Eye, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

const mockUsers = [
  { id: 1, username: "alex_chen", role: "user", status: "active", voice: true, reports: 0, lastActive: "2m ago", avatar: "AC", conversations: 24, mediaCount: 15, joined: "Jan 2024" },
  { id: 2, username: "sarah_m", role: "moderator", status: "active", voice: true, reports: 1, lastActive: "5m ago", avatar: "SM", conversations: 156, mediaCount: 42, joined: "Oct 2023" },
  { id: 3, username: "toxic_player", role: "user", status: "blocked", voice: false, reports: 12, lastActive: "2h ago", avatar: "TP", conversations: 8, mediaCount: 3, joined: "Dec 2023" },
  { id: 4, username: "jake_91", role: "user", status: "muted", voice: true, reports: 3, lastActive: "15m ago", avatar: "J9", conversations: 45, mediaCount: 22, joined: "Nov 2023" },
  { id: 5, username: "emma_w", role: "user", status: "active", voice: true, reports: 0, lastActive: "1m ago", avatar: "EW", conversations: 67, mediaCount: 31, joined: "Sep 2023" },
  { id: 6, username: "mod_lisa", role: "moderator", status: "active", voice: true, reports: 0, lastActive: "10m ago", avatar: "ML", conversations: 203, mediaCount: 5, joined: "Aug 2023" },
  { id: 7, username: "new_user_42", role: "user", status: "active", voice: false, reports: 1, lastActive: "1h ago", avatar: "NU", conversations: 3, mediaCount: 1, joined: "Jan 2024" },
  { id: 8, username: "spam_bot_x", role: "user", status: "blocked", voice: false, reports: 28, lastActive: "5h ago", avatar: "SB", conversations: 112, mediaCount: 0, joined: "Jan 2024" },
];

const mockModHistory = [
  { action: "Warned", reason: "Minor language violation", by: "mod_lisa", time: "3 days ago" },
  { action: "Muted 24h", reason: "Spam messages", by: "system", time: "1 week ago" },
  { action: "Content deleted", reason: "Inappropriate image", by: "admin", time: "2 weeks ago" },
];

const mockConversations = [
  { id: 1, with: "emma_w", lastMsg: "Hey, are you coming tonight?", time: "2m ago", messages: 142 },
  { id: 2, with: "jake_91", lastMsg: "Voice message (0:32)", time: "1h ago", messages: 201 },
  { id: 3, with: "mod_lisa", lastMsg: "Thanks for the help!", time: "3h ago", messages: 56 },
];

export default function ChatUsersPage() {
  const [filter, setFilter] = useState("all");
  const [selectedUser, setSelectedUser] = useState<typeof mockUsers[0] | null>(null);
  const [search, setSearch] = useState("");
  const [detailTab, setDetailTab] = useState("overview");
  const navigate = useNavigate();

  const filtered = mockUsers.filter((u) => {
    if (filter !== "all" && u.status !== filter) return false;
    if (search && !u.username.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="animate-fade-in">
      <PageHeader title="Chat Users" description="Manage all chat system users" />

      <FilterBar>
        <div className="flex items-center gap-2.5 bg-card border rounded-xl px-4 h-10 w-80 transition-all focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10 shadow-card">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input placeholder="Search users..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent text-sm outline-none w-full placeholder:text-muted-foreground/50" />
        </div>
        {["all", "active", "muted", "blocked"].map((f) => (
          <FilterButton key={f} active={filter === f} onClick={() => setFilter(f)}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </FilterButton>
        ))}
      </FilterBar>

      <div className="flex gap-6">
        {/* User List */}
        <div className="flex-1 space-y-2">
          {filtered.map((u) => (
            <div
              key={u.id}
              className={`glass-card-interactive px-6 py-5 ${
                selectedUser?.id === u.id ? "!border-primary/25 !bg-primary/[0.02] !shadow-glow" : ""
              }`}
              onClick={() => { setSelectedUser(u); setDetailTab("overview"); }}
            >
              <div className="flex items-center gap-4">
                <div className={`h-11 w-11 rounded-xl flex items-center justify-center text-sm font-bold shrink-0 ${
                  u.status === "blocked" ? "bg-destructive/10 text-destructive" :
                  u.status === "muted" ? "bg-warning/10 text-warning" :
                  u.role === "moderator" ? "bg-primary/10 text-primary" :
                  "bg-secondary text-muted-foreground"
                }`}>
                  {u.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-bold">{u.username}</span>
                    <StatusBadge status={u.role} variant={u.role === "moderator" ? "default" : "muted"} dot={false} />
                  </div>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="text-xs text-muted-foreground font-medium">{u.conversations} conversations</span>
                    <span className="text-xs text-muted-foreground">· {u.lastActive}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <StatusBadge
                    status={u.status}
                    variant={u.status === "active" ? "success" : u.status === "blocked" ? "danger" : "warning"}
                  />
                  {u.reports > 0 && (
                    <span className="text-[11px] font-bold text-destructive bg-destructive/8 px-2.5 py-1 rounded-lg">
                      {u.reports} reports
                    </span>
                  )}
                  <ChevronRight className="h-4 w-4 text-muted-foreground/30" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Detail Panel */}
        {selectedUser && (
          <div className="w-[400px] glass-card-elevated animate-slide-in-right shrink-0 self-start sticky top-[76px] overflow-hidden">
            {/* Panel Header */}
            <div className="relative">
              <div className="h-16 bg-gradient-to-r from-primary/8 via-primary/4 to-transparent" />
              <div className="px-6 pb-5 -mt-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div className={`h-14 w-14 rounded-2xl flex items-center justify-center text-base font-bold border-[3px] border-card shadow-lg ${
                      selectedUser.status === "blocked" ? "bg-destructive/10 text-destructive" :
                      selectedUser.role === "moderator" ? "bg-primary/10 text-primary" :
                      "bg-secondary text-foreground"
                    }`}>
                      {selectedUser.avatar}
                    </div>
                    <div>
                      <div className="font-bold text-lg">{selectedUser.username}</div>
                      <StatusBadge status={selectedUser.status} variant={selectedUser.status === "active" ? "success" : selectedUser.status === "blocked" ? "danger" : "warning"} />
                    </div>
                  </div>
                  <button onClick={() => setSelectedUser(null)} className="h-8 w-8 rounded-xl hover:bg-secondary flex items-center justify-center transition-colors">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="px-6">
              <TabBar
                tabs={[
                  { key: "overview", label: "Overview" },
                  { key: "conversations", label: "Chats" },
                  { key: "media", label: "Media" },
                  { key: "moderation", label: "History" },
                ]}
                active={detailTab}
                onChange={setDetailTab}
              />
            </div>

            <div className="px-6 pb-6 max-h-[480px] overflow-y-auto">
              {detailTab === "overview" && (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: "Role", value: selectedUser.role },
                      { label: "Voice", value: selectedUser.voice ? "Enabled" : "Disabled" },
                      { label: "Reports", value: String(selectedUser.reports) },
                      { label: "Last Active", value: selectedUser.lastActive },
                      { label: "Joined", value: selectedUser.joined },
                      { label: "Media", value: `${selectedUser.mediaCount} files` },
                    ].map((item) => (
                      <div key={item.label} className="bg-secondary/60 rounded-xl p-3.5">
                        <div className="text-2xs text-muted-foreground font-bold uppercase tracking-wider">{item.label}</div>
                        <div className="text-sm font-semibold mt-1.5">{item.value}</div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2 pt-1">
                    <PremiumButton variant="default" size="md" className="w-full" icon={<MessageSquare className="h-3.5 w-3.5" />} onClick={() => navigate("/conversations")}>
                      View Conversations
                    </PremiumButton>
                    <PremiumButton variant="default" size="md" className="w-full" icon={<Eye className="h-3.5 w-3.5" />} onClick={() => navigate("/media")}>
                      View Media
                    </PremiumButton>
                    {selectedUser.status !== "blocked" ? (
                      <>
                        <PremiumButton variant="warning" size="md" className="w-full" icon={<VolumeX className="h-3.5 w-3.5" />}>
                          Mute User
                        </PremiumButton>
                        <PremiumButton variant="danger" size="md" className="w-full" icon={<Ban className="h-3.5 w-3.5" />}>
                          Block User
                        </PremiumButton>
                      </>
                    ) : (
                      <PremiumButton variant="primary" size="md" className="w-full" icon={<Shield className="h-3.5 w-3.5" />}>
                        Unblock User
                      </PremiumButton>
                    )}
                  </div>
                </div>
              )}

              {detailTab === "conversations" && (
                <div className="space-y-2">
                  {mockConversations.map((c) => (
                    <div
                      key={c.id}
                      className="p-4 rounded-xl border hover:border-primary/15 hover:shadow-card cursor-pointer transition-all"
                      onClick={() => navigate("/conversations")}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-sm font-semibold">{c.with}</span>
                        <span className="text-2xs text-muted-foreground font-medium">{c.time}</span>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{c.lastMsg}</p>
                      <span className="text-2xs text-muted-foreground mt-1.5 inline-block font-medium">{c.messages} messages</span>
                    </div>
                  ))}
                </div>
              )}

              {detailTab === "media" && (
                <div>
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                      <div key={i} className="aspect-square rounded-xl bg-secondary/60 flex items-center justify-center cursor-pointer hover:bg-secondary hover:shadow-card transition-all" onClick={() => navigate("/media")}>
                        <Image className="h-5 w-5 text-muted-foreground/30" />
                      </div>
                    ))}
                  </div>
                  <PremiumButton variant="default" size="sm" className="w-full" onClick={() => navigate("/media")}>
                    View all {selectedUser.mediaCount} files
                  </PremiumButton>
                </div>
              )}

              {detailTab === "moderation" && (
                <div className="space-y-4">
                  {mockModHistory.map((m, i) => (
                    <div key={i} className="relative pl-6 pb-4 border-l-2 border-border last:border-transparent">
                      <div className="absolute left-[-5px] top-1.5 h-2 w-2 rounded-full bg-muted-foreground/40" />
                      <div className="text-sm font-semibold">{m.action}</div>
                      <div className="text-xs text-muted-foreground mt-1">{m.reason}</div>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="text-2xs text-muted-foreground font-medium">by {m.by}</span>
                        <span className="text-2xs text-muted-foreground">· {m.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
