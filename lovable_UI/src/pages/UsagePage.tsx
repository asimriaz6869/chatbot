import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { KPICard, PageHeader, SectionCard } from "@/components/ui-shared";
import { useProjects } from "@/hooks/useProjectStore";
import {
  MessageSquare, Mic, Phone, Radio, FileImage, AlertTriangle,
  TrendingUp, ArrowRight, Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, LineChart, Line, Legend,
} from "recharts";

// ── Period-aware mock data generators ──

type Period = "today" | "7d" | "30d" | "custom";
type Feature = "all" | "chat" | "voice" | "calls" | "streams" | "media";

const periodMultiplier = (p: Period) => {
  if (p === "today") return 0.04;
  if (p === "7d") return 0.25;
  return 1;
};

function makeMetrics(project: string, period: Period) {
  const m = periodMultiplier(period);
  const base: Record<string, { messages: number; voice: number; calls: number; streams: number; media: number; failed: number }> = {
    YekBun_Live: { messages: 48291, voice: 1432, calls: 184, streams: 12, media: 3820, failed: 21 },
    Yahala_Live: { messages: 31450, voice: 982, calls: 96, streams: 8, media: 2140, failed: 14 },
    LogiTeam_Chat: { messages: 12800, voice: 340, calls: 42, streams: 3, media: 980, failed: 5 },
  };
  if (project === "all") {
    const all = { messages: 0, voice: 0, calls: 0, streams: 0, media: 0, failed: 0 };
    Object.values(base).forEach(b => {
      all.messages += b.messages; all.voice += b.voice; all.calls += b.calls;
      all.streams += b.streams; all.media += b.media; all.failed += b.failed;
    });
    return scale(all, m);
  }
  return scale(base[project] || base.YekBun_Live, m);
}

function scale(obj: Record<string, number>, m: number) {
  const r: Record<string, number> = {};
  for (const k of Object.keys(obj)) r[k] = Math.round(obj[k] * m);
  return r;
}

function makeTrend(period: Period) {
  const days = period === "today" ? 24 : period === "7d" ? 7 : 30;
  const label = period === "today" ? "h" : "d";
  return Array.from({ length: days }, (_, i) => ({
    name: period === "today" ? `${i}:00` : `${label}${i + 1}`,
    messages: Math.round(1200 + Math.random() * 3000),
    voice: Math.round(40 + Math.random() * 120),
    calls: Math.round(2 + Math.random() * 15),
    streams: Math.round(Math.random() * 3),
    media: Math.round(50 + Math.random() * 200),
  }));
}

function makeProjectComparison() {
  return [
    { project: "YekBun_Live", messages: 48291, voice: 1432, calls: 184, streams: 12, media: 3820, storage: "14.2 GB", updated: "Just now" },
    { project: "Yahala_Live", messages: 31450, voice: 982, calls: 96, streams: 8, media: 2140, storage: "8.7 GB", updated: "2m ago" },
    { project: "LogiTeam_Chat", messages: 12800, voice: 340, calls: 42, streams: 3, media: 980, storage: "3.1 GB", updated: "5m ago" },
  ];
}

// Chat detail data
const chatDetails = {
  totalSent: 48291, conversationsCreated: 842, activeConversations: 127,
  avgPerUser: 34.2,
};
// Voice detail data
const voiceDetails = {
  totalSent: 1432, totalDuration: "48h 22m", avgLength: "0:42",
};
// Calls detail data
const callsDetails = {
  totalStarted: 184, completed: 171, missed: 13, totalDuration: "92h 15m", avgDuration: "4:12",
};
// Live stream detail data
const streamDetails = {
  totalStarted: 12, totalViewers: 3842, peakConcurrent: 847, totalDuration: "36h 10m", avgDuration: "3h 01m",
};
// Media detail data
const mediaDetails = {
  images: 2140, videos: 380, documents: 890, audio: 410, totalStorage: "26.0 GB",
};

const PERIODS: { value: Period; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "7d", label: "Last 7 Days" },
  { value: "30d", label: "Last 30 Days" },
  { value: "custom", label: "Custom Range" },
];

const FEATURES: { value: Feature; label: string }[] = [
  { value: "all", label: "All Features" },
  { value: "chat", label: "Chat" },
  { value: "voice", label: "Voice" },
  { value: "calls", label: "Calls" },
  { value: "streams", label: "Live Streams" },
  { value: "media", label: "Media" },
];

const fmt = (n: number) => n >= 1000 ? `${(n / 1000).toFixed(1)}k` : n.toString();

export default function UsagePage() {
  const { projects } = useProjects();
  const navigate = useNavigate();
  const activeProjects = projects.filter(p => !p.archived);
  const [selectedProject, setSelectedProject] = useState("all");
  const [period, setPeriod] = useState<Period>("30d");
  const [feature, setFeature] = useState<Feature>("all");
  const [activeTab, setActiveTab] = useState<Feature>("all");
  const [showBreakdown, setShowBreakdown] = useState(true);

  const metrics = useMemo(() => makeMetrics(selectedProject, period), [selectedProject, period]);
  const trend = useMemo(() => makeTrend(period), [period]);
  const comparison = useMemo(() => makeProjectComparison(), []);

  const projectObj = activeProjects.find(p => p.name === selectedProject);

  // Navigate to project sub-page
  const goToSection = (section: string) => {
    const pid = projectObj?.id || activeProjects[0]?.id;
    if (pid) navigate(`/projects/${pid}/${section}`);
  };

  const changeMap: Record<string, { val: string; type: "up" | "down" | "neutral" }> = {
    messages: { val: "+12.4% vs prev period", type: "up" },
    voice: { val: "+8.2% vs prev period", type: "up" },
    calls: { val: "+3.1% vs prev period", type: "up" },
    streams: { val: "-2 vs prev period", type: "down" },
    media: { val: "+15.7% vs prev period", type: "up" },
    failed: { val: "-34% vs prev period", type: "up" },
  };

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header */}
      <PageHeader title="Usage" description="Communication usage analytics across projects" />

      {/* Filter controls */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Period */}
        <Select value={period} onValueChange={v => setPeriod(v as Period)}>
          <SelectTrigger className="w-[160px] h-9 text-sm bg-card border">
            <Calendar className="h-3.5 w-3.5 mr-1.5 text-muted-foreground" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PERIODS.map(p => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}
          </SelectContent>
        </Select>

        {/* Project */}
        <Select value={selectedProject} onValueChange={setSelectedProject}>
          <SelectTrigger className="w-[180px] h-9 text-sm bg-card border">
            <SelectValue placeholder="Select project" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Projects</SelectItem>
            {activeProjects.map(p => (
              <SelectItem key={p.id} value={p.name}>{p.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Feature */}
        <Select value={feature} onValueChange={v => { setFeature(v as Feature); setActiveTab(v as Feature); }}>
          <SelectTrigger className="w-[160px] h-9 text-sm bg-card border">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {FEATURES.map(f => <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>)}
          </SelectContent>
        </Select>

        {/* Breakdown toggle */}
        <Button
          variant={showBreakdown ? "default" : "outline"}
          size="sm"
          onClick={() => setShowBreakdown(!showBreakdown)}
          className="gap-1.5"
        >
          <TrendingUp className="h-3.5 w-3.5" />
          View Breakdown
        </Button>
      </div>

      {/* Top metric cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <div className="cursor-pointer" onClick={() => goToSection("conversations")}>
          <KPICard title="Total Messages" value={fmt(metrics.messages)} change={changeMap.messages.val} changeType={changeMap.messages.type} icon={<MessageSquare className="h-4.5 w-4.5" />} />
        </div>
        <div className="cursor-pointer" onClick={() => goToSection("media")}>
          <KPICard title="Voice Messages" value={fmt(metrics.voice)} change={changeMap.voice.val} changeType={changeMap.voice.type} icon={<Mic className="h-4.5 w-4.5" />} />
        </div>
        <div className="cursor-pointer">
          <KPICard title="Calls" value={fmt(metrics.calls)} change={changeMap.calls.val} changeType={changeMap.calls.type} icon={<Phone className="h-4.5 w-4.5" />} />
        </div>
        <div className="cursor-pointer">
          <KPICard title="Live Streams" value={metrics.streams} change={changeMap.streams.val} changeType={changeMap.streams.type} icon={<Radio className="h-4.5 w-4.5" />} />
        </div>
        <div className="cursor-pointer" onClick={() => goToSection("media")}>
          <KPICard title="Media Uploads" value={fmt(metrics.media)} change={changeMap.media.val} changeType={changeMap.media.type} icon={<FileImage className="h-4.5 w-4.5" />} />
        </div>
        <div className="cursor-pointer">
          <KPICard title="Failed Deliveries" value={metrics.failed} change={changeMap.failed.val} changeType={changeMap.failed.type} icon={<AlertTriangle className="h-4.5 w-4.5" />} />
        </div>
      </div>

      {/* Usage breakdown */}
      {showBreakdown && (
        <div className="space-y-6">
          {/* Tabs */}
          <div className="flex items-center gap-1 border-b">
            {FEATURES.map(f => (
              <button
                key={f.value}
                onClick={() => setActiveTab(f.value)}
                className={cn(
                  "px-4 py-2.5 text-sm font-medium border-b-2 transition-colors",
                  activeTab === f.value ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* ALL tab */}
          {activeTab === "all" && (
            <div className="space-y-6">
              {/* Main trend chart */}
              <div className="grid lg:grid-cols-2 gap-6">
                <SectionCard title="Message Activity" action={<span className="text-xs text-muted-foreground">{period === "today" ? "Hourly" : "Daily"}</span>}>
                  <div className="p-5 h-[280px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={trend}>
                        <defs>
                          <linearGradient id="msgGradU" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="hsl(220, 72%, 50%)" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="hsl(220, 72%, 50%)" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 14%, 90%)" />
                        <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="hsl(220, 8%, 50%)" />
                        <YAxis tick={{ fontSize: 11 }} stroke="hsl(220, 8%, 50%)" />
                        <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid hsl(220, 14%, 90%)" }} />
                        <Area type="monotone" dataKey="messages" stroke="hsl(220, 72%, 50%)" fill="url(#msgGradU)" strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </SectionCard>

                <SectionCard title="Voice / Calls / Streams" action={<span className="text-xs text-muted-foreground">{period === "today" ? "Hourly" : "Daily"}</span>}>
                  <div className="p-5 h-[280px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={trend}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 14%, 90%)" />
                        <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="hsl(220, 8%, 50%)" />
                        <YAxis tick={{ fontSize: 11 }} stroke="hsl(220, 8%, 50%)" />
                        <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid hsl(220, 14%, 90%)" }} />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                        <Bar dataKey="voice" fill="hsl(38, 92%, 50%)" radius={[4, 4, 0, 0]} name="Voice" />
                        <Bar dataKey="calls" fill="hsl(220, 72%, 50%)" radius={[4, 4, 0, 0]} name="Calls" />
                        <Bar dataKey="streams" fill="hsl(152, 60%, 40%)" radius={[4, 4, 0, 0]} name="Streams" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </SectionCard>
              </div>

              {/* Project comparison / stacked chart */}
              {selectedProject === "all" && (
                <SectionCard title="Project Comparison" action={<span className="text-xs text-muted-foreground">Current period</span>}>
                  <div className="p-5 h-[260px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={comparison} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 14%, 90%)" />
                        <XAxis type="number" tick={{ fontSize: 11 }} stroke="hsl(220, 8%, 50%)" />
                        <YAxis type="category" dataKey="project" tick={{ fontSize: 11 }} stroke="hsl(220, 8%, 50%)" width={110} />
                        <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid hsl(220, 14%, 90%)" }} />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                        <Bar dataKey="messages" fill="hsl(220, 72%, 50%)" radius={[0, 4, 4, 0]} name="Messages" />
                        <Bar dataKey="voice" fill="hsl(38, 92%, 50%)" radius={[0, 4, 4, 0]} name="Voice" />
                        <Bar dataKey="media" fill="hsl(152, 60%, 40%)" radius={[0, 4, 4, 0]} name="Media" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </SectionCard>
              )}
            </div>
          )}

          {/* CHAT tab */}
          {activeTab === "chat" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: "Total Messages Sent", value: fmt(chatDetails.totalSent), sub: "+12.4%" },
                  { label: "Conversations Created", value: fmt(chatDetails.conversationsCreated), sub: "+8.1%" },
                  { label: "Active Conversations", value: chatDetails.activeConversations, sub: "Currently" },
                  { label: "Avg Messages / User", value: chatDetails.avgPerUser.toFixed(1), sub: "+2.3%" },
                ].map(s => (
                  <div key={s.label} className="rounded-xl border bg-card p-5">
                    <div className="text-xs text-muted-foreground mb-1">{s.label}</div>
                    <div className="text-2xl font-bold">{s.value}</div>
                    <div className="text-xs text-success mt-1">{s.sub}</div>
                  </div>
                ))}
              </div>
              <SectionCard title="Message Trend" action={<span className="text-xs text-muted-foreground">{period === "today" ? "Hourly" : "Daily"}</span>}>
                <div className="p-5 h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 14%, 90%)" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="hsl(220, 8%, 50%)" />
                      <YAxis tick={{ fontSize: 11 }} stroke="hsl(220, 8%, 50%)" />
                      <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid hsl(220, 14%, 90%)" }} />
                      <Line type="monotone" dataKey="messages" stroke="hsl(220, 72%, 50%)" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </SectionCard>
            </div>
          )}

          {/* VOICE tab */}
          {activeTab === "voice" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { label: "Total Voice Messages", value: fmt(voiceDetails.totalSent), sub: "+8.2%" },
                  { label: "Total Duration", value: voiceDetails.totalDuration, sub: "All recordings" },
                  { label: "Avg Length", value: voiceDetails.avgLength, sub: "Per message" },
                ].map(s => (
                  <div key={s.label} className="rounded-xl border bg-card p-5">
                    <div className="text-xs text-muted-foreground mb-1">{s.label}</div>
                    <div className="text-2xl font-bold">{s.value}</div>
                    <div className="text-xs text-muted-foreground mt-1">{s.sub}</div>
                  </div>
                ))}
              </div>
              <SectionCard title="Voice Upload Trend">
                <div className="p-5 h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={trend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 14%, 90%)" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="hsl(220, 8%, 50%)" />
                      <YAxis tick={{ fontSize: 11 }} stroke="hsl(220, 8%, 50%)" />
                      <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid hsl(220, 14%, 90%)" }} />
                      <Bar dataKey="voice" fill="hsl(38, 92%, 50%)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </SectionCard>
            </div>
          )}

          {/* CALLS tab */}
          {activeTab === "calls" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                  { label: "Total Calls", value: callsDetails.totalStarted, sub: "+3.1%" },
                  { label: "Completed", value: callsDetails.completed, sub: `${Math.round(callsDetails.completed / callsDetails.totalStarted * 100)}% rate` },
                  { label: "Missed / Failed", value: callsDetails.missed, sub: "Needs attention" },
                  { label: "Total Duration", value: callsDetails.totalDuration, sub: "All calls" },
                  { label: "Avg Duration", value: callsDetails.avgDuration, sub: "Per call" },
                ].map(s => (
                  <div key={s.label} className="rounded-xl border bg-card p-5">
                    <div className="text-xs text-muted-foreground mb-1">{s.label}</div>
                    <div className="text-2xl font-bold">{s.value}</div>
                    <div className="text-xs text-muted-foreground mt-1">{s.sub}</div>
                  </div>
                ))}
              </div>
              <SectionCard title="Call Activity">
                <div className="p-5 h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 14%, 90%)" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="hsl(220, 8%, 50%)" />
                      <YAxis tick={{ fontSize: 11 }} stroke="hsl(220, 8%, 50%)" />
                      <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid hsl(220, 14%, 90%)" }} />
                      <Line type="monotone" dataKey="calls" stroke="hsl(220, 72%, 50%)" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </SectionCard>
            </div>
          )}

          {/* STREAMS tab */}
          {activeTab === "streams" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                  { label: "Total Streams", value: streamDetails.totalStarted },
                  { label: "Total Viewers", value: fmt(streamDetails.totalViewers) },
                  { label: "Peak Concurrent", value: streamDetails.peakConcurrent },
                  { label: "Total Duration", value: streamDetails.totalDuration },
                  { label: "Avg Duration", value: streamDetails.avgDuration },
                ].map(s => (
                  <div key={s.label} className="rounded-xl border bg-card p-5">
                    <div className="text-xs text-muted-foreground mb-1">{s.label}</div>
                    <div className="text-2xl font-bold">{s.value}</div>
                  </div>
                ))}
              </div>
              <SectionCard title="Stream Activity">
                <div className="p-5 h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={trend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 14%, 90%)" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="hsl(220, 8%, 50%)" />
                      <YAxis tick={{ fontSize: 11 }} stroke="hsl(220, 8%, 50%)" />
                      <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid hsl(220, 14%, 90%)" }} />
                      <Bar dataKey="streams" fill="hsl(152, 60%, 40%)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </SectionCard>
            </div>
          )}

          {/* MEDIA tab */}
          {activeTab === "media" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                  { label: "Images", value: fmt(mediaDetails.images) },
                  { label: "Videos", value: mediaDetails.videos },
                  { label: "Documents", value: mediaDetails.documents },
                  { label: "Audio Files", value: mediaDetails.audio },
                  { label: "Total Storage", value: mediaDetails.totalStorage },
                ].map(s => (
                  <div key={s.label} className="rounded-xl border bg-card p-5">
                    <div className="text-xs text-muted-foreground mb-1">{s.label}</div>
                    <div className="text-2xl font-bold">{s.value}</div>
                  </div>
                ))}
              </div>
              <SectionCard title="Media Upload Trend">
                <div className="p-5 h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trend}>
                      <defs>
                        <linearGradient id="mediaGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(152, 60%, 40%)" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="hsl(152, 60%, 40%)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 14%, 90%)" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="hsl(220, 8%, 50%)" />
                      <YAxis tick={{ fontSize: 11 }} stroke="hsl(220, 8%, 50%)" />
                      <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid hsl(220, 14%, 90%)" }} />
                      <Area type="monotone" dataKey="media" stroke="hsl(152, 60%, 40%)" fill="url(#mediaGrad)" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </SectionCard>
            </div>
          )}
        </div>
      )}

      {/* Usage table */}
      <SectionCard
        title={selectedProject === "all" ? "Project Usage Comparison" : `Usage by ${period === "today" ? "Hour" : "Day"}`}
        action={<span className="text-xs text-muted-foreground">Current period</span>}
      >
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>{selectedProject === "all" ? "Project" : "Period"}</TableHead>
                <TableHead className="text-right">Messages</TableHead>
                <TableHead className="text-right">Voice</TableHead>
                <TableHead className="text-right">Calls</TableHead>
                <TableHead className="text-right">Streams</TableHead>
                <TableHead className="text-right">Media</TableHead>
                <TableHead className="text-right">Storage</TableHead>
                <TableHead className="text-right">Updated</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {selectedProject === "all" ? (
                comparison.map(row => (
                  <TableRow
                    key={row.project}
                    className="cursor-pointer hover:bg-secondary/40"
                    onClick={() => {
                      const p = activeProjects.find(ap => ap.name === row.project);
                      if (p) navigate(`/projects/${p.id}`);
                    }}
                  >
                    <TableCell className="font-semibold text-sm">{row.project}</TableCell>
                    <TableCell className="text-right font-mono text-sm">{fmt(row.messages)}</TableCell>
                    <TableCell className="text-right font-mono text-sm">{fmt(row.voice)}</TableCell>
                    <TableCell className="text-right font-mono text-sm">{row.calls}</TableCell>
                    <TableCell className="text-right font-mono text-sm">{row.streams}</TableCell>
                    <TableCell className="text-right font-mono text-sm">{fmt(row.media)}</TableCell>
                    <TableCell className="text-right text-sm">{row.storage}</TableCell>
                    <TableCell className="text-right text-xs text-muted-foreground">{row.updated}</TableCell>
                  </TableRow>
                ))
              ) : (
                // Show daily/hourly rows for selected project
                trend.slice(0, 10).map((row, i) => (
                  <TableRow key={i} className="hover:bg-secondary/40">
                    <TableCell className="font-medium text-sm">{row.name}</TableCell>
                    <TableCell className="text-right font-mono text-sm">{fmt(row.messages)}</TableCell>
                    <TableCell className="text-right font-mono text-sm">{row.voice}</TableCell>
                    <TableCell className="text-right font-mono text-sm">{row.calls}</TableCell>
                    <TableCell className="text-right font-mono text-sm">{row.streams}</TableCell>
                    <TableCell className="text-right font-mono text-sm">{row.media}</TableCell>
                    <TableCell className="text-right text-sm">—</TableCell>
                    <TableCell className="text-right text-xs text-muted-foreground">—</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </SectionCard>
    </div>
  );
}
