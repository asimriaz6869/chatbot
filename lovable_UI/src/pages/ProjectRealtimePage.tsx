import { useParams, useNavigate } from "react-router-dom";
import { projectDataApi, type ApiRealtimeEvent } from "@/lib/api/projectData";
import { useAsyncList } from "@/hooks/useAsyncList";
import { useProjects } from "@/hooks/useProjectStore";
import { ArrowLeft, Radio, Activity, Wifi, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/ui-shared";

export default function ProjectRealtimePage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { projects } = useProjects();
  const project = projects.find(p => p.id === projectId);

  const { items: events, loading } = useAsyncList<ApiRealtimeEvent>(
    async () => {
      if (!projectId) return [];
      const { items } = await projectDataApi.realtimeEvents(projectId);
      return items;
    },
    [projectId],
  );

  if (!project) return <div className="py-24 text-center text-muted-foreground">Project not found</div>;

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground" onClick={() => navigate(`/projects/${projectId}`)}>
          <ArrowLeft className="h-4 w-4" /> {project.name}
        </Button>
        <div className="h-4 w-px bg-border" />
        <h1 className="text-lg font-bold">Realtime Status</h1>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "WebSocket", status: "Connected", icon: Wifi, color: "text-success", bg: "bg-success/10" },
          { label: "Latency", status: "24ms", icon: Activity, color: "text-primary", bg: "bg-primary/10" },
          { label: "Throughput", status: "1.2k msg/s", icon: Zap, color: "text-warning", bg: "bg-warning/10" },
          { label: "Active Connections", status: "847", icon: Radio, color: "text-success", bg: "bg-success/10" },
        ].map(s => (
          <div key={s.label} className="rounded-xl border bg-card p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className={`h-10 w-10 rounded-xl ${s.bg} flex items-center justify-center`}>
                <s.icon className={`h-5 w-5 ${s.color}`} />
              </div>
              <div>
                <div className="text-xs text-muted-foreground">{s.label}</div>
                <div className="text-lg font-bold">{s.status}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <SectionCard
        title="Live Activity Feed"
        action={
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-success animate-pulse" />
            <span className="text-xs text-success font-semibold">Live</span>
          </div>
        }
      >
        <div className="divide-y">
          {loading ? (
            <div className="px-5 py-12 text-center text-sm text-muted-foreground">Loading events...</div>
          ) : events.length === 0 ? (
            <div className="px-5 py-12 text-center text-sm text-muted-foreground">No events for this project</div>
          ) : events.map(e => (
            <div key={e.id} className="px-5 py-3 flex items-center gap-3 hover:bg-secondary/40 transition-all">
              <span className={`h-2 w-2 rounded-full shrink-0 ${
                e.type === "success" ? "bg-success" : e.type === "warning" ? "bg-warning" : e.type === "error" ? "bg-destructive" : "bg-muted-foreground/30"
              }`} />
              <span className="flex-1 text-[13px] font-medium">{e.text}</span>
              <span className="text-xs text-muted-foreground shrink-0">{e.time}</span>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="System Health">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-x">
          {[
            { label: "API Gateway", status: "Healthy", color: "bg-success" },
            { label: "WebSocket Server", status: "Healthy", color: "bg-success" },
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
