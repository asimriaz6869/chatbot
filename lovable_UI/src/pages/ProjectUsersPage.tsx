import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { projectDataApi, type ApiProjectMember } from "@/lib/api/projectData";
import { useAsyncList } from "@/hooks/useAsyncList";
import { useProjects } from "@/hooks/useProjectStore";
import { useAuth } from "@/contexts/AuthContext";
import { maskEmail } from "@/lib/privacy";
import { Search, ArrowLeft, Eye, ShieldBan, MoreHorizontal, Circle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function ProjectUsersPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { projects } = useProjects();
  const project = projects.find(p => p.id === projectId);
  const { privacyPreferences } = useAuth();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  const { items: users, loading, error } = useAsyncList<ApiProjectMember>(
    async () => {
      if (!projectId) return [];
      const { items } = await projectDataApi.users(projectId);
      return items;
    },
    [projectId],
  );

  if (!project) return <div className="py-24 text-center text-muted-foreground">Project not found</div>;

  let filtered = users;
  if (search) {
    filtered = filtered.filter(u =>
      u.name.toLowerCase().includes(search.toLowerCase())
      || u.email.toLowerCase().includes(search.toLowerCase()),
    );
  }
  if (roleFilter !== "all") filtered = filtered.filter(u => u.role === roleFilter);

  const roles = [...new Set(users.map(u => u.role))];
  const hideSensitive = privacyPreferences.hide_sensitive;

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground" onClick={() => navigate(`/projects/${projectId}`)}>
          <ArrowLeft className="h-4 w-4" /> {project.name}
        </Button>
        <div className="h-4 w-px bg-border" />
        <h1 className="text-lg font-bold">Users</h1>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} className="pl-10 h-10" />
        </div>
        <div className="flex items-center gap-1">
          <Button variant={roleFilter === "all" ? "default" : "outline"} size="sm" onClick={() => setRoleFilter("all")}>All</Button>
          {roles.map(r => (
            <Button key={r} variant={roleFilter === r ? "default" : "outline"} size="sm" onClick={() => setRoleFilter(r)}>{r}</Button>
          ))}
        </div>
      </div>

      {error && <div className="text-sm text-destructive">{error}</div>}

      <div className="rounded-xl border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>User</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead>Last Active</TableHead>
              <TableHead className="w-20">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={6} className="text-center py-12 text-muted-foreground">Loading users...</TableCell></TableRow>
            ) : filtered.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center py-12 text-muted-foreground">No users found</TableCell></TableRow>
            ) : filtered.map(u => (
              <TableRow key={u.id} className="cursor-pointer hover:bg-secondary/40">
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="h-9 w-9 rounded-full bg-primary/[0.08] flex items-center justify-center text-xs font-bold text-primary">{u.avatar}</div>
                      <span className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-card ${u.status === "online" ? "bg-success" : u.status === "away" ? "bg-warning" : "bg-muted-foreground/40"}`} />
                    </div>
                    <div>
                      <div className="text-sm font-semibold">{u.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {hideSensitive ? maskEmail(u.email) : u.email}
                      </div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1.5">
                    <Circle className={`h-2 w-2 fill-current ${u.status === "online" ? "text-success" : u.status === "away" ? "text-warning" : "text-muted-foreground/40"}`} />
                    <span className="text-xs capitalize">{u.status}</span>
                  </div>
                </TableCell>
                <TableCell><span className="text-xs font-medium px-2 py-0.5 rounded-md bg-secondary">{u.role}</span></TableCell>
                <TableCell className="text-xs text-muted-foreground">{u.joined_at}</TableCell>
                <TableCell className="text-xs text-muted-foreground">{u.last_active}</TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-3.5 w-3.5" /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem><Eye className="h-3.5 w-3.5 mr-2" /> View Profile</DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive"><ShieldBan className="h-3.5 w-3.5 mr-2" /> Block User</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
