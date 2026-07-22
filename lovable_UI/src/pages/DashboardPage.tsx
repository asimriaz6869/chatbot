import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { KPICard, PageHeader, SectionCard, StatusBadge } from "@/components/ui-shared";
import {
  Users, MessageSquare, Mic, AlertTriangle, ShieldBan, WifiOff,
  Activity, TrendingUp, FileImage, FileText, FileAudio, Film,
  Circle, Eye, Zap, Radio, ArrowRight,
} from "lucide-react";
import { useProjects } from "@/hooks/useProjectStore";
import { USERS, CONVERSATIONS, REPORTS, BLOCKED_USERS, MEDIA, REALTIME_EVENTS, CHART_DATA, GROWTH_DATA, filterByProject } from "@/stores/mockData";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";

const mediaIcon = (type: string) => {
  switch (type) {
    case "image": return <FileImage className="h-4 w-4 text-primary" />;
    case "voice": return <FileAudio className="h-4 w-4 text-warning" />;
    case "video": return <Film className="h-4 w-4 text-destructive" />;
    default: return <FileText className="h-4 w-4 text-muted-foreground" />;
  }
};

const reportStatusVariant = (s: string) => {
  if (s === "pending") return "warning";
  if (s === "review") return "default";
  return "success";
};

export default function DashboardPage() {
  const { projects } = useProjects();
  const navigate = useNavigate();
  const activeProjects = projects.filter(p => !p.archived);
  const [selectedProject, setSelectedProject] = useState("all");

  // Find actual project for navigation
  const selectedProjectObj = activeProjects.find(p => p.name === selectedProject);
  const projectId = selectedProjectObj?.id;

  const projectName = selectedProject === "all" ? "All Projects" : selectedProject;

  const users = useMemo(() => filterByProject(USERS, selectedProject), [selectedProject]);
  const conversations = useMemo(() => filterByProject(CONVERSATIONS, selectedProject), [selectedProject]);
  const reports = useMemo(() => filterByProject(REPORTS, selectedProject), [selectedProject]);
  const blocked = useMemo(() => filterByProject(BLOCKED_USERS, selectedProject), [selectedProject]);
  const media = useMemo(() => filterByProject(MEDIA, selectedProject), [selectedProject]);
  const realtimeEvents = useMemo(() => filterByProject(REALTIME_EVENTS, selectedProject), [selectedProject]);

  const onlineUsers = users.filter(u => u.status === "online").length;
  const pendingReports = reports.filter(r => r.status === "pending").length;

  // Helper to navigate to project sub-page
  const goToProjectSection = (section: string) => {
    if (projectId) {
      navigate(`/projects/${projectId}/${section}`);
    } else {
      // If "All Projects", navigate to first project
      const first = activeProjects[0];
      if (first) navigate(`/projects/${first.id}/${section}`);
    }
  };

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header with project filter */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <PageHeader title="Operations Center" description={`Monitoring ${projectName}`} />
        <div className="flex items-center gap-3 mb-8">
          <div className="flex items-center gap-2 text-xs text-success font-semibold">
            <span className="h-2 w-2 rounded-full bg-success animate-pulse" />
            Live
          </div>
          <Select value={selectedProject} onValueChange={setSelectedProject}>
            <SelectTrigger className="w-[200px] h-9 text-sm bg-card border">
              <SelectValue placeholder="Select project" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Projects</SelectItem>
              {activeProjects.map(p => (
                <SelectItem key={p.id} value={p.name}>{p.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* 1. Top Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <KPICard title="Active Users" value={onlineUsers} change={`${users.length} total`} changeType="neutral" icon={<Users className="h-4.5 w-4.5" />} />
        <KPICard title="Messages Today" value="3,842" change="+12% vs yesterday" changeType="up" icon={<MessageSquare className="h-4.5 w-4.5" />} />
        <KPICard title="Voice Messages" value="127" change="+5 this hour" changeType="up" icon={<Mic className="h-4.5 w-4.5" />} />
        <KPICard title="Open Reports" value={pendingReports} change={`${reports.length} total`} changeType={pendingReports > 0 ? "down" : "neutral"} icon={<AlertTriangle className="h-4.5 w-4.5" />} />
        <KPICard title="Blocked Users" value={blocked.length} change="Across projects" changeType="neutral" icon={<ShieldBan className="h-4.5 w-4.5" />} />
        <KPICard title="Delivery Issues" value="2" change="99.8% success" changeType="up" icon={<WifiOff className="h-4.5 w-4.5" />} />
      </div>

      {/* 2 & 3: Users + Conversations */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Users */}
        <SectionCard
          title={`Users (${users.length})`}
          action={
            <Button variant="ghost" size="sm" className="gap-1.5 text-xs text-primary" onClick={() => goToProjectSection("users")}>
              View All <ArrowRight className="h-3 w-3" />
            </Button>
          }
        >
          <div className="divide-y max-h-[340px] overflow-y-auto">
            {users.slice(0, 6).map(u => (
              <div key={u.id} className="px-5 py-3 flex items-center gap-3 hover:bg-secondary/40 transition-all cursor-pointer" onClick={() => goToProjectSection("users")}>
                <div className="relative">
                  <div className="h-9 w-9 rounded-full bg-primary/[0.08] flex items-center justify-center text-xs font-bold text-primary">{u.avatar}</div>
                  <span className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-card ${
                    u.status === "online" ? "bg-success" : u.status === "away" ? "bg-warning" : "bg-muted-foreground/40"
                  }`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold truncate">{u.name}</div>
                  <div className="text-xs text-muted-foreground truncate">{u.email}</div>
                </div>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">{u.role}</span>
                {selectedProject === "all" && (
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-primary/[0.08] text-primary hidden sm:inline">{u.project}</span>
                )}
              </div>
            ))}
          </div>
        </SectionCard>

        {/* Conversations */}
        <SectionCard
          title={`Conversations (${conversations.length})`}
          action={
            <Button variant="ghost" size="sm" className="gap-1.5 text-xs text-primary" onClick={() => goToProjectSection("conversations")}>
              View All <ArrowRight className="h-3 w-3" />
            </Button>
          }
        >
          <div className="divide-y max-h-[340px] overflow-y-auto">
            {conversations.slice(0, 6).map(c => {
              const convoProject = activeProjects.find(p => p.name === c.project);
              return (
                <div
                  key={c.id}
                  className="px-5 py-3 flex items-center gap-3 hover:bg-secondary/40 transition-all cursor-pointer"
                  onClick={() => {
                    const pid = convoProject?.id || projectId || activeProjects[0]?.id;
                    if (pid) navigate(`/projects/${pid}/conversations/${c.id}`);
                  }}
                >
                  <div className="h-9 w-9 rounded-xl bg-accent flex items-center justify-center">
                    <MessageSquare className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold truncate">{c.title}</span>
                      {c.status === "active" && <Circle className="h-2 w-2 fill-success text-success" />}
                      {c.unread > 0 && <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-primary text-primary-foreground">{c.unread}</span>}
                    </div>
                    <div className="text-xs text-muted-foreground truncate">{c.lastMsg}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[11px] text-muted-foreground">{c.time}</div>
                    <div className="text-[10px] text-muted-foreground">{c.participantCount} members</div>
                  </div>
                </div>
              );
            })}
          </div>
        </SectionCard>
      </div>

      {/* 4 & 5: Reports + Blocked */}
      <div className="grid lg:grid-cols-2 gap-6">
        <SectionCard
          title={`Reports (${reports.length})`}
          action={
            <Button variant="ghost" size="sm" className="gap-1.5 text-xs text-primary" onClick={() => goToProjectSection("reports")}>
              View All <ArrowRight className="h-3 w-3" />
            </Button>
          }
        >
          <div className="divide-y max-h-[280px] overflow-y-auto">
            {reports.map(r => {
              const rProject = activeProjects.find(p => p.name === r.project);
              return (
                <div
                  key={r.id}
                  className="px-5 py-3 flex items-center gap-3 hover:bg-secondary/40 transition-all cursor-pointer"
                  onClick={() => {
                    const pid = rProject?.id || projectId || activeProjects[0]?.id;
                    if (pid) navigate(`/projects/${pid}/reports`);
                  }}
                >
                  <AlertTriangle className={`h-4 w-4 shrink-0 ${r.status === "pending" ? "text-warning" : r.status === "review" ? "text-primary" : "text-success"}`} />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{r.content}</div>
                    <div className="text-xs text-muted-foreground">by {r.reporter} · {r.time}</div>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">{r.type}</span>
                  <StatusBadge status={r.status} variant={reportStatusVariant(r.status) as any} dot={false} />
                </div>
              );
            })}
            {reports.length === 0 && <div className="px-5 py-8 text-center text-sm text-muted-foreground">No reports</div>}
          </div>
        </SectionCard>

        <SectionCard
          title={`Blocked Users (${blocked.length})`}
          action={
            <Button variant="ghost" size="sm" className="gap-1.5 text-xs text-primary" onClick={() => goToProjectSection("blocked-users")}>
              View All <ArrowRight className="h-3 w-3" />
            </Button>
          }
        >
          <div className="divide-y max-h-[280px] overflow-y-auto">
            {blocked.map(b => {
              const bProject = activeProjects.find(p => p.name === b.project);
              return (
                <div
                  key={b.id}
                  className="px-5 py-3 flex items-center gap-3 hover:bg-secondary/40 transition-all cursor-pointer"
                  onClick={() => {
                    const pid = bProject?.id || projectId || activeProjects[0]?.id;
                    if (pid) navigate(`/projects/${pid}/blocked-users`);
                  }}
                >
                  <div className="h-9 w-9 rounded-full bg-destructive/10 flex items-center justify-center">
                    <ShieldBan className="h-4 w-4 text-destructive" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold">{b.name}</div>
                    <div className="text-xs text-muted-foreground">{b.reason} · {b.blockedAt}</div>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">{b.duration}</span>
                </div>
              );
            })}
            {blocked.length === 0 && <div className="px-5 py-8 text-center text-sm text-muted-foreground">No blocked users</div>}
          </div>
        </SectionCard>
      </div>

      {/* 6 & 7: Media + Realtime */}
      <div className="grid lg:grid-cols-2 gap-6">
        <SectionCard
          title={`Media & Files (${media.length})`}
          action={
            <Button variant="ghost" size="sm" className="gap-1.5 text-xs text-primary" onClick={() => goToProjectSection("media")}>
              View All <ArrowRight className="h-3 w-3" />
            </Button>
          }
        >
          <div className="divide-y max-h-[280px] overflow-y-auto">
            {media.slice(0, 5).map(m => {
              const mProject = activeProjects.find(p => p.name === m.project);
              return (
                <div
                  key={m.id}
                  className="px-5 py-3 flex items-center gap-3 hover:bg-secondary/40 transition-all cursor-pointer"
                  onClick={() => {
                    const pid = mProject?.id || projectId || activeProjects[0]?.id;
                    if (pid) navigate(`/projects/${pid}/media`);
                  }}
                >
                  {mediaIcon(m.type)}
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{m.name}</div>
                    <div className="text-xs text-muted-foreground">{m.size} · {m.uploaded}</div>
                  </div>
                  {selectedProject === "all" && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-primary/[0.08] text-primary">{m.project}</span>
                  )}
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-secondary text-muted-foreground capitalize">{m.type}</span>
                </div>
              );
            })}
          </div>
        </SectionCard>

        <SectionCard
          title="Realtime Status"
          action={
            <Button variant="ghost" size="sm" className="gap-1.5 text-xs text-primary" onClick={() => goToProjectSection("realtime")}>
              View All <ArrowRight className="h-3 w-3" />
            </Button>
          }
        >
          <div className="px-5 py-3 border-b flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Radio className="h-3.5 w-3.5 text-success" />
              <span className="text-xs font-medium">WebSocket</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-success/10 text-success font-semibold">Active</span>
            </div>
            <div className="h-3 w-px bg-border" />
            <div className="flex items-center gap-2">
              <Activity className="h-3.5 w-3.5 text-primary" />
              <span className="text-xs font-medium">Latency: 24ms</span>
            </div>
          </div>
          <div className="divide-y max-h-[220px] overflow-y-auto">
            {realtimeEvents.slice(0, 6).map(e => (
              <div key={e.id} className="px-5 py-2.5 flex items-center gap-3 text-sm hover:bg-secondary/40 transition-all">
                <span className={`h-2 w-2 rounded-full shrink-0 ${
                  e.type === "success" ? "bg-success" : e.type === "warning" ? "bg-warning" : e.type === "error" ? "bg-destructive" : "bg-muted-foreground/30"
                }`} />
                <span className="flex-1 text-[13px] font-medium">{e.text}</span>
                <span className="text-xs text-muted-foreground shrink-0">{e.time}</span>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      {/* 8. Analytics */}
      <div className="grid lg:grid-cols-2 gap-6">
        <SectionCard
          title="Message Trends"
          action={
            <Button variant="ghost" size="sm" className="gap-1.5 text-xs text-primary" onClick={() => goToProjectSection("analytics")}>
              View All <ArrowRight className="h-3 w-3" />
            </Button>
          }
        >
          <div className="p-5 h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={CHART_DATA}>
                <defs>
                  <linearGradient id="msgGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(220, 72%, 50%)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(220, 72%, 50%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 14%, 90%)" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="hsl(220, 8%, 50%)" />
                <YAxis tick={{ fontSize: 12 }} stroke="hsl(220, 8%, 50%)" />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid hsl(220, 14%, 90%)" }} />
                <Area type="monotone" dataKey="messages" stroke="hsl(220, 72%, 50%)" fill="url(#msgGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard title="User Growth" action={<span className="text-xs text-muted-foreground font-medium">6 months</span>}>
          <div className="p-5 h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={GROWTH_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 14%, 90%)" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="hsl(220, 8%, 50%)" />
                <YAxis tick={{ fontSize: 12 }} stroke="hsl(220, 8%, 50%)" />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid hsl(220, 14%, 90%)" }} />
                <Bar dataKey="value" fill="hsl(152, 60%, 40%)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>
      </div>

      {/* Platform Status */}
      <SectionCard
        title="Platform Health"
        action={
          <div className="flex items-center gap-2">
            <Zap className="h-3.5 w-3.5 text-success" />
            <span className="text-xs text-success font-semibold">All systems operational</span>
          </div>
        }
      >
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-x">
          {[
            { label: "API Gateway", status: "Healthy", color: "bg-success" },
            { label: "WebSocket", status: "Healthy", color: "bg-success" },
            { label: "Media Storage", status: "Healthy", color: "bg-success" },
            { label: "Push Service", status: "Healthy", color: "bg-success" },
          ].map(s => (
            <div key={s.label} className="px-6 py-5 flex items-center gap-4">
              <div className={`h-3 w-3 rounded-full ${s.color}`} />
              <div>
                <div className="text-sm font-semibold">{s.label}</div>
                <div className="text-xs text-muted-foreground font-medium mt-0.5">{s.status}</div>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
