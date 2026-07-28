import { useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  projectDataApi,
  type ApiProjectConversation,
  type ApiProjectMedia,
  type ApiProjectMember,
  type ApiProjectReport,
} from "@/lib/api/projectData";
import { useAsyncList } from "@/hooks/useAsyncList";
import { useProjects } from "@/hooks/useProjectStore";
import {
  Search, ArrowLeft, MessageSquare, Circle, Users, Flag,
  AlertTriangle, MoreHorizontal, Eye, Archive, Image as ImageIcon,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const TYPE_FILTERS = ["all", "direct", "group", "support"] as const;
const STATUS_FILTERS = ["all", "active", "flagged", "idle", "closed"] as const;

export default function ProjectConversationsPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { projects } = useProjects();
  const project = projects.find(p => p.id === projectId);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const { items: users } = useAsyncList<ApiProjectMember>(
    async () => {
      if (!projectId) return [];
      const { items } = await projectDataApi.users(projectId);
      return items;
    },
    [projectId],
  );

  const { items: conversations, loading } = useAsyncList<ApiProjectConversation>(
    async () => {
      if (!projectId) return [];
      const { items } = await projectDataApi.conversations(projectId);
      return items;
    },
    [projectId],
  );

  const { items: media } = useAsyncList<ApiProjectMedia>(
    async () => {
      if (!projectId) return [];
      const { items } = await projectDataApi.media(projectId);
      return items;
    },
    [projectId],
  );

  const { items: reports } = useAsyncList<ApiProjectReport>(
    async () => {
      if (!projectId) return [];
      const { items } = await projectDataApi.reports(projectId);
      return items;
    },
    [projectId],
  );

  const usersById = useMemo(() => {
    const map = new Map<string, ApiProjectMember>();
    users.forEach((u) => map.set(u.id, u));
    return map;
  }, [users]);

  if (!project) return <div className="py-24 text-center text-muted-foreground">Project not found</div>;

  let convos = conversations;
  if (search) {
    convos = convos.filter((c) => {
      const parts = c.participants.map((id) => usersById.get(id)?.name || "").join(" ");
      return `${c.title} ${parts} ${c.last_msg}`.toLowerCase().includes(search.toLowerCase());
    });
  }
  if (typeFilter !== "all") convos = convos.filter((c) => c.type === typeFilter);
  if (statusFilter !== "all") {
    if (statusFilter === "flagged") {
      const flaggedIds = new Set(reports.map((r) => r.conversation_id).filter(Boolean));
      convos = convos.filter((c) => flaggedIds.has(c.id) || c.status === "active");
    } else {
      convos = convos.filter((c) => c.status === statusFilter);
    }
  }

  return (
    <div className="animate-fade-in space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => navigate(`/projects/${projectId}`)}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-lg font-bold">Conversations</h1>
            <p className="text-xs text-muted-foreground">{project.name} · {convos.length} conversations</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input placeholder="Search conversations, users..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 h-9 text-sm" />
        </div>
        <div className="flex items-center gap-1">
          <span className="text-[11px] text-muted-foreground font-medium mr-1">Type:</span>
          {TYPE_FILTERS.map(t => (
            <Button key={t} variant={typeFilter === t ? "default" : "outline"} size="sm" onClick={() => setTypeFilter(t)} className="capitalize text-xs h-7 px-2.5">{t}</Button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <span className="text-[11px] text-muted-foreground font-medium mr-1">Status:</span>
          {STATUS_FILTERS.map(s => (
            <Button key={s} variant={statusFilter === s ? "default" : "outline"} size="sm" onClick={() => setStatusFilter(s)} className="capitalize text-xs h-7 px-2.5">{s}</Button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="rounded-xl border bg-card p-12 text-center text-muted-foreground text-sm">Loading conversations...</div>
      ) : convos.length === 0 ? (
        <div className="rounded-xl border bg-card p-12 text-center text-muted-foreground text-sm">No conversations found</div>
      ) : (
        <div className="rounded-xl border bg-card overflow-hidden divide-y">
          <div className="grid grid-cols-[2fr_0.7fr_0.6fr_0.5fr_1.5fr_0.5fr_0.5fr_0.6fr_auto] gap-3 px-4 py-2.5 bg-secondary/30 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
            <span>Conversation</span>
            <span>Type</span>
            <span>Status</span>
            <span>Users</span>
            <span>Last Message</span>
            <span>Reports</span>
            <span>Media</span>
            <span>Updated</span>
            <span></span>
          </div>

          {convos.map(c => {
            const participantUsers = c.participants.map((id) => usersById.get(id)).filter(Boolean) as ApiProjectMember[];
            const displayTitle = c.type === "direct" && participantUsers.length === 2
              ? `${participantUsers[0].name} ↔ ${participantUsers[1].name}`
              : c.title;
            const convoMedia = media.filter((m) => m.conversation_id === c.id);
            const convoReports = reports.filter((r) => r.conversation_id === c.id);
            const pendingReports = convoReports.filter((r) => r.status === "pending").length;
            const onlineCount = participantUsers.filter((u) => u.status === "online").length;

            return (
              <div
                key={c.id}
                className="grid grid-cols-[2fr_0.7fr_0.6fr_0.5fr_1.5fr_0.5fr_0.5fr_0.6fr_auto] gap-3 px-4 py-3 items-center hover:bg-secondary/20 cursor-pointer transition-colors group"
                onClick={() => navigate(`/projects/${projectId}/conversations/${c.id}`)}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative">
                    <div className={cn(
                      "h-9 w-9 rounded-xl flex items-center justify-center shrink-0",
                      c.type === "direct" ? "bg-primary/10" : c.type === "support" ? "bg-warning/10" : "bg-accent"
                    )}>
                      <MessageSquare className={cn("h-4 w-4", c.type === "direct" ? "text-primary" : c.type === "support" ? "text-warning" : "text-muted-foreground")} />
                    </div>
                    {c.status === "active" && (
                      <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-success border-2 border-card" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate flex items-center gap-1.5">
                      {displayTitle}
                      {c.unread > 0 && (
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-primary text-primary-foreground">{c.unread}</span>
                      )}
                    </div>
                    <div className="text-[11px] text-muted-foreground truncate">
                      {participantUsers.slice(0, 3).map((u) => u.name.split(" ")[0]).join(", ")}
                      {c.participant_count > 3 && ` +${c.participant_count - 3}`}
                    </div>
                  </div>
                </div>

                <div>
                  <span className={cn(
                    "text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider",
                    c.type === "direct" ? "bg-primary/10 text-primary" : c.type === "support" ? "bg-warning/10 text-warning" : "bg-accent text-accent-foreground"
                  )}>{c.type}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <Circle className={cn("h-2 w-2 fill-current", c.status === "active" ? "text-success" : c.status === "idle" ? "text-warning" : "text-muted-foreground/40")} />
                  <span className="text-xs capitalize text-muted-foreground">{c.status}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <div className="flex -space-x-1.5">
                    {participantUsers.slice(0, 3).map((u) => (
                      <div key={u.id} className="h-6 w-6 rounded-full bg-secondary border-2 border-card flex items-center justify-center text-[9px] font-bold text-muted-foreground" title={u.name}>
                        {u.avatar}
                      </div>
                    ))}
                  </div>
                  {onlineCount > 0 && <span className="text-[9px] text-success font-medium">{onlineCount} on</span>}
                </div>

                <div className="text-xs text-muted-foreground truncate">{c.last_msg}</div>

                <div>
                  {convoReports.length > 0 ? (
                    <span className="flex items-center gap-1 text-[10px] font-bold text-destructive">
                      <AlertTriangle className="h-3 w-3" /> {pendingReports > 0 ? pendingReports : convoReports.length}
                    </span>
                  ) : (
                    <span className="text-[10px] text-muted-foreground/40">—</span>
                  )}
                </div>

                <div>
                  {convoMedia.length > 0 ? (
                    <span className="flex items-center gap-1 text-[10px] font-medium text-muted-foreground">
                      <ImageIcon className="h-3 w-3" /> {convoMedia.length}
                    </span>
                  ) : (
                    <span className="text-[10px] text-muted-foreground/40">—</span>
                  )}
                </div>

                <div className="text-[11px] text-muted-foreground">{c.time}</div>

                <div onClick={e => e.stopPropagation()}>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="h-7 w-7 rounded-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-secondary text-muted-foreground">
                        <MoreHorizontal className="h-3.5 w-3.5" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44">
                      <DropdownMenuItem onClick={() => navigate(`/projects/${projectId}/conversations/${c.id}`)}>
                        <Eye className="h-3.5 w-3.5 mr-2" /> Open Conversation
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => navigate(`/projects/${projectId}/conversations/${c.id}`)}>
                        <Users className="h-3.5 w-3.5 mr-2" /> View Participants
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => toast.success("Flagged")}>
                        <Flag className="h-3.5 w-3.5 mr-2" /> Flag Conversation
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => toast.success("Archived")} className="text-destructive">
                        <Archive className="h-3.5 w-3.5 mr-2" /> Archive
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
