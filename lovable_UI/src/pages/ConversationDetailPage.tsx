import { useParams, useNavigate } from "react-router-dom";
import { projectDataApi } from "@/lib/api/projectData";
import {
  toMockConversation,
  toMockMedia,
  toMockMessage,
  toMockReport,
  toMockUser,
} from "@/lib/api/projectDataMappers";
import type { MockConversation, MockMedia, MockMessage, MockReport, MockUser } from "@/stores/mockData";
import { useProjects } from "@/hooks/useProjectStore";
import {
  ArrowLeft, MessageSquare, MoreHorizontal, Circle, FileImage, FileAudio,
  Film, FileText, Flag, Trash2, Eye, ShieldBan, Mic, Users, Shield,
  AlertTriangle, Download, Lock, Archive, CheckCircle2, Ban, UserX,
  Play, Volume2, File, Image as ImageIcon, Video, Clock,
  ExternalLink, Search as SearchIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import MediaGallery, { GalleryItem } from "@/components/MediaGallery";

/* ── helpers ── */
const mediaIcon = (type: string, cls = "h-4 w-4") => {
  switch (type) {
    case "image": return <FileImage className={`${cls} text-primary`} />;
    case "voice": return <FileAudio className={`${cls} text-warning`} />;
    case "video": return <Film className={`${cls} text-destructive`} />;
    default: return <FileText className={`${cls} text-muted-foreground`} />;
  }
};

function formatTime(ts: string) {
  return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function formatDate(ts: string) {
  const d = new Date(ts);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
}

function getDirectTitle(participants: string[], usersById: Map<string, MockUser>) {
  if (participants.length !== 2) return null;
  const a = usersById.get(participants[0]);
  const b = usersById.get(participants[1]);
  if (!a || !b) return null;
  return `${a.name} ↔ ${b.name}`;
}

function buildMsgReports(
  conversationId: string,
  reports: MockReport[],
  usersById: Map<string, MockUser>,
): Record<string, { reason: string; reporter: string; reporterName: string; reportedUser: string; status: string; time: string; reportId: string }> {
  const result: Record<string, { reason: string; reporter: string; reporterName: string; reportedUser: string; status: string; time: string; reportId: string }> = {};
  reports.forEach(r => {
    if (r.conversationId === conversationId && r.reportedMessageId) {
      const reporter = usersById.get(r.reporterId);
      const reported = usersById.get(r.reportedUserId);
      result[r.reportedMessageId] = {
        reason: r.description,
        reporter: reporter?.name || r.reporter,
        reporterName: reporter?.name || r.reporter,
        reportedUser: reported?.name || r.reportedUser,
        status: r.status,
        time: r.time,
        reportId: r.id,
      };
    }
  });
  return result;
}

type TabKey = "messages" | "media" | "participants" | "reports" | "moderation";

export default function ConversationDetailPage() {
  const { projectId, conversationId } = useParams();
  const navigate = useNavigate();
  const { projects } = useProjects();
  const project = projects.find(p => p.id === projectId);

  const [conversation, setConversation] = useState<MockConversation | null>(null);
  const [messages, setMessages] = useState<MockMessage[]>([]);
  const [users, setUsers] = useState<MockUser[]>([]);
  const [allMedia, setAllMedia] = useState<MockMedia[]>([]);
  const [allReports, setAllReports] = useState<MockReport[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<TabKey>("messages");
  const [galleryIndex, setGalleryIndex] = useState<number | null>(null);
  const [deletedMsgs, setDeletedMsgs] = useState<Set<string>>(new Set());
  const [flaggedMsgs, setFlaggedMsgs] = useState<Set<string>>(new Set());
  const [mediaFilter, setMediaFilter] = useState<string>("all");
  const [resolvedReports, setResolvedReports] = useState<Set<string>>(new Set());
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!projectId || !conversationId || !project) return;
    let cancelled = false;
    setLoading(true);

    void (async () => {
      try {
        const [convoRes, msgRes, usersRes, mediaRes, reportsRes] = await Promise.all([
          projectDataApi.conversation(projectId, conversationId),
          projectDataApi.messages(projectId, conversationId),
          projectDataApi.users(projectId),
          projectDataApi.media(projectId),
          projectDataApi.reports(projectId),
        ]);
        if (cancelled) return;
        setConversation(toMockConversation(convoRes.conversation, project.name));
        setMessages(msgRes.items.map(toMockMessage));
        setUsers(usersRes.items.map((u) => toMockUser(u, project.name)));
        setAllMedia(mediaRes.items.map((m) => toMockMedia(m, project.name)));
        setAllReports(reportsRes.items.map((r) => toMockReport(r, project.name)));
      } catch {
        if (!cancelled) {
          setConversation(null);
          setMessages([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [projectId, conversationId, project]);

  useEffect(() => {
    if (activeTab === "messages") {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [activeTab, messages.length]);

  const usersById = useMemo(() => {
    const map = new Map<string, MockUser>();
    users.forEach((u) => map.set(u.id, u));
    return map;
  }, [users]);

  if (loading) {
    return <div className="py-24 text-center text-muted-foreground">Loading conversation...</div>;
  }

  if (!project || !conversation) {
    return (
      <div className="py-24 text-center text-muted-foreground">
        <p>Conversation not found</p>
        <Button variant="outline" className="mt-4" onClick={() => navigate(`/projects/${projectId}/conversations`)}>Back to Conversations</Button>
      </div>
    );
  }

  const participants = conversation.participants.map(id => usersById.get(id)).filter(Boolean) as MockUser[];
  const conversationMedia = allMedia.filter(m => m.conversationId === conversationId);
  const conversationReports = allReports.filter(r => r.conversationId === conversationId);
  const directTitle = conversation.type === "direct" ? getDirectTitle(conversation.participants, usersById) : null;
  const displayTitle = directTitle || conversation.title;
  const msgReports = buildMsgReports(conversation.id, allReports, usersById);

  const galleryItems: GalleryItem[] = conversationMedia.map((m, i) => ({
    id: i,
    type: m.type,
    sender: m.uploadedBy,
    time: m.uploaded,
    messageText: `Shared in ${conversation.title}`,
    flagged: m.flagged,
    meta: {
      fileName: m.name,
      fileSize: m.size,
      dimensions: m.type === "image" ? "1920 × 1080" : undefined,
      duration: m.type === "voice" ? "0:42" : m.type === "video" ? "2:15" : undefined,
    },
  }));

  const participantNames = participants.map(u => u?.name || "").filter(Boolean);
  const visibleMessages = messages.filter(m => !deletedMsgs.has(m.id));

  // Group messages by date
  const groupedMessages: { date: string; msgs: typeof visibleMessages }[] = [];
  let lastDate = "";
  visibleMessages.forEach(msg => {
    const d = formatDate(msg.timestamp);
    if (d !== lastDate) {
      groupedMessages.push({ date: d, msgs: [] });
      lastDate = d;
    }
    groupedMessages[groupedMessages.length - 1].msgs.push(msg);
  });

  const handleDelete = (id: string) => {
    setDeletedMsgs(prev => new Set(prev).add(id));
    toast.success("Message deleted");
  };

  const handleFlag = (id: string) => {
    setFlaggedMsgs(prev => {
      const next = new Set(prev);
      if (next.has(id)) { next.delete(id); toast.success("Flag removed"); }
      else { next.add(id); toast.success("Message flagged"); }
      return next;
    });
  };

  // Filtered media
  const filteredMedia = mediaFilter === "all" ? conversationMedia : conversationMedia.filter(m => m.type === mediaFilter);

  // Reports connected to messages — built dynamically from API reports
  const msgReportsMap = msgReports;
  const messageReports = Object.entries(msgReportsMap).map(([msgId, rpt]) => {
    const msg = messages.find(m => m.id === msgId);
    return { msgId, msg, reason: rpt.reason, reporter: rpt.reporter, reporterName: rpt.reporterName, reportedUser: rpt.reportedUser, status: rpt.status, time: rpt.time, reportId: rpt.reportId };
  });

  const tabs: { key: TabKey; label: string; icon: typeof MessageSquare; count?: number }[] = [
    { key: "messages", label: "Messages", icon: MessageSquare, count: visibleMessages.length },
    { key: "media", label: "Media", icon: ImageIcon, count: conversationMedia.length },
    { key: "participants", label: "Participants", icon: Users, count: participants.length },
    { key: "reports", label: "Reports", icon: AlertTriangle, count: messageReports.length },
    { key: "moderation", label: "Moderation", icon: Shield, count: flaggedMsgs.size },
  ];

  return (
    <div className="animate-fade-in flex flex-col" style={{ height: "calc(100vh - 100px)" }}>
      {/* ── Header ── */}
      <div className="flex items-center justify-between pb-3 border-b shrink-0">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => navigate(`/projects/${projectId}/conversations`)}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className={cn(
            "h-10 w-10 rounded-xl flex items-center justify-center shrink-0",
            conversation.type === "direct" ? "bg-primary/10" : conversation.type === "support" ? "bg-warning/10" : "bg-accent"
          )}>
            <MessageSquare className={cn("h-5 w-5", conversation.type === "direct" ? "text-primary" : conversation.type === "support" ? "text-warning" : "text-muted-foreground")} />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg font-bold leading-none">{displayTitle}</h1>
              <span className={cn(
                "text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider",
                conversation.type === "direct" ? "bg-primary/10 text-primary" : conversation.type === "support" ? "bg-warning/10 text-warning" : "bg-accent text-accent-foreground"
              )}>{conversation.type}</span>
              <span className={cn(
                "flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider",
                conversation.status === "active" ? "bg-success/10 text-success" : conversation.status === "idle" ? "bg-warning/10 text-warning" : "bg-muted text-muted-foreground"
              )}>
                <Circle className="h-1.5 w-1.5 fill-current" />
                {conversation.status}
              </span>
              {messageReports.length > 0 && (
                <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-destructive/10 text-destructive">
                  <AlertTriangle className="h-3 w-3" /> {messageReports.length} reports
                </span>
              )}
              {flaggedMsgs.size > 0 && (
                <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-warning/10 text-warning">
                  <Flag className="h-3 w-3" /> {flaggedMsgs.size} flagged
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">{conversation.participantCount} participants · {project.name}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <Button variant="outline" size="sm" className="gap-1.5 text-xs h-8" onClick={() => setActiveTab("participants")}>
            <Users className="h-3.5 w-3.5" /> Members
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-1.5 text-xs h-8">
                <Shield className="h-3.5 w-3.5" /> Moderate
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => toast.success("Conversation locked")}><Lock className="h-3.5 w-3.5 mr-2" /> Lock Conversation</DropdownMenuItem>
              <DropdownMenuItem onClick={() => toast.success("Conversation muted")}><Mic className="h-3.5 w-3.5 mr-2" /> Mute Conversation</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive" onClick={() => toast.success("Conversation archived")}><Archive className="h-3.5 w-3.5 mr-2" /> Archive</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="flex items-center gap-0.5 border-b shrink-0 mt-1">
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              "flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors",
              activeTab === tab.key ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            <tab.icon className="h-3.5 w-3.5" />
            {tab.label}
            {tab.count !== undefined && (
              <span className={cn(
                "text-[10px] font-bold px-1.5 py-0.5 rounded-full",
                activeTab === tab.key ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground",
                tab.key === "reports" && messageReports.length > 0 && activeTab !== tab.key && "bg-destructive/10 text-destructive"
              )}>{tab.count}</span>
            )}
          </button>
        ))}
      </div>

      {/* ══════ MESSAGES TAB ══════ */}
      {activeTab === "messages" && (
        <div className="flex-1 overflow-hidden rounded-xl border bg-card mt-3 flex flex-col">
          <div className="flex-1 overflow-y-auto px-4 lg:px-8 py-4">
            {groupedMessages.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground text-sm">No messages in this conversation</div>
            ) : groupedMessages.map((group, gi) => (
              <div key={gi}>
                <div className="flex items-center gap-3 my-5">
                  <div className="flex-1 h-px bg-border" />
                  <span className="text-[11px] font-semibold text-muted-foreground bg-card px-3 py-1 rounded-full border">{group.date}</span>
                  <div className="flex-1 h-px bg-border" />
                </div>
                {group.msgs.map((msg, mi) => {
                  const isFlagged = flaggedMsgs.has(msg.id);
                  const msgReport = msgReportsMap[msg.id];
                  const prevMsg = mi > 0 ? group.msgs[mi - 1] : null;
                  const isSameSender = prevMsg?.senderId === msg.senderId;
                  const isFirstUser = msg.senderId === "u1";

                  return (
                    <div
                      key={msg.id}
                      className={cn("flex gap-2.5 group", isFirstUser ? "flex-row-reverse" : "", isSameSender ? "mt-0.5" : "mt-4")}
                    >
                      {!isSameSender ? (
                        <div className={cn(
                          "h-8 w-8 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 mt-1",
                          isFirstUser ? "bg-primary/15 text-primary" : "bg-accent text-muted-foreground"
                        )}>{msg.senderAvatar}</div>
                      ) : <div className="w-8 shrink-0" />}

                      <div className={cn("max-w-[70%] min-w-[120px]", isFirstUser ? "items-end" : "items-start")}>
                        {!isSameSender && (
                          <div className={cn("flex items-center gap-2 mb-1", isFirstUser ? "flex-row-reverse" : "")}>
                            <span className="text-xs font-semibold">{msg.senderName}</span>
                            {(() => { const u = usersById.get(msg.senderId); return u?.role && u.role !== "User" ? (
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-secondary text-muted-foreground uppercase">{u.role}</span>
                            ) : null; })()}
                            <span className="text-[10px] text-muted-foreground">{formatTime(msg.timestamp)}</span>
                          </div>
                        )}

                        <div className="relative group/bubble">
                          <div className={cn(
                            "rounded-2xl px-3.5 py-2 text-sm leading-relaxed relative",
                            isFirstUser ? "bg-primary text-primary-foreground rounded-tr-md" : "bg-secondary/80 text-foreground rounded-tl-md",
                            isFlagged && "ring-2 ring-warning/50",
                            msgReport && "ring-2 ring-destructive/50"
                          )}>
                            {/* Report indicator */}
                            {msgReport && (
                              <div className={cn(
                                "flex items-center gap-1.5 text-[10px] font-semibold mb-1.5 pb-1.5 border-b",
                                isFirstUser ? "text-primary-foreground/70 border-primary-foreground/20" : "text-destructive border-destructive/20"
                              )}>
                                <AlertTriangle className="h-3 w-3" />
                                <span>Reported: {msgReport.reason}</span>
                                <span className={cn(
                                  "ml-auto text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase",
                                  msgReport.status === "pending" ? "bg-destructive/20 text-destructive" : "bg-warning/20 text-warning"
                                )}>{msgReport.status.replace("_", " ")}</span>
                              </div>
                            )}
                            {isFlagged && !msgReport && (
                              <div className={cn(
                                "flex items-center gap-1 text-[10px] font-semibold mb-1",
                                isFirstUser ? "text-primary-foreground/70" : "text-warning"
                              )}>
                                <Flag className="h-3 w-3" /> Flagged for review
                              </div>
                            )}
                            <p>{msg.content}</p>

                            {msg.type !== "text" && (
                              <div className={cn(
                                "mt-2 inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs cursor-pointer transition-colors",
                                isFirstUser ? "bg-primary-foreground/10 hover:bg-primary-foreground/20" : "bg-background/60 hover:bg-background border"
                              )}>
                                {msg.type === "image" && <ImageIcon className="h-3.5 w-3.5" />}
                                {msg.type === "voice" && (
                                  <>
                                    <Play className="h-3 w-3" />
                                    <div className="flex items-center gap-0.5">
                                      {Array.from({ length: 20 }).map((_, i) => (
                                        <div key={i} className={cn("w-[2px] rounded-full", isFirstUser ? "bg-primary-foreground/40" : "bg-muted-foreground/40")} style={{ height: `${4 + Math.random() * 12}px` }} />
                                      ))}
                                    </div>
                                    <span className="ml-1">0:42</span>
                                  </>
                                )}
                                {msg.type === "file" && <File className="h-3.5 w-3.5" />}
                                {msg.type !== "voice" && <span className="font-medium capitalize">{msg.type}</span>}
                              </div>
                            )}

                            {isSameSender && (
                              <span className={cn(
                                "text-[9px] mt-0.5 block",
                                isFirstUser ? "text-primary-foreground/50 text-right" : "text-muted-foreground"
                              )}>{formatTime(msg.timestamp)}</span>
                            )}
                          </div>

                          {/* Hover actions */}
                          <div className={cn(
                            "absolute top-0 opacity-0 group-hover/bubble:opacity-100 transition-opacity flex items-center gap-0.5 bg-card border rounded-lg shadow-lg p-0.5 z-10",
                            isFirstUser ? "left-0 -translate-x-full -ml-1" : "right-0 translate-x-full ml-1"
                          )}>
                            <button onClick={() => handleFlag(msg.id)} className={cn("h-7 w-7 rounded-md flex items-center justify-center transition-colors", isFlagged ? "bg-warning/10 text-warning" : "hover:bg-secondary text-muted-foreground")} title="Flag">
                              <Flag className="h-3.5 w-3.5" />
                            </button>
                            <button onClick={() => toast.info("Report submitted")} className="h-7 w-7 rounded-md flex items-center justify-center hover:bg-secondary text-muted-foreground transition-colors" title="Report">
                              <AlertTriangle className="h-3.5 w-3.5" />
                            </button>
                            <button onClick={() => toast.success("Viewing profile")} className="h-7 w-7 rounded-md flex items-center justify-center hover:bg-secondary text-muted-foreground transition-colors" title="View profile">
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <button className="h-7 w-7 rounded-md flex items-center justify-center hover:bg-secondary text-muted-foreground transition-colors">
                                  <MoreHorizontal className="h-3.5 w-3.5" />
                                </button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-44">
                                <DropdownMenuItem onClick={() => handleFlag(msg.id)}>
                                  <Flag className="h-3.5 w-3.5 mr-2" /> {isFlagged ? "Remove Flag" : "Flag Message"}
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => toast.info("Report submitted")}>
                                  <AlertTriangle className="h-3.5 w-3.5 mr-2" /> Report Message
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={() => toast.success("User blocked")}>
                                  <Ban className="h-3.5 w-3.5 mr-2" /> Block Sender
                                </DropdownMenuItem>
                                <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(msg.id)}>
                                  <Trash2 className="h-3.5 w-3.5 mr-2" /> Delete Message
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          <div className="border-t px-4 py-2.5 flex items-center gap-2 bg-secondary/30">
            <Shield className="h-4 w-4 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">Admin monitoring mode — hover messages for moderation actions</span>
          </div>
        </div>
      )}

      {/* ══════ MEDIA TAB ══════ */}
      {activeTab === "media" && (
        <div className="flex-1 overflow-y-auto mt-3 space-y-4">
          {/* Filter bar */}
          <div className="flex items-center gap-2">
            {["all", "image", "voice", "video", "document"].map(f => (
              <Button key={f} variant={mediaFilter === f ? "default" : "outline"} size="sm" className="text-xs h-7 px-2.5 capitalize" onClick={() => setMediaFilter(f)}>
                {f === "all" ? "All" : f === "image" ? "Images" : f === "voice" ? "Voice" : f === "video" ? "Videos" : "Documents"}
                <span className="ml-1 text-[10px] opacity-70">
                  ({f === "all" ? conversationMedia.length : conversationMedia.filter(m => m.type === f).length})
                </span>
              </Button>
            ))}
          </div>

          {filteredMedia.length === 0 ? (
            <div className="rounded-xl border bg-card p-12 text-center text-muted-foreground text-sm">No {mediaFilter === "all" ? "" : mediaFilter + " "}media shared</div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
              {filteredMedia.map((m, idx) => (
                <div key={m.id} className="rounded-xl border bg-card overflow-hidden cursor-pointer hover:border-primary/30 hover:shadow-md transition-all group">
                  <div className="h-28 bg-secondary/50 flex items-center justify-center relative" onClick={() => setGalleryIndex(conversationMedia.indexOf(m))}>
                    {mediaIcon(m.type, "h-8 w-8")}
                    {m.flagged && <div className="absolute top-2 right-2"><Flag className="h-3 w-3 text-warning" /></div>}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                      <Eye className="h-5 w-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </div>
                  <div className="p-2.5">
                    <div className="text-xs font-medium truncate">{m.name}</div>
                    <div className="text-[11px] text-muted-foreground mt-0.5">{m.size} · {m.uploaded}</div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-[10px] text-muted-foreground">{m.uploadedBy}</span>
                      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={(e) => { e.stopPropagation(); toast.success("Downloaded"); }} className="h-6 w-6 rounded flex items-center justify-center hover:bg-secondary"><Download className="h-3 w-3 text-muted-foreground" /></button>
                        <button onClick={(e) => { e.stopPropagation(); toast.success("Flagged"); }} className="h-6 w-6 rounded flex items-center justify-center hover:bg-secondary"><Flag className="h-3 w-3 text-muted-foreground" /></button>
                        <button onClick={(e) => { e.stopPropagation(); toast.success("Deleted"); }} className="h-6 w-6 rounded flex items-center justify-center hover:bg-secondary"><Trash2 className="h-3 w-3 text-destructive" /></button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ══════ PARTICIPANTS TAB ══════ */}
      {activeTab === "participants" && (
        <div className="flex-1 overflow-y-auto mt-3">
          <div className="rounded-xl border bg-card overflow-hidden">
            <div className="px-4 py-3 border-b bg-secondary/30 flex items-center justify-between">
              <span className="text-sm font-semibold">{participants.length} Participants</span>
            </div>
            <div className="divide-y">
              {participants.map(u => u && (
                <div key={u.id} className="px-4 py-3 flex items-center gap-3 hover:bg-secondary/20 transition-all group">
                  <div className="relative">
                    <div className="h-9 w-9 rounded-full bg-primary/[0.08] flex items-center justify-center text-[11px] font-bold text-primary">{u.avatar}</div>
                    <span className={cn(
                      "absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-card",
                      u.status === "online" ? "bg-success" : u.status === "away" ? "bg-warning" : "bg-muted-foreground/40"
                    )} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold">{u.name}</div>
                    <div className="text-xs text-muted-foreground">{u.email}</div>
                  </div>
                  <span className={cn(
                    "text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider",
                    u.role === "Admin" ? "bg-primary/10 text-primary" : u.role === "Moderator" ? "bg-warning/10 text-warning" : u.role === "Support" ? "bg-success/10 text-success" : "bg-secondary text-muted-foreground"
                  )}>{u.role}</span>
                  <div className="flex items-center gap-1.5">
                    <Circle className={cn("h-2 w-2 fill-current", u.status === "online" ? "text-success" : u.status === "away" ? "text-warning" : "text-muted-foreground/40")} />
                    <span className="text-xs capitalize text-muted-foreground">{u.status}</span>
                  </div>
                  <div className="text-xs text-muted-foreground">{u.joinedAt}</div>
                  <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => toast.success("Viewing profile")} className="h-7 w-7 rounded-md flex items-center justify-center hover:bg-secondary text-muted-foreground" title="View Profile"><Eye className="h-3.5 w-3.5" /></button>
                    <button onClick={() => toast.success("Inspecting conversations")} className="h-7 w-7 rounded-md flex items-center justify-center hover:bg-secondary text-muted-foreground" title="User's Conversations"><ExternalLink className="h-3.5 w-3.5" /></button>
                    {conversation.type !== "direct" && (
                      <button onClick={() => toast.success("User removed")} className="h-7 w-7 rounded-md flex items-center justify-center hover:bg-secondary text-muted-foreground" title="Remove"><UserX className="h-3.5 w-3.5" /></button>
                    )}
                    <button onClick={() => toast.success("User blocked")} className="h-7 w-7 rounded-md flex items-center justify-center hover:bg-destructive/10 text-destructive" title="Block"><Ban className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ══════ REPORTS TAB ══════ */}
      {activeTab === "reports" && (
        <div className="flex-1 overflow-y-auto mt-3 space-y-4">
          <div className="rounded-xl border bg-card overflow-hidden">
            <div className="px-4 py-3 border-b bg-secondary/30 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-destructive" />
              <span className="text-sm font-semibold">Message Reports</span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-destructive/10 text-destructive ml-auto">{messageReports.filter(r => !resolvedReports.has(r.msgId)).length} open</span>
            </div>

            {messageReports.length === 0 ? (
              <div className="p-12 text-center text-sm text-muted-foreground">No reports for this conversation</div>
            ) : (
              <div className="divide-y">
                {messageReports.map(report => {
                  const isResolved = resolvedReports.has(report.msgId);
                  return (
                    <div key={report.msgId} className={cn("px-4 py-4 space-y-3", isResolved && "opacity-50")}>
                      {/* Report header */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className={cn(
                            "text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider",
                            isResolved ? "bg-success/10 text-success" : report.status === "pending" ? "bg-destructive/10 text-destructive" : "bg-warning/10 text-warning"
                          )}>{isResolved ? "resolved" : report.status.replace("_", " ")}</span>
                          <span className="text-xs text-muted-foreground">Reported by <strong>{report.reporter}</strong> · {report.time}</span>
                        </div>
                        {!isResolved && (
                          <div className="flex items-center gap-1">
                            <Button variant="outline" size="sm" className="h-7 text-xs gap-1" onClick={() => { setResolvedReports(prev => new Set(prev).add(report.msgId)); toast.success("Report resolved"); }}>
                              <CheckCircle2 className="h-3 w-3" /> Resolve
                            </Button>
                            <Button variant="outline" size="sm" className="h-7 text-xs gap-1 text-warning" onClick={() => toast.success("User warned")}>
                              <AlertTriangle className="h-3 w-3" /> Warn
                            </Button>
                            <Button variant="outline" size="sm" className="h-7 text-xs gap-1 text-destructive" onClick={() => toast.success("User blocked")}>
                              <Ban className="h-3 w-3" /> Block
                            </Button>
                          </div>
                        )}
                      </div>

                      {/* Report reason */}
                      <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-3">
                        <div className="text-xs font-semibold text-destructive mb-1">Report Reason</div>
                        <p className="text-sm">{report.reason}</p>
                      </div>

                      {/* Reported message */}
                      {report.msg && (
                        <div className="rounded-lg border bg-secondary/30 p-3">
                          <div className="text-[11px] font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider">Reported Message</div>
                          <div className="flex items-start gap-2.5">
                            <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary shrink-0">{report.msg.senderAvatar}</div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-semibold">{report.msg.senderName}</span>
                                <span className="text-[10px] text-muted-foreground">{formatTime(report.msg.timestamp)}</span>
                              </div>
                              <p className="text-sm mt-0.5">{report.msg.content}</p>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Actions */}
                      {!isResolved && report.msg && (
                        <div className="flex items-center gap-2">
                          <Button variant="outline" size="sm" className="text-xs h-7 gap-1 text-destructive" onClick={() => { handleDelete(report.msg!.id); toast.success("Offending message deleted"); }}>
                            <Trash2 className="h-3 w-3" /> Delete Message
                          </Button>
                          <Button variant="outline" size="sm" className="text-xs h-7 gap-1" onClick={() => toast.success("Case escalated")}>
                            <ExternalLink className="h-3 w-3" /> Escalate
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Project-level reports */}
          {conversationReports.length > 0 && (
            <div className="rounded-xl border bg-card overflow-hidden">
              <div className="px-4 py-3 border-b bg-secondary/30 flex items-center gap-2">
                <Shield className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-semibold">Related Project Reports</span>
              </div>
              <div className="divide-y">
                {conversationReports.map(r => (
                  <div key={r.id} className="px-4 py-3 flex items-center gap-3">
                    <span className={cn(
                      "text-[10px] font-bold px-2 py-0.5 rounded-full uppercase",
                      r.status === "pending" ? "bg-warning/10 text-warning" : r.status === "review" ? "bg-primary/10 text-primary" : "bg-success/10 text-success"
                    )}>{r.status}</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{r.content}</div>
                      <div className="text-xs text-muted-foreground">{r.reporter} → {r.reportedUser} · {r.time}</div>
                    </div>
                    <span className="text-xs text-muted-foreground capitalize">{r.type}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ══════ MODERATION TAB ══════ */}
      {activeTab === "moderation" && (
        <div className="flex-1 overflow-y-auto mt-3 space-y-4">
          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
            {[
              { label: "Total Messages", value: messages.length, icon: MessageSquare, color: "text-primary" },
              { label: "Flagged", value: flaggedMsgs.size, icon: Flag, color: "text-warning" },
              { label: "Reports", value: messageReports.length, icon: AlertTriangle, color: "text-destructive" },
              { label: "Media Files", value: conversationMedia.length, icon: ImageIcon, color: "text-muted-foreground" },
              { label: "Participants", value: participants.length, icon: Users, color: "text-primary" },
            ].map(stat => (
              <div key={stat.label} className="rounded-xl border bg-card p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-muted-foreground">{stat.label}</span>
                  <stat.icon className={cn("h-3.5 w-3.5", stat.color)} />
                </div>
                <div className="text-xl font-bold mt-1">{stat.value}</div>
              </div>
            ))}
          </div>

          {/* Flagged Messages */}
          <div className="rounded-xl border bg-card overflow-hidden">
            <div className="px-4 py-3 border-b bg-secondary/30 flex items-center gap-2">
              <Flag className="h-4 w-4 text-warning" />
              <span className="text-sm font-semibold">Flagged Messages</span>
            </div>
            {visibleMessages.filter(m => flaggedMsgs.has(m.id)).length === 0 ? (
              <div className="p-8 text-center text-sm text-muted-foreground">No flagged messages</div>
            ) : (
              <div className="divide-y">
                {visibleMessages.filter(m => flaggedMsgs.has(m.id)).map(msg => (
                  <div key={msg.id} className="px-4 py-3 flex items-start gap-3 hover:bg-secondary/20">
                    <div className="h-8 w-8 rounded-full bg-warning/10 flex items-center justify-center text-[11px] font-bold text-warning shrink-0">{msg.senderAvatar}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold">{msg.senderName}</span>
                        <span className="text-[10px] text-muted-foreground">{formatTime(msg.timestamp)}</span>
                      </div>
                      <p className="text-sm text-foreground/80 mt-0.5 line-clamp-2">{msg.content}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="outline" size="sm" className="h-7 text-xs gap-1" onClick={() => handleFlag(msg.id)}>
                        <CheckCircle2 className="h-3 w-3" /> Resolve
                      </Button>
                      <Button variant="outline" size="sm" className="h-7 text-xs gap-1 text-destructive" onClick={() => handleDelete(msg.id)}>
                        <Trash2 className="h-3 w-3" /> Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Moderation History */}
          <div className="rounded-xl border bg-card p-4 space-y-3">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <Clock className="h-3.5 w-3.5 text-muted-foreground" /> Moderation History
            </h3>
            <div className="space-y-2 text-xs text-muted-foreground">
              <div className="flex items-center gap-2 py-1.5 border-b border-dashed">
                <span className="h-1.5 w-1.5 rounded-full bg-warning" />
                <span>Message flagged by system auto-moderation</span>
                <span className="ml-auto">2h ago</span>
              </div>
              <div className="flex items-center gap-2 py-1.5 border-b border-dashed">
                <span className="h-1.5 w-1.5 rounded-full bg-destructive" />
                <span>Report submitted by Omar Naji</span>
                <span className="ml-auto">3h ago</span>
              </div>
              <div className="flex items-center gap-2 py-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-success" />
                <span>Conversation created</span>
                <span className="ml-auto">1d ago</span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="rounded-xl border bg-card p-4 space-y-2.5">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <Shield className="h-3.5 w-3.5 text-muted-foreground" /> Quick Actions
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" size="sm" className="gap-2 justify-start h-9" onClick={() => toast.success("Conversation locked")}><Lock className="h-3.5 w-3.5" /> Lock Conversation</Button>
              <Button variant="outline" size="sm" className="gap-2 justify-start h-9" onClick={() => toast.success("Conversation muted")}><Mic className="h-3.5 w-3.5" /> Mute Conversation</Button>
              <Button variant="outline" size="sm" className="gap-2 justify-start h-9 text-warning" onClick={() => toast.success("All media flagged")}><Flag className="h-3.5 w-3.5" /> Flag All Media</Button>
              <Button variant="outline" size="sm" className="gap-2 justify-start h-9 text-destructive" onClick={() => toast.success("Conversation archived")}><Archive className="h-3.5 w-3.5" /> Archive</Button>
            </div>
          </div>
        </div>
      )}

      {/* Gallery overlay */}
      {galleryIndex !== null && galleryItems.length > 0 && (
        <MediaGallery
          items={galleryItems}
          initialIndex={galleryIndex}
          participants={participantNames}
          onClose={() => setGalleryIndex(null)}
        />
      )}
    </div>
  );
}
