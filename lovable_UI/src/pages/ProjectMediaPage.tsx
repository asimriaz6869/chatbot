import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { MEDIA, filterByProject } from "@/stores/mockData";
import { useProjects } from "@/hooks/useProjectStore";
import { ArrowLeft, Search, FileImage, FileAudio, Film, FileText, Flag, Trash2, Eye, Download, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";

const mediaIcon = (type: string, size = "h-5 w-5") => {
  const cls = size;
  switch (type) {
    case "image": return <FileImage className={`${cls} text-primary`} />;
    case "voice": return <FileAudio className={`${cls} text-warning`} />;
    case "video": return <Film className={`${cls} text-destructive`} />;
    default: return <FileText className={`${cls} text-muted-foreground`} />;
  }
};

export default function ProjectMediaPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { projects } = useProjects();
  const project = projects.find(p => p.id === projectId);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [selectedMedia, setSelectedMedia] = useState<typeof MEDIA[0] | null>(null);

  if (!project) return <div className="py-24 text-center text-muted-foreground">Project not found</div>;

  let media = filterByProject(MEDIA, project.name);
  if (search) media = media.filter(m => m.name.toLowerCase().includes(search.toLowerCase()));
  if (typeFilter !== "all") media = media.filter(m => m.type === typeFilter);

  const counts = {
    all: filterByProject(MEDIA, project.name).length,
    image: filterByProject(MEDIA, project.name).filter(m => m.type === "image").length,
    voice: filterByProject(MEDIA, project.name).filter(m => m.type === "voice").length,
    video: filterByProject(MEDIA, project.name).filter(m => m.type === "video").length,
    document: filterByProject(MEDIA, project.name).filter(m => m.type === "document").length,
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground" onClick={() => navigate(`/projects/${projectId}`)}>
          <ArrowLeft className="h-4 w-4" /> {project.name}
        </Button>
        <div className="h-4 w-px bg-border" />
        <h1 className="text-lg font-bold">Media & Files</h1>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search files..." value={search} onChange={e => setSearch(e.target.value)} className="pl-10 h-10" />
        </div>
        <div className="flex items-center gap-1">
          {(["all", "image", "voice", "video", "document"] as const).map(t => (
            <Button key={t} variant={typeFilter === t ? "default" : "outline"} size="sm" onClick={() => setTypeFilter(t)} className="capitalize gap-1.5">
              {t !== "all" && mediaIcon(t, "h-3.5 w-3.5")}
              {t} ({counts[t]})
            </Button>
          ))}
        </div>
      </div>

      {/* Grid view */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {media.map(m => (
          <div
            key={m.id}
            onClick={() => setSelectedMedia(m)}
            className="rounded-xl border bg-card p-4 cursor-pointer hover:border-primary/30 hover:shadow-md transition-all group"
          >
            <div className="h-24 rounded-lg bg-secondary/50 flex items-center justify-center mb-3">
              {mediaIcon(m.type, "h-8 w-8")}
            </div>
            <div className="text-sm font-medium truncate">{m.name}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{m.size} · {m.uploaded}</div>
            <div className="text-xs text-muted-foreground mt-0.5">by {m.uploadedBy}</div>
            {m.flagged && (
              <div className="flex items-center gap-1 mt-2 text-warning text-[10px] font-semibold">
                <Flag className="h-3 w-3" /> Flagged
              </div>
            )}
          </div>
        ))}
        {media.length === 0 && (
          <div className="col-span-full text-center py-12 text-muted-foreground text-sm">No media files found</div>
        )}
      </div>

      {/* Detail dialog */}
      <Dialog open={!!selectedMedia} onOpenChange={() => setSelectedMedia(null)}>
        <DialogContent className="sm:max-w-[480px]">
          {selectedMedia && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  {mediaIcon(selectedMedia.type)}
                  {selectedMedia.name}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="h-48 rounded-lg bg-secondary/50 flex items-center justify-center">
                  {mediaIcon(selectedMedia.type, "h-16 w-16")}
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div><span className="text-muted-foreground text-xs">Type</span><div className="font-medium capitalize">{selectedMedia.type}</div></div>
                  <div><span className="text-muted-foreground text-xs">Size</span><div className="font-medium">{selectedMedia.size}</div></div>
                  <div><span className="text-muted-foreground text-xs">Uploaded by</span><div className="font-medium">{selectedMedia.uploadedBy}</div></div>
                  <div><span className="text-muted-foreground text-xs">Uploaded</span><div className="font-medium">{selectedMedia.uploaded}</div></div>
                  {selectedMedia.flagged && (
                    <div className="col-span-2">
                      <span className="text-warning text-xs font-semibold flex items-center gap-1"><Flag className="h-3 w-3" /> This file has been flagged for review</span>
                    </div>
                  )}
                </div>
                <div className="flex gap-2 pt-2">
                  <Button variant="outline" size="sm" className="gap-1.5 flex-1"><Eye className="h-3.5 w-3.5" /> Preview</Button>
                  <Button variant="outline" size="sm" className="gap-1.5 flex-1"><Download className="h-3.5 w-3.5" /> Download</Button>
                  <Button variant="outline" size="sm" className="gap-1.5 text-warning" onClick={() => { toast.success("File flagged"); setSelectedMedia(null); }}>
                    <Flag className="h-3.5 w-3.5" /> Flag
                  </Button>
                  <Button variant="outline" size="sm" className="gap-1.5 text-destructive" onClick={() => { toast.success("File deleted"); setSelectedMedia(null); }}>
                    <Trash2 className="h-3.5 w-3.5" /> Delete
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
