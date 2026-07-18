import { useState } from "react";
import { PageHeader, StatusBadge, FilterBar, FilterButton, PremiumButton } from "@/components/ui-shared";
import { Search, Archive, Flag, Snowflake, Trash2, Play, Pause, FileText, Download, Image, Film, Mic, ExternalLink } from "lucide-react";
import { useNavigate } from "react-router-dom";
import MediaGallery, { GalleryItem } from "@/components/MediaGallery";

const mockConversations = [
  { id: 1, participants: ["alex_chen", "emma_w"], lastMessage: "Hey, are you coming tonight?", status: "active", messages: 142, time: "2m ago", avatars: ["AC", "EW"] },
  { id: 2, participants: ["jake_91", "sarah_m"], lastMessage: "That's not cool at all", status: "reported", messages: 89, time: "15m ago", avatars: ["J9", "SM"] },
  { id: 3, participants: ["toxic_player", "new_user_42"], lastMessage: "[blocked content]", status: "archived", messages: 23, time: "3h ago", avatars: ["TP", "NU"] },
  { id: 4, participants: ["emma_w", "mod_lisa"], lastMessage: "Thanks for the help!", status: "active", messages: 56, time: "30m ago", avatars: ["EW", "ML"] },
  { id: 5, participants: ["alex_chen", "jake_91"], lastMessage: "Voice message (0:32)", status: "active", messages: 201, time: "1h ago", avatars: ["AC", "J9"] },
];

type MessageType = "text" | "voice" | "image" | "video" | "document";

interface ChatMessage {
  id: number;
  sender: string;
  text: string;
  time: string;
  type: MessageType;
  meta?: { duration?: string; fileName?: string; fileSize?: string; dimensions?: string };
  flagged?: boolean;
}

const mockMessages: ChatMessage[] = [
  { id: 1, sender: "alex_chen", text: "Hey, how's it going?", time: "10:30 AM", type: "text" },
  { id: 2, sender: "emma_w", text: "Pretty good! Just finished work.", time: "10:31 AM", type: "text" },
  { id: 3, sender: "alex_chen", text: "", time: "10:32 AM", type: "image", meta: { dimensions: "1920×1080" } },
  { id: 4, sender: "emma_w", text: "", time: "10:33 AM", type: "voice", meta: { duration: "0:15" } },
  { id: 5, sender: "alex_chen", text: "Check this out!", time: "10:34 AM", type: "text" },
  { id: 6, sender: "emma_w", text: "", time: "10:35 AM", type: "video", meta: { duration: "1:24", fileSize: "12.4 MB" } },
  { id: 7, sender: "alex_chen", text: "", time: "10:36 AM", type: "document", meta: { fileName: "project-brief.pdf", fileSize: "2.3 MB" } },
  { id: 8, sender: "emma_w", text: "Sounds great, see you there!", time: "10:37 AM", type: "text" },
  { id: 9, sender: "alex_chen", text: "This is flagged content", time: "10:38 AM", type: "text", flagged: true },
];

function VoiceMessageBubble({ duration, isOwn, onClick }: { duration: string; isOwn: boolean; onClick: () => void }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="flex items-center gap-3 min-w-[200px] cursor-pointer" onClick={onClick}>
      <button onClick={(e) => { e.stopPropagation(); setPlaying(!playing); }} className={`h-9 w-9 rounded-full flex items-center justify-center shrink-0 transition-colors ${isOwn ? "bg-primary-foreground/20 hover:bg-primary-foreground/30" : "bg-primary/10 hover:bg-primary/15"}`}>
        {playing ? <Pause className={`h-3.5 w-3.5 ${isOwn ? "text-primary-foreground" : "text-primary"}`} /> : <Play className={`h-3.5 w-3.5 ${isOwn ? "text-primary-foreground" : "text-primary"}`} />}
      </button>
      <div className="flex-1">
        <div className="flex items-center gap-[2px] h-7">
          {Array.from({ length: 28 }).map((_, i) => (
            <div key={i} className={`w-[3px] rounded-full transition-all ${isOwn ? "bg-primary-foreground/30" : "bg-primary/25"}`} style={{ height: `${Math.random() * 100}%`, minHeight: 4 }} />
          ))}
        </div>
        <span className={`text-[10px] font-mono font-medium ${isOwn ? "text-primary-foreground/60" : "text-muted-foreground"}`}>{duration}</span>
      </div>
    </div>
  );
}

function ImageBubble({ onClick }: { onClick: () => void }) {
  return (
    <div className="rounded-xl overflow-hidden bg-secondary/40 w-52 h-36 flex items-center justify-center cursor-pointer hover:opacity-80 transition-opacity group" onClick={onClick}>
      <Image className="h-8 w-8 text-muted-foreground/20 group-hover:scale-110 transition-transform" />
    </div>
  );
}

function VideoBubble({ duration, fileSize, isOwn, onClick }: { duration: string; fileSize: string; isOwn: boolean; onClick: () => void }) {
  return (
    <div className="rounded-xl overflow-hidden bg-secondary/40 w-60 cursor-pointer hover:opacity-90 transition-opacity" onClick={onClick}>
      <div className="h-36 flex items-center justify-center relative">
        <Film className="h-8 w-8 text-muted-foreground/20" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-11 w-11 rounded-full bg-foreground/60 flex items-center justify-center backdrop-blur-sm hover:bg-foreground/70 transition-colors">
            <Play className="h-4 w-4 text-background ml-0.5" />
          </div>
        </div>
        <div className="absolute bottom-2 right-2 bg-foreground/70 backdrop-blur text-background text-2xs px-2 py-0.5 rounded-md font-mono font-medium">{duration}</div>
      </div>
      <div className="px-3 py-2.5 flex items-center justify-between border-t">
        <span className={`text-[10px] font-medium ${isOwn ? "text-primary-foreground/60" : "text-muted-foreground"}`}>Video</span>
        <span className={`text-[10px] font-medium ${isOwn ? "text-primary-foreground/60" : "text-muted-foreground"}`}>{fileSize}</span>
      </div>
    </div>
  );
}

function DocumentBubble({ fileName, fileSize, isOwn, onClick }: { fileName: string; fileSize: string; isOwn: boolean; onClick: () => void }) {
  return (
    <div className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer hover:opacity-90 transition-opacity ${isOwn ? "border-primary-foreground/10 bg-primary-foreground/5" : "border-border bg-card"}`} onClick={onClick}>
      <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${isOwn ? "bg-primary-foreground/10" : "bg-primary/8"}`}>
        <FileText className={`h-5 w-5 ${isOwn ? "text-primary-foreground/70" : "text-primary"}`} />
      </div>
      <div className="flex-1 min-w-0">
        <div className={`text-sm font-semibold truncate ${isOwn ? "text-primary-foreground" : ""}`}>{fileName}</div>
        <div className={`text-[10px] font-medium ${isOwn ? "text-primary-foreground/60" : "text-muted-foreground"}`}>{fileSize}</div>
      </div>
      <Download className={`h-4 w-4 shrink-0 ${isOwn ? "text-primary-foreground/50" : "text-muted-foreground"}`} />
    </div>
  );
}

export default function ConversationsPage() {
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState<typeof mockConversations[0] | null>(null);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const navigate = useNavigate();

  const filtered = mockConversations.filter((c) => filter === "all" || c.status === filter);

  // Build gallery items from media messages
  const mediaMessages = mockMessages.filter((m) => m.type !== "text");
  const galleryItems: GalleryItem[] = mediaMessages.map((m) => ({
    id: m.id,
    type: m.type as GalleryItem["type"],
    sender: m.sender,
    time: m.time,
    messageText: m.text || undefined,
    flagged: m.flagged,
    meta: m.meta,
  }));

  const openGallery = (messageId: number) => {
    const idx = galleryItems.findIndex((g) => g.id === messageId);
    if (idx >= 0) {
      setGalleryIndex(idx);
      setGalleryOpen(true);
    }
  };

  return (
    <div className="animate-fade-in">
      <PageHeader title="Conversations" description="Browse and moderate conversations" />

      <FilterBar>
        <div className="flex items-center gap-2.5 bg-card border rounded-xl px-4 h-10 w-80 transition-all focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10 shadow-card">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input placeholder="Search conversations..." className="bg-transparent text-sm outline-none w-full placeholder:text-muted-foreground/50" />
        </div>
        {["all", "active", "reported", "archived"].map((f) => (
          <FilterButton key={f} active={filter === f} onClick={() => setFilter(f)}>{f.charAt(0).toUpperCase() + f.slice(1)}</FilterButton>
        ))}
      </FilterBar>

      <div className="flex gap-6 h-[calc(100vh-260px)]">
        {/* List */}
        <div className="w-[380px] glass-card overflow-hidden shrink-0 flex flex-col">
          <div className="flex-1 overflow-y-auto">
            {filtered.map((c) => (
              <div
                key={c.id}
                className={`px-5 py-5 cursor-pointer transition-all duration-150 border-b last:border-0 ${selected?.id === c.id ? "bg-primary/[0.04] border-l-[3px] border-l-primary" : "border-l-[3px] border-l-transparent hover:bg-secondary/40"}`}
                onClick={() => setSelected(c)}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex -space-x-2">
                      {c.avatars.map((a, i) => (
                        <div key={i} className="h-8 w-8 rounded-xl bg-secondary border-2 border-card flex items-center justify-center text-2xs font-bold text-muted-foreground">
                          {a}
                        </div>
                      ))}
                    </div>
                    <span className="text-sm font-bold">{c.participants.join(" & ")}</span>
                  </div>
                  <span className="text-2xs text-muted-foreground font-medium">{c.time}</span>
                </div>
                <p className="text-sm text-muted-foreground truncate ml-[52px]">{c.lastMessage}</p>
                <div className="flex items-center gap-2.5 mt-2.5 ml-[52px]">
                  <StatusBadge status={c.status} variant={c.status === "active" ? "success" : c.status === "reported" ? "danger" : "muted"} />
                  <span className="text-2xs text-muted-foreground font-medium">{c.messages} messages</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chat view */}
        <div className="flex-1 glass-card flex flex-col overflow-hidden">
          {selected ? (
            <>
              <div className="px-5 py-3 border-b flex items-center gap-4 shrink-0">
                <div className="flex -space-x-2 shrink-0">
                  {selected.avatars.map((a, i) => (
                    <div key={i} className="h-8 w-8 rounded-xl bg-secondary border-2 border-card flex items-center justify-center text-2xs font-bold text-muted-foreground">
                      {a}
                    </div>
                  ))}
                </div>
                <div className="min-w-0 shrink-0">
                  <h3 className="font-bold text-[13px] leading-tight">{selected.participants.join(" & ")}</h3>
                  <p className="text-2xs text-muted-foreground font-medium">{selected.messages} msgs · {selected.status}</p>
                </div>
                <div className="h-5 w-px bg-border shrink-0" />
                <div className="flex items-center gap-1 flex-1 min-w-0 overflow-x-auto">
                  <PremiumButton variant="ghost" size="sm" icon={<Archive className="h-3.5 w-3.5" />}>Archive</PremiumButton>
                  <PremiumButton variant="ghost" size="sm" icon={<Snowflake className="h-3.5 w-3.5" />}>Freeze</PremiumButton>
                  <PremiumButton variant="ghost" size="sm" icon={<Flag className="h-3.5 w-3.5" />}>Flag</PremiumButton>
                  <PremiumButton variant="danger" size="sm" icon={<Trash2 className="h-3.5 w-3.5" />}>Delete</PremiumButton>
                </div>
              </div>
              <div className="flex-1 p-6 space-y-5 overflow-y-auto bg-secondary/20">
                {mockMessages.map((m) => {
                  const isOwn = m.sender === selected.participants[1];
                  return (
                    <div key={m.id} className={`flex ${isOwn ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-sm ${isOwn ? "items-end" : "items-start"} flex flex-col`}>
                        <div className={`text-2xs font-semibold mb-1.5 ${isOwn ? "text-right" : ""}`}>
                          <span className="text-muted-foreground cursor-pointer hover:text-primary transition-colors" onClick={() => navigate("/users")}>
                            {m.sender}
                          </span>
                        </div>
                        <div className={`px-4 py-3.5 rounded-2xl ${
                          m.flagged
                            ? "bg-destructive/8 border border-destructive/15"
                            : isOwn
                              ? "bg-primary text-primary-foreground shadow-sm"
                              : "bg-card border shadow-card"
                        } ${m.type !== "text" ? "p-2.5" : ""}`}>
                          {m.flagged && (
                            <div className="flex items-center gap-1.5 text-destructive text-2xs font-bold mb-1.5">
                              <Flag className="h-3 w-3" /> Flagged by moderation
                            </div>
                          )}
                          {m.type === "text" && <div className="text-sm leading-relaxed">{m.text}</div>}
                          {m.type === "voice" && <VoiceMessageBubble duration={m.meta?.duration || ""} isOwn={isOwn} onClick={() => openGallery(m.id)} />}
                          {m.type === "image" && <ImageBubble onClick={() => openGallery(m.id)} />}
                          {m.type === "video" && <VideoBubble duration={m.meta?.duration || ""} fileSize={m.meta?.fileSize || ""} isOwn={isOwn} onClick={() => openGallery(m.id)} />}
                          {m.type === "document" && <DocumentBubble fileName={m.meta?.fileName || ""} fileSize={m.meta?.fileSize || ""} isOwn={isOwn} onClick={() => openGallery(m.id)} />}
                        </div>
                        <div className={`text-[10px] mt-1.5 text-muted-foreground font-medium ${isOwn ? "text-right" : ""}`}>{m.time}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
              <div className="h-16 w-16 rounded-2xl bg-secondary flex items-center justify-center mb-5">
                <Mic className="h-7 w-7 text-muted-foreground/25" />
              </div>
              <h3 className="font-bold text-base mb-1.5">No conversation selected</h3>
              <p className="text-sm text-muted-foreground font-medium">Select a conversation from the list to view messages</p>
            </div>
          )}
        </div>
      </div>

      {/* Media Gallery Overlay */}
      {galleryOpen && selected && (
        <MediaGallery
          items={galleryItems}
          initialIndex={galleryIndex}
          participants={selected.participants}
          onClose={() => setGalleryOpen(false)}
          onNavigateToUser={() => navigate("/users")}
          onJumpToMessage={(id) => {
            setGalleryOpen(false);
            // Scroll to message logic could go here
          }}
        />
      )}
    </div>
  );
}
