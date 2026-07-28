import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { projectDataApi, type ApiProjectBlockedUser } from "@/lib/api/projectData";
import { useAsyncList } from "@/hooks/useAsyncList";
import { useProjects } from "@/hooks/useProjectStore";
import { useAuth } from "@/contexts/AuthContext";
import { maskEmail } from "@/lib/privacy";
import { ArrowLeft, Search, ShieldBan, Unlock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";

export default function ProjectBlockedUsersPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { projects } = useProjects();
  const project = projects.find(p => p.id === projectId);
  const { privacyPreferences } = useAuth();
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<ApiProjectBlockedUser | null>(null);
  const hideSensitive = privacyPreferences.hide_sensitive;

  const { items: allBlocked, loading, error } = useAsyncList<ApiProjectBlockedUser>(
    async () => {
      if (!projectId) return [];
      const { items } = await projectDataApi.blockedUsers(projectId);
      return items;
    },
    [projectId],
  );

  if (!project) return <div className="py-24 text-center text-muted-foreground">Project not found</div>;

  let blocked = allBlocked;
  if (search) blocked = blocked.filter(b => b.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground" onClick={() => navigate(`/projects/${projectId}`)}>
          <ArrowLeft className="h-4 w-4" /> {project.name}
        </Button>
        <div className="h-4 w-px bg-border" />
        <h1 className="text-lg font-bold">Blocked Users</h1>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search blocked users..." value={search} onChange={e => setSearch(e.target.value)} className="pl-10 h-10" />
      </div>

      {error && <div className="text-sm text-destructive">{error}</div>}

      <div className="rounded-xl border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>User</TableHead>
              <TableHead>Reason</TableHead>
              <TableHead>Duration</TableHead>
              <TableHead>Blocked At</TableHead>
              <TableHead>Blocked By</TableHead>
              <TableHead className="w-24">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={6} className="text-center py-12 text-muted-foreground">Loading...</TableCell></TableRow>
            ) : blocked.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center py-12 text-muted-foreground">No blocked users</TableCell></TableRow>
            ) : blocked.map(b => (
              <TableRow key={b.id} className="cursor-pointer hover:bg-secondary/40" onClick={() => setSelected(b)}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-destructive/10 flex items-center justify-center">
                      <ShieldBan className="h-4 w-4 text-destructive" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold">{b.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {hideSensitive ? maskEmail(b.email) : b.email}
                      </div>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-sm">{b.reason}</TableCell>
                <TableCell>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${b.duration === "Permanent" ? "bg-destructive/10 text-destructive" : "bg-warning/10 text-warning"}`}>
                    {b.duration}
                  </span>
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">{b.blocked_at}</TableCell>
                <TableCell className="text-xs text-muted-foreground">{b.blocked_by}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                    <Button variant="ghost" size="sm" className="gap-1.5 text-xs text-primary" onClick={() => toast.success(`${b.name} unblocked`)}>
                      <Unlock className="h-3 w-3" /> Unblock
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="sm:max-w-[440px]">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2"><ShieldBan className="h-5 w-5 text-destructive" /> Blocked User Detail</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div><span className="text-muted-foreground text-xs">Name</span><div className="font-medium">{selected.name}</div></div>
                  <div><span className="text-muted-foreground text-xs">Email</span><div className="font-medium">{hideSensitive ? maskEmail(selected.email) : selected.email}</div></div>
                  <div><span className="text-muted-foreground text-xs">Reason</span><div className="font-medium">{selected.reason}</div></div>
                  <div><span className="text-muted-foreground text-xs">Duration</span><div className="font-medium">{selected.duration}</div></div>
                  <div><span className="text-muted-foreground text-xs">Blocked At</span><div className="font-medium">{selected.blocked_at}</div></div>
                  <div><span className="text-muted-foreground text-xs">Blocked By</span><div className="font-medium">{selected.blocked_by}</div></div>
                </div>
                <div className="flex gap-2 pt-2">
                  <Button className="gap-1.5 flex-1" onClick={() => { toast.success(`${selected.name} unblocked`); setSelected(null); }}>
                    <Unlock className="h-3.5 w-3.5" /> Unblock User
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
