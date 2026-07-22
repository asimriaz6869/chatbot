import { useParams, useNavigate } from "react-router-dom";
import { useProjects } from "@/hooks/useProjectStore";
import { CHART_DATA, GROWTH_DATA } from "@/stores/mockData";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/ui-shared";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, LineChart, Line } from "recharts";

const dailyData = [
  { hour: "00", messages: 120, active: 45 },
  { hour: "04", messages: 80, active: 22 },
  { hour: "08", messages: 340, active: 180 },
  { hour: "12", messages: 520, active: 310 },
  { hour: "16", messages: 480, active: 290 },
  { hour: "20", messages: 380, active: 200 },
  { hour: "23", messages: 150, active: 65 },
];

export default function ProjectAnalyticsPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { projects } = useProjects();
  const project = projects.find(p => p.id === projectId);

  if (!project) return <div className="py-24 text-center text-muted-foreground">Project not found</div>;

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground" onClick={() => navigate(`/projects/${projectId}`)}>
          <ArrowLeft className="h-4 w-4" /> {project.name}
        </Button>
        <div className="h-4 w-px bg-border" />
        <h1 className="text-lg font-bold">Analytics</h1>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Messages", value: "32,847", sub: "+12% this week" },
          { label: "Active Users", value: "1,243", sub: "+8% this week" },
          { label: "Avg. Response Time", value: "1.2s", sub: "-15% improved" },
          { label: "Engagement Rate", value: "78%", sub: "+5% this month" },
        ].map(s => (
          <div key={s.label} className="rounded-xl border bg-card p-5">
            <div className="text-xs text-muted-foreground mb-1">{s.label}</div>
            <div className="text-2xl font-bold">{s.value}</div>
            <div className="text-xs text-success mt-1">{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <SectionCard title="Message Trends" action={<span className="text-xs text-muted-foreground">Last 7 days</span>}>
          <div className="p-5 h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={CHART_DATA}>
                <defs>
                  <linearGradient id="msgGrad2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(220, 72%, 50%)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(220, 72%, 50%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 14%, 90%)" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="hsl(220, 8%, 50%)" />
                <YAxis tick={{ fontSize: 12 }} stroke="hsl(220, 8%, 50%)" />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid hsl(220, 14%, 90%)" }} />
                <Area type="monotone" dataKey="messages" stroke="hsl(220, 72%, 50%)" fill="url(#msgGrad2)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard title="User Growth" action={<span className="text-xs text-muted-foreground">6 months</span>}>
          <div className="p-5 h-[280px]">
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

      <SectionCard title="Daily Activity Pattern" action={<span className="text-xs text-muted-foreground">Today</span>}>
        <div className="p-5 h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={dailyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 14%, 90%)" />
              <XAxis dataKey="hour" tick={{ fontSize: 12 }} stroke="hsl(220, 8%, 50%)" />
              <YAxis tick={{ fontSize: 12 }} stroke="hsl(220, 8%, 50%)" />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid hsl(220, 14%, 90%)" }} />
              <Line type="monotone" dataKey="messages" stroke="hsl(220, 72%, 50%)" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="active" stroke="hsl(152, 60%, 40%)" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </SectionCard>
    </div>
  );
}
