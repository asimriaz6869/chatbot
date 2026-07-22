import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "@/components/ui-shared";
import { useProjects } from "@/hooks/useProjectStore";
import { projectStore } from "@/stores/projectStore";
import { Search, Plus, MoreHorizontal, ExternalLink, Archive, Trash2, Shield, ShieldCheck, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";

const PLATFORMS = ["YekBun", "Yahala", "LogiTeam", "Internal", "Sandbox"];
const ENVIRONMENTS = ["Live", "Dev", "Staging"];
const AUTH_MODES = [
  { value: "Secure Mode", desc: "APP ID + Token" },
  { value: "Testing Mode", desc: "APP ID only" },
];
const DEFAULT_MODULES = ["Chat", "Signaling", "Notifications"];

export default function ProjectsPage() {
  const { projects, loading, error } = useProjects();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    name: "",
    platform: "YekBun",
    environment: "Live",
    authMode: "Secure Mode",
    modules: ["Chat"] as string[],
  });

  const active = projects.filter(p => !p.archived);
  const archived = projects.filter(p => p.archived);
  const filtered = active.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  const handleCreate = async () => {
    if (!form.name.trim()) { toast.error("Project name is required"); return; }
    setCreating(true);
    try {
      const project = await projectStore.create(form);
      setShowCreate(false);
      setForm({ name: "", platform: "YekBun", environment: "Live", authMode: "Secure Mode", modules: ["Chat"] });
      toast.success("Project created successfully");
      navigate(`/projects/${project.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to create project.");
    } finally {
      setCreating(false);
    }
  };

  const handleArchive = async (id: string) => {
    try {
      await projectStore.update(id, { archived: true });
      toast.success("Archived");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to archive project.");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await projectStore.delete(id);
      toast.success("Deleted");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to delete project.");
    }
  };

  const toggleModule = (mod: string) => {
    setForm(prev => ({
      ...prev,
      modules: prev.modules.includes(mod) ? prev.modules.filter(m => m !== mod) : [...prev.modules, mod],
    }));
  };

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader title="Projects" description="Manage your communication projects" />

      {/* Top bar */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search projects..." value={search} onChange={e => setSearch(e.target.value)} className="pl-10 h-10" />
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="px-2.5 py-1 rounded-md bg-primary/10 text-primary font-semibold text-xs">{active.length} Active</span>
            <span className="px-2.5 py-1 rounded-md bg-muted text-muted-foreground font-semibold text-xs">{archived.length} Archived</span>
          </div>
        </div>
        <Button onClick={() => setShowCreate(true)} className="gap-2">
          <Plus className="h-4 w-4" /> Create New
        </Button>
      </div>

      {error && (
        <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="rounded-xl border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-12 text-center">#</TableHead>
              <TableHead>Project Name</TableHead>
              <TableHead>Platform</TableHead>
              <TableHead>Environment</TableHead>
              <TableHead>Updated</TableHead>
              <TableHead>Created</TableHead>
              <TableHead>Security</TableHead>
              <TableHead>App ID</TableHead>
              <TableHead className="w-20">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && projects.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-12 text-muted-foreground">
                  Loading projects...
                </TableCell>
              </TableRow>
            ) : filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-12 text-muted-foreground">
                  No projects found. Create your first project to get started.
                </TableCell>
              </TableRow>
            ) : filtered.map((p, i) => (
              <TableRow key={p.id} className="cursor-pointer group" onClick={() => navigate(`/projects/${p.id}`)}>
                <TableCell className="text-center text-muted-foreground font-mono text-xs">{i + 1}</TableCell>
                <TableCell>
                  <div className="font-semibold text-sm">{p.name}</div>
                </TableCell>
                <TableCell>
                  <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-secondary">{p.platform}</span>
                </TableCell>
                <TableCell>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-md ${
                    p.environment === "Live" ? "bg-success/10 text-success" :
                    p.environment === "Dev" ? "bg-warning/10 text-warning" :
                    "bg-primary/10 text-primary"
                  }`}>{p.environment}</span>
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">{new Date(p.updatedAt).toLocaleDateString()}</TableCell>
                <TableCell className="text-xs text-muted-foreground">{new Date(p.createdAt).toLocaleDateString()}</TableCell>
                <TableCell>
                  {p.authMode === "Secure Mode" ? (
                    <div className="flex items-center gap-1.5 text-success"><ShieldCheck className="h-3.5 w-3.5" /><span className="text-xs font-medium">Secure</span></div>
                  ) : (
                    <div className="flex items-center gap-1.5 text-warning"><Shield className="h-3.5 w-3.5" /><span className="text-xs font-medium">Testing</span></div>
                  )}
                </TableCell>
                <TableCell>
                  <button
                    onClick={e => { e.stopPropagation(); navigator.clipboard.writeText(p.appId); toast.success("App ID copied"); }}
                    className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {p.appId.slice(0, 8)}… <Copy className="h-3 w-3" />
                  </button>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => navigate(`/projects/${p.id}`)}>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-3.5 w-3.5" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => navigate(`/projects/${p.id}`)}>Open Project</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => { void handleArchive(p.id); }}>
                          <Archive className="h-3.5 w-3.5 mr-2" /> Archive
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => { void handleDelete(p.id); }}>
                          <Trash2 className="h-3.5 w-3.5 mr-2" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Create Dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="sm:max-w-[520px]">
          <DialogHeader>
            <DialogTitle>Create New Project</DialogTitle>
            <DialogDescription>Set up a new communication project workspace.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Project Name</Label>
              <Input placeholder="e.g. MyApp_Live" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Platform Type</Label>
                <Select value={form.platform} onValueChange={v => setForm(f => ({ ...f, platform: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{PLATFORMS.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Environment</Label>
                <Select value={form.environment} onValueChange={v => setForm(f => ({ ...f, environment: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{ENVIRONMENTS.map(e => <SelectItem key={e} value={e}>{e}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Authentication Mode</Label>
              <Select value={form.authMode} onValueChange={v => setForm(f => ({ ...f, authMode: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{AUTH_MODES.map(a => <SelectItem key={a.value} value={a.value}>{a.value} — {a.desc}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Default Modules</Label>
              <div className="flex flex-wrap gap-3 pt-1">
                {DEFAULT_MODULES.map(mod => (
                  <label key={mod} className="flex items-center gap-2 text-sm cursor-pointer">
                    <Checkbox checked={form.modules.includes(mod)} onCheckedChange={() => toggleModule(mod)} />
                    {mod}
                  </label>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreate(false)} disabled={creating}>Cancel</Button>
            <Button onClick={() => { void handleCreate(); }} disabled={creating}>
              {creating ? "Creating..." : "Create Project"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
