import { useState, useEffect, useCallback, useMemo } from "react";
import {
  X, ChevronLeft, ChevronRight, Play, Pause, Download,
  Flag, Trash2, User, ExternalLink, Image, Film, Mic,
  FileText, Eye, ZoomIn, AlertTriangle, MessageSquare,
} from "lucide-react";

export type GalleryMediaType = "image" | "video" | "voice" | "document";

export interface GalleryItem {
  id: number;
  type: GalleryMediaType;
  sender: string;
  time: string;
  messageText?: string;
  flagged?: boolean;
  meta?: {
    duration?: string;
    fileName?: string;
    fileSize?: string;
    dimensions?: string;
  };
}

interface MediaGalleryProps {
  items: GalleryItem[];
  initialIndex: number;
  participants: string[];
  onClose: () => void;
  onNavigateToUser?: (username: string) => void;
  onJumpToMessage?: (messageId: number) => void;
}

function GalleryVoicePlayer({ duration }: { duration: string }) {
  const [playing, setPlaying] = useState(false);
  const bars = useMemo(
    () => Array.from({ length: 48 }, () => Math.random() * 100),
    []
  );

  return (
    <div className="flex flex-col items-center justify-center gap-8 w-full max-w-md mx-auto">
      <div className="h-24 w-24 rounded-3xl bg-white/[0.08] border border-white/[0.06] flex items-center justify-center">
        <Mic className="h-10 w-10 text-white/40" />
      </div>
      <div className="w-full">
        <div className="flex items-end justify-center gap-[3px] h-20 mb-4">
          {bars.map((h, i) => (
            <div
              key={i}
              className="w-[4px] rounded-full bg-white/25 transition-all"
              style={{ height: `${h}%`, minHeight: 4 }}
            />
          ))}
        </div>
        <div className="flex items-center justify-between px-2">
          <span className="text-xs text-white/40 font-mono">0:00</span>
          <span className="text-xs text-white/40 font-mono">{duration}</span>
        </div>
      </div>
      <button
        onClick={() => setPlaying(!playing)}
        className="h-16 w-16 rounded-full bg-white/10 border border-white/10 flex items-center justify-center hover:bg-white/15 transition-all hover:scale-105 active:scale-95"
      >
        {playing ? (
          <Pause className="h-7 w-7 text-white" />
        ) : (
          <Play className="h-7 w-7 text-white ml-1" />
        )}
      </button>
    </div>
  );
}

function GalleryImageViewer({ dimensions }: { dimensions?: string }) {
  return (
    <div className="flex items-center justify-center w-full h-full relative group">
      <div className="w-[600px] h-[400px] rounded-2xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center relative overflow-hidden">
        <Image className="h-20 w-20 text-white/[0.08]" />
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="h-12 w-12 rounded-2xl bg-white/10 backdrop-blur-sm flex items-center justify-center">
            <ZoomIn className="h-5 w-5 text-white/60" />
          </div>
        </div>
        {dimensions && (
          <div className="absolute bottom-3 right-3 bg-black/50 backdrop-blur-sm text-white/60 text-[10px] font-mono font-medium px-2.5 py-1 rounded-lg">
            {dimensions}
          </div>
        )}
      </div>
    </div>
  );
}

function GalleryVideoViewer({ duration, fileSize }: { duration?: string; fileSize?: string }) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="flex items-center justify-center w-full h-full">
      <div className="w-[640px] h-[400px] rounded-2xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center relative overflow-hidden">
        <Film className="h-20 w-20 text-white/[0.08]" />
        <div className="absolute inset-0 flex items-center justify-center">
          <button
            onClick={() => setPlaying(!playing)}
            className="h-16 w-16 rounded-full bg-white/10 border border-white/10 flex items-center justify-center hover:bg-white/15 transition-all hover:scale-105 active:scale-95"
          >
            {playing ? (
              <Pause className="h-7 w-7 text-white" />
            ) : (
              <Play className="h-7 w-7 text-white ml-1" />
            )}
          </button>
        </div>
        <div className="absolute bottom-0 left-0 right-0 px-4 py-3 bg-gradient-to-t from-black/60 to-transparent flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-1 flex-1 min-w-[200px] rounded-full bg-white/20">
              <div className="h-1 w-1/3 rounded-full bg-white/70" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            {duration && (
              <span className="text-[11px] text-white/60 font-mono font-medium">{duration}</span>
            )}
            {fileSize && (
              <span className="text-[11px] text-white/40 font-mono font-medium">{fileSize}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function GalleryDocumentViewer({ fileName, fileSize }: { fileName?: string; fileSize?: string }) {
  const ext = fileName?.split(".").pop()?.toUpperCase() || "FILE";

  return (
    <div className="flex items-center justify-center w-full h-full">
      <div className="w-[340px] rounded-2xl bg-white/[0.04] border border-white/[0.06] p-8 text-center">
        <div className="h-20 w-20 rounded-2xl bg-white/[0.06] border border-white/[0.06] flex items-center justify-center mx-auto mb-6">
          <FileText className="h-9 w-9 text-white/30" />
        </div>
        <div className="text-white font-bold text-base mb-1.5">{fileName || "Unknown file"}</div>
        <div className="flex items-center justify-center gap-3 mb-6">
          <span className="text-[11px] font-bold text-white/30 bg-white/[0.06] px-2.5 py-1 rounded-lg uppercase tracking-wider">
            {ext}
          </span>
          {fileSize && (
            <span className="text-xs text-white/40 font-medium">{fileSize}</span>
          )}
        </div>
        <button className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 border border-white/10 text-white text-sm font-semibold hover:bg-white/15 transition-all active:scale-95">
          <Download className="h-4 w-4" />
          Download File
        </button>
      </div>
    </div>
  );
}

const typeIcon = {
  image: Image,
  video: Film,
  voice: Mic,
  document: FileText,
};

const typeLabel = {
  image: "Image",
  video: "Video",
  voice: "Voice Message",
  document: "Document",
};

export default function MediaGallery({
  items,
  initialIndex,
  participants,
  onClose,
  onNavigateToUser,
  onJumpToMessage,
}: MediaGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const current = items[activeIndex];

  const goNext = useCallback(() => {
    setActiveIndex((i) => (i < items.length - 1 ? i + 1 : 0));
  }, [items.length]);

  const goPrev = useCallback(() => {
    setActiveIndex((i) => (i > 0 ? i - 1 : items.length - 1));
  }, [items.length]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose, goNext, goPrev]);

  if (!current) return null;

  const Icon = typeIcon[current.type];

  return (
    <div className="fixed inset-0 z-[100] flex animate-fade-in" style={{ animationDuration: "0.2s" }}>
      {/* Backdrop — dimmed but see-through so conversation stays visible */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-[6px]"
        onClick={onClose}
      />

      {/* Content */}
      <div className="relative z-10 flex w-full h-full">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 z-20 h-10 w-10 rounded-xl bg-white/[0.06] border border-white/[0.08] flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 transition-all"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Counter */}
        <div className="absolute top-5 left-5 z-20 text-white/40 text-xs font-mono font-medium bg-white/[0.06] border border-white/[0.08] px-3 py-2 rounded-xl">
          {activeIndex + 1} / {items.length}
        </div>

        {/* Main viewer area */}
        <div className="flex-1 flex flex-col">
          {/* Viewer */}
          <div className="flex-1 relative flex items-center justify-center px-16">
            {/* Prev */}
            {items.length > 1 && (
              <button
                onClick={goPrev}
                className="absolute left-4 z-20 h-11 w-11 rounded-xl bg-white/[0.06] border border-white/[0.08] flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-all active:scale-95"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            {/* Media */}
            {current.type === "image" && (
              <GalleryImageViewer dimensions={current.meta?.dimensions} />
            )}
            {current.type === "video" && (
              <GalleryVideoViewer
                duration={current.meta?.duration}
                fileSize={current.meta?.fileSize}
              />
            )}
            {current.type === "voice" && (
              <GalleryVoicePlayer duration={current.meta?.duration || "0:00"} />
            )}
            {current.type === "document" && (
              <GalleryDocumentViewer
                fileName={current.meta?.fileName}
                fileSize={current.meta?.fileSize}
              />
            )}

            {/* Next */}
            {items.length > 1 && (
              <button
                onClick={goNext}
                className="absolute right-4 z-20 h-11 w-11 rounded-xl bg-white/[0.06] border border-white/[0.08] flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-all active:scale-95"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Thumbnail strip */}
          {items.length > 1 && (
            <div className="px-6 py-4 flex justify-center gap-2 shrink-0">
              {items.map((item, i) => {
                const ThumbIcon = typeIcon[item.type];
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveIndex(i)}
                    className={`h-14 w-14 rounded-xl flex items-center justify-center shrink-0 transition-all border ${
                      i === activeIndex
                        ? "bg-white/15 border-white/20 scale-110 shadow-lg shadow-white/5"
                        : "bg-white/[0.04] border-white/[0.06] hover:bg-white/[0.08] hover:border-white/10"
                    }`}
                  >
                    <ThumbIcon className={`h-4.5 w-4.5 ${i === activeIndex ? "text-white/70" : "text-white/25"}`} />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right info panel */}
        <div className="w-[320px] bg-black/40 backdrop-blur-lg border-l border-white/[0.06] flex flex-col shrink-0">
          {/* Header */}
          <div className="p-5 border-b border-white/[0.06]">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-xl bg-white/[0.06] border border-white/[0.06] flex items-center justify-center">
                <Icon className="h-5 w-5 text-white/40" />
              </div>
              <div>
                <div className="text-white font-bold text-sm">{typeLabel[current.type]}</div>
                <div className="text-white/40 text-[11px] font-medium">
                  from {current.sender}
                </div>
              </div>
            </div>

            {current.flagged && (
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-red-500/10 border border-red-500/15 mb-3">
                <AlertTriangle className="h-3.5 w-3.5 text-red-400 shrink-0" />
                <span className="text-[11px] font-bold text-red-400">Flagged by moderation</span>
              </div>
            )}
          </div>

          {/* Details */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {/* Info grid */}
            <div>
              <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-white/25 mb-3">Details</div>
              <div className="space-y-2.5">
                {[
                  { label: "Sender", value: current.sender },
                  { label: "Participants", value: participants.join(" & ") },
                  { label: "Time", value: current.time },
                  ...(current.meta?.fileName ? [{ label: "File Name", value: current.meta.fileName }] : []),
                  ...(current.meta?.fileSize ? [{ label: "File Size", value: current.meta.fileSize }] : []),
                  ...(current.meta?.dimensions ? [{ label: "Dimensions", value: current.meta.dimensions }] : []),
                  ...(current.meta?.duration ? [{ label: "Duration", value: current.meta.duration }] : []),
                  { label: "Type", value: typeLabel[current.type] },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between py-2 px-3 rounded-lg bg-white/[0.03] border border-white/[0.04]"
                  >
                    <span className="text-[11px] text-white/35 font-medium">{row.label}</span>
                    <span className="text-[11px] text-white/70 font-semibold">{row.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Message context */}
            {current.messageText && (
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-white/25 mb-3">Message Context</div>
                <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.04]">
                  <p className="text-xs text-white/50 italic leading-relaxed">"{current.messageText}"</p>
                  <p className="text-[10px] text-white/25 mt-2 font-medium">— {current.sender}, {current.time}</p>
                </div>
              </div>
            )}

            {/* Actions */}
            <div>
              <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-white/25 mb-3">Actions</div>
              <div className="space-y-1.5">
                {onJumpToMessage && (
                  <button
                    onClick={() => { onJumpToMessage(current.id); onClose(); }}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[12px] font-semibold text-white/60 hover:text-white hover:bg-white/[0.06] transition-all"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    Jump to Message
                  </button>
                )}
                {onNavigateToUser && (
                  <button
                    onClick={() => onNavigateToUser(current.sender)}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[12px] font-semibold text-white/60 hover:text-white hover:bg-white/[0.06] transition-all"
                  >
                    <User className="h-3.5 w-3.5" />
                    View Sender Profile
                  </button>
                )}
                <button className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[12px] font-semibold text-white/60 hover:text-white hover:bg-white/[0.06] transition-all">
                  <Eye className="h-3.5 w-3.5" />
                  Open in Conversation
                </button>
                <button className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[12px] font-semibold text-white/60 hover:text-white hover:bg-white/[0.06] transition-all">
                  <Download className="h-3.5 w-3.5" />
                  Download
                </button>
                <div className="h-px bg-white/[0.06] my-1" />
                <button className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[12px] font-semibold text-amber-400/70 hover:text-amber-400 hover:bg-amber-400/[0.06] transition-all">
                  <Flag className="h-3.5 w-3.5" />
                  Flag Media
                </button>
                <button className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[12px] font-semibold text-red-400/70 hover:text-red-400 hover:bg-red-400/[0.06] transition-all">
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove Media
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
