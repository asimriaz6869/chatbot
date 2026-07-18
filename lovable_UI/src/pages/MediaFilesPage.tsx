import { useState, useMemo } from "react";
import { PageHeader, FilterBar, TabBar, PremiumButton, StatusBadge } from "@/components/ui-shared";
import { Search, Image, Mic, Film, FileText, Play, Pause, Download, ExternalLink, Eye, Flag } from "lucide-react";
import { useNavigate } from "react-router-dom";
import MediaGallery, { GalleryItem } from "@/components/MediaGallery";

const mockImages = [
  { id: 101, user: "alex_chen", conversation: "alex_chen & emma_w", time: "2m ago", size: "1.2 MB", dimensions: "1920×1080" },
  { id: 102, user: "emma_w", conversation: "emma_w & mod_lisa", time: "15m ago", size: "800 KB", dimensions: "1280×720" },
  { id: 103, user: "jake_91", conversation: "jake_91 & sarah_m", time: "1h ago", size: "2.1 MB", dimensions: "2560×1440" },
  { id: 104, user: "sarah_m", conversation: "sarah_m & alex_chen", time: "3h ago", size: "450 KB", dimensions: "800×600" },
  { id: 105, user: "emma_w", conversation: "emma_w & jake_91", time: "5h ago", size: "1.8 MB", dimensions: "1920×1080" },
  { id: 106, user: "alex_chen", conversation: "alex_chen & mod_lisa", time: "1d ago", size: "960 KB", dimensions: "1024×768" },
];

const mockVoice = [
  { id: 201, sender: "emma_w", receiver: "alex_chen", duration: "0:15", size: "245 KB", time: "10m ago", status: "delivered" },
  { id: 202, sender: "jake_91", receiver: "sarah_m", duration: "0:32", size: "520 KB", time: "30m ago", status: "delivered" },
  { id: 203, sender: "alex_chen", receiver: "emma_w", duration: "1:02", size: "980 KB", time: "2h ago", status: "flagged" },
  { id: 204, sender: "sarah_m", receiver: "mod_lisa", duration: "0:08", size: "128 KB", time: "4h ago", status: "delivered" },
];

const mockVideos = [
  { id: 301, user: "alex_chen", conversation: "alex_chen & emma_w", duration: "1:24", size: "12.4 MB", time: "1h ago" },
  { id: 302, user: "jake_91", conversation: "jake_91 & sarah_m", duration: "0:45", size: "8.2 MB", time: "3h ago" },
  { id: 303, user: "emma_w", conversation: "emma_w & alex_chen", duration: "2:10", size: "18.6 MB", time: "1d ago" },
];

const mockDocuments = [
  { id: 401, name: "project-brief.pdf", user: "alex_chen", conversation: "alex_chen & emma_w", size: "2.3 MB", type: "PDF", time: "2h ago" },
  { id: 402, name: "meeting-notes.docx", user: "emma_w", conversation: "emma_w & mod_lisa", size: "1.1 MB", type: "DOCX", time: "5h ago" },
  { id: 403, name: "data-export.csv", user: "sarah_m", conversation: "sarah_m & jake_91", size: "456 KB", type: "CSV", time: "1d ago" },
  { id: 404, name: "screenshot.png", user: "jake_91", conversation: "jake_91 & alex_chen", size: "890 KB", type: "PNG", time: "2d ago" },
];

function VoicePlayer({ duration }: { duration: string }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="flex items-center gap-3">
      <button onClick={(e) => { e.stopPropagation(); setPlaying(!playing); }} className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0 hover:bg-primary/15 transition-colors">
        {playing ? <Pause className="h-3.5 w-3.5 text-primary" /> : <Play className="h-3.5 w-3.5 text-primary ml-0.5" />}
      </button>
      <div className="flex items-center gap-[2px] h-6 flex-1">
        {Array.from({ length: 32 }).map((_, i) => (
          <div key={i} className="w-[2px] rounded-full bg-primary/20" style={{ height: `${Math.random() * 100}%`, minHeight: 3 }} />
        ))}
      </div>
      <span className="text-xs text-muted-foreground font-mono font-medium">{duration}</span>
    </div>
  );
}

export default function MediaFilesPage() {
  const [tab, setTab] = useState("images");
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const navigate = useNavigate();

  // Build gallery items for current tab
  const galleryItems: GalleryItem[] = useMemo(() => {
    if (tab === "images") {
      return mockImages.map((img) => ({
        id: img.id, type: "image" as const, sender: img.user, time: img.time,
        meta: { fileSize: img.size, dimensions: img.dimensions },
      }));
    }
    if (tab === "voice") {
      return mockVoice.map((v) => ({
        id: v.id, type: "voice" as const, sender: v.sender, time: v.time,
        flagged: v.status === "flagged",
        meta: { duration: v.duration, fileSize: v.size },
      }));
    }
    if (tab === "videos") {
      return mockVideos.map((v) => ({
        id: v.id, type: "video" as const, sender: v.user, time: v.time,
        meta: { duration: v.duration, fileSize: v.size },
      }));
    }
    return mockDocuments.map((d) => ({
      id: d.id, type: "document" as const, sender: d.user, time: d.time,
      meta: { fileName: d.name, fileSize: d.size },
    }));
  }, [tab]);

  const participants = useMemo(() => {
    if (tab === "images") return mockImages.map((i) => i.conversation);
    if (tab === "voice") return mockVoice.map((v) => `${v.sender} & ${v.receiver}`);
    if (tab === "videos") return mockVideos.map((v) => v.conversation);
    return mockDocuments.map((d) => d.conversation);
  }, [tab]);

  const openGallery = (itemId: number) => {
    const idx = galleryItems.findIndex((g) => g.id === itemId);
    if (idx >= 0) {
      setGalleryIndex(idx);
      setGalleryOpen(true);
    }
  };

  return (
    <div className="animate-fade-in">
      <PageHeader title="Media & Files" description="Browse all shared media and documents" />

      <TabBar
        tabs={[
          { key: "images", label: "Images", count: mockImages.length },
          { key: "voice", label: "Voice", count: mockVoice.length },
          { key: "videos", label: "Videos", count: mockVideos.length },
          { key: "documents", label: "Documents", count: mockDocuments.length },
        ]}
        active={tab}
        onChange={setTab}
      />

      <FilterBar>
        <div className="flex items-center gap-2.5 bg-card border rounded-xl px-4 h-10 w-80 transition-all focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10 shadow-card">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input placeholder="Search media..." className="bg-transparent text-sm outline-none w-full placeholder:text-muted-foreground/50" />
        </div>
      </FilterBar>

      {tab === "images" && (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {mockImages.map((img) => (
            <div key={img.id} className="glass-card-interactive overflow-hidden group cursor-pointer" onClick={() => openGallery(img.id)}>
              <div className="aspect-video bg-gradient-to-br from-secondary/60 to-secondary/30 flex items-center justify-center relative">
                <Image className="h-10 w-10 text-muted-foreground/15" />
                <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/5 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <div className="flex items-center gap-2">
                    <div className="h-9 w-9 rounded-xl bg-card/90 backdrop-blur flex items-center justify-center shadow-elevated"><Eye className="h-4 w-4" /></div>
                  </div>
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold cursor-pointer hover:text-primary transition-colors" onClick={(e) => { e.stopPropagation(); navigate("/users"); }}>{img.user}</span>
                  <span className="text-2xs text-muted-foreground font-medium">{img.time}</span>
                </div>
                <div className="flex items-center justify-between mt-1.5">
                  <span className="text-2xs text-muted-foreground font-medium">{img.conversation}</span>
                  <span className="text-2xs text-muted-foreground">{img.size}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "voice" && (
        <div className="space-y-3">
          {mockVoice.map((v) => (
            <div key={v.id} className="glass-card-interactive p-5 cursor-pointer" onClick={() => openGallery(v.id)}>
              <div className="flex items-center gap-5">
                <div className="h-11 w-11 rounded-xl bg-primary/8 flex items-center justify-center shrink-0">
                  <Mic className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2.5 mb-2.5">
                    <span className="text-sm font-semibold cursor-pointer hover:text-primary transition-colors" onClick={(e) => { e.stopPropagation(); navigate("/users"); }}>{v.sender}</span>
                    <span className="text-xs text-muted-foreground">→</span>
                    <span className="text-sm font-semibold cursor-pointer hover:text-primary transition-colors" onClick={(e) => { e.stopPropagation(); navigate("/users"); }}>{v.receiver}</span>
                    {v.status === "flagged" && <StatusBadge status="Flagged" variant="danger" />}
                  </div>
                  <VoicePlayer duration={v.duration} />
                </div>
                <div className="text-right shrink-0">
                  <div className="text-2xs text-muted-foreground font-medium">{v.time}</div>
                  <div className="text-2xs text-muted-foreground">{v.size}</div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <PremiumButton variant="ghost" size="sm" icon={<ExternalLink className="h-3 w-3" />} onClick={() => navigate("/conversations")}>Conv</PremiumButton>
                  <PremiumButton variant="ghost" size="sm" icon={<Flag className="h-3 w-3" />}>Flag</PremiumButton>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "videos" && (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-5">
          {mockVideos.map((v) => (
            <div key={v.id} className="glass-card-interactive overflow-hidden group cursor-pointer" onClick={() => openGallery(v.id)}>
              <div className="aspect-video bg-gradient-to-br from-secondary/60 to-secondary/30 flex items-center justify-center relative">
                <Film className="h-10 w-10 text-muted-foreground/15" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="h-12 w-12 rounded-full bg-foreground/50 flex items-center justify-center backdrop-blur-sm group-hover:bg-foreground/65 transition-colors">
                    <Play className="h-5 w-5 text-background ml-0.5" />
                  </div>
                </div>
                <div className="absolute bottom-2.5 right-2.5 bg-foreground/70 backdrop-blur text-background text-2xs px-2 py-0.5 rounded-md font-mono font-medium">{v.duration}</div>
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold cursor-pointer hover:text-primary transition-colors" onClick={(e) => { e.stopPropagation(); navigate("/users"); }}>{v.user}</span>
                  <span className="text-2xs text-muted-foreground font-medium">{v.size}</span>
                </div>
                <span className="text-2xs text-muted-foreground font-medium">{v.conversation}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "documents" && (
        <div className="space-y-3">
          {mockDocuments.map((d) => (
            <div key={d.id} className="glass-card-interactive p-5 cursor-pointer" onClick={() => openGallery(d.id)}>
              <div className="flex items-center gap-5">
                <div className="h-11 w-11 rounded-xl bg-primary/8 flex items-center justify-center shrink-0">
                  <FileText className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold">{d.name}</div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-2xs text-muted-foreground cursor-pointer hover:text-primary transition-colors font-medium" onClick={(e) => { e.stopPropagation(); navigate("/users"); }}>{d.user}</span>
                    <span className="text-2xs text-muted-foreground">·</span>
                    <span className="text-2xs text-muted-foreground font-medium">{d.conversation}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3.5 shrink-0">
                  <StatusBadge status={d.type} variant="muted" dot={false} />
                  <span className="text-xs text-muted-foreground font-medium">{d.size}</span>
                  <span className="text-2xs text-muted-foreground">{d.time}</span>
                  <PremiumButton variant="ghost" size="sm" icon={<Download className="h-3.5 w-3.5" />}>Download</PremiumButton>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Media Gallery Overlay */}
      {galleryOpen && (
        <MediaGallery
          items={galleryItems}
          initialIndex={galleryIndex}
          participants={participants[galleryIndex]?.split(" & ") || []}
          onClose={() => setGalleryOpen(false)}
          onNavigateToUser={() => navigate("/users")}
        />
      )}
    </div>
  );
}
