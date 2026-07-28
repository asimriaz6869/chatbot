import { useEffect, useMemo, useState, type ReactNode } from "react";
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
import { useAuth } from "@/contexts/AuthContext";
import { maskEmail } from "@/lib/privacy";
import {
  ArrowLeft, Search, AlertTriangle, Eye, CheckCircle, Clock,
  MoreHorizontal, FileImage, FileAudio, Film, FileText, Flag,
  ShieldBan, MessageSquare, Users, Circle, Ban, Trash2,
  ExternalLink, Play, File, Image as ImageIcon, Shield,
  Download, X, ChevronLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import MediaGallery, { GalleryItem } from "@/components/MediaGallery";

function SensitiveText({
  children,
  blurred,
  className,
}: {
  children: ReactNode;
  blurred: boolean;
  className?: string;
}) {
  const [revealed, setRevealed] = useState(false);
  const isBlurred = blurred && !revealed;

  return (
    <span
      className={cn(className, isBlurred && "cursor-pointer select-none")}
      style={isBlurred ? { filter: "blur(6px)" } : undefined}
      title={isBlurred ? "Click to reveal" : undefined}
      onClick={(e) => {
        if (!isBlurred) return;
        e.stopPropagation();
        setRevealed(true);
      }}
    >
      {children}
    </span>
  );
}

const statusStyles: Record<string, string> = {
  pending: "bg-warning/10 text-warning",
  review: "bg-primary/10 text-primary",
  resolved: "bg-success/10 text-success",
};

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

const REPORT_EVIDENCE: Record<string, { type: "image" | "voice" | "video" | "document"; name: string; size: string }[]> = {};

export default function ProjectReportsPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { projects } = useProjects();
  const project = projects.find(p => p.id === projectId);
  const { privacyPreferences } = useAuth();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedReport, setSelectedReport] = useState<MockReport | null>(null);
  const [galleryIndex, setGalleryIndex] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<"summary" | "evidence" | "chat" | "actions">("summary");
  const [allReports, setAllReports] = useState<MockReport[]>([]);
  const [users, setUsers] = useState<MockUser[]>([]);
  const [conversations, setConversations] = useState<MockConversation[]>([]);
  const [media, setMedia] = useState<MockMedia[]>([]);
  const [chatMessages, setChatMessages] = useState<MockMessage[]>([]);
  const [loading, setLoading] = useState(true);

  const hideSensitive = privacyPreferences.hide_sensitive;
  const blurContent = privacyPreferences.blur_content;

  useEffect(() => {
    if (!projectId || !project) return;
    let cancelled = false;
    setLoading(true);
    void (async () => {
      try {
        const [reportsRes, usersRes, convosRes, mediaRes] = await Promise.all([
          projectDataApi.reports(projectId),
          projectDataApi.users(projectId),
          projectDataApi.conversations(projectId),
          projectDataApi.media(projectId),
        ]);
        if (cancelled) return;
        setAllReports(reportsRes.items.map((r) => toMockReport(r, project.name)));
        setUsers(usersRes.items.map((u) => toMockUser(u, project.name)));
        setConversations(convosRes.items.map((c) => toMockConversation(c, project.name)));
        setMedia(mediaRes.items.map((m) => toMockMedia(m, project.name)));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [projectId, project]);

  useEffect(() => {
    if (!projectId || !selectedReport?.conversationId) {
      setChatMessages([]);
      return;
    }
    let cancelled = false;
    void projectDataApi.messages(projectId, selectedReport.conversationId).then((res) => {
      if (!cancelled) setChatMessages(res.items.map(toMockMessage));
    }).catch(() => {
      if (!cancelled) setChatMessages([]);
    });
    return () => { cancelled = true; };
  }, [projectId, selectedReport?.conversationId]);

  const usersById = useMemo(() => {
    const map = new Map<string, MockUser>();
    users.forEach((u) => map.set(u.id, u));
    return map;
  }, [users]);

  const getUserById = (id: string) => usersById.get(id);
  const getConversationById = (id: string) => conversations.find((c) => c.id === id);
  const getDirectTitle = (participants: string[]) => {
    if (participants.length !== 2) return null;
    const a = getUserById(participants[0]);
    const b = getUserById(participants[1]);
    if (!a || !b) return null;
    return `${a.name} ↔ ${b.name}`;
  };

  if (!project) return <div className="py-24 text-center text-muted-foreground">Project not found</div>;
  if (loading) return <div className="py-24 text-center text-muted-foreground">Loading reports...</div>;

  let reports = allReports;
  if (search) reports = reports.filter(r => `${r.content} ${r.reporter} ${r.reportedUser}`.toLowerCase().includes(search.toLowerCase()));
  if (statusFilter !== "all") reports = reports.filter(r => r.status === statusFilter);

  // ── Report detail data ──
  const report = selectedReport;
  const conversation = report?.conversationId ? getConversationById(report.conversationId) : undefined;
  const reportedMsg = report?.reportedMessageId ? chatMessages.find(m => m.id === report.reportedMessageId) : undefined;
  const participants = conversation ? conversation.participants.map(id => getUserById(id)).filter(Boolean) : [];
  const convoTitle = conversation ? (conversation.type === "direct" ? getDirectTitle(conversation.participants) || conversation.title : conversation.title) : "—";
  const evidence = report ? (REPORT_EVIDENCE[report.id] || []) : [];
  const convoMedia = conversation ? media.filter(m => m.conversationId === conversation.id) : [];

  const galleryItems: GalleryItem[] = evidence.map((e, i) => ({
    id: i, type: e.type, sender: report?.reporter || "", time: report?.time || "",
    messageText: report?.content, meta: { fileName: e.name, fileSize: e.size },
  }));

  // ── Detail view ──
  if (selectedReport) {
    const reporter = getUserById(report!.reporterId);
    const reportedUser = getUserById(report!.reportedUserId);

    return (
      <div className="animate-fade-in flex flex-col" style={{ height: "calc(100vh - 100px)" }}>
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b shrink-0">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setSelectedReport(null)}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <AlertTriangle className={cn("h-5 w-5", report!.status === "pending" ? "text-warning" : report!.status === "review" ? "text-primary" : "text-success")} />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-lg font-bold leading-none">
                  <SensitiveText blurred={blurContent}>{report!.content}</SensitiveText>
                </h1>
                <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider", statusStyles[report!.status])}>{report!.status}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-secondary text-muted-foreground uppercase">{report!.type}</span>
              </div>
              <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                <span className="text-xs font-semibold text-primary">{reporter?.name || report!.reporter}</span>
                <span className="text-xs text-muted-foreground">reported</span>
                <span className="text-xs font-semibold text-destructive">{reportedUser?.name || report!.reportedUser}</span>
                {conversation?.type === "direct" && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-primary/10 text-primary">Direct Chat</span>
                )}
                <span className="text-xs text-muted-foreground">· {convoTitle} · {project.name}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {conversation && (
              <Button variant="outline" size="sm" className="text-xs h-8 gap-1.5" onClick={() => navigate(`/projects/${projectId}/conversations/${conversation.id}`)}>
                <MessageSquare className="h-3.5 w-3.5" /> Open Conversation
              </Button>
            )}
            <Button variant="outline" size="sm" className="text-xs h-8 gap-1.5" onClick={() => setSelectedReport(null)}>
              <X className="h-3.5 w-3.5" /> Close
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-0.5 border-b shrink-0 mt-1">
          {([
            { key: "summary" as const, label: "Summary", icon: AlertTriangle },
            { key: "chat" as const, label: "Chat Evidence", icon: MessageSquare, count: chatMessages.length },
            { key: "evidence" as const, label: "Attachments", icon: ImageIcon, count: evidence.length },
            { key: "actions" as const, label: "Actions", icon: Shield },
          ]).map(tab => (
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
                <span className={cn("text-[10px] font-bold px-1.5 py-0.5 rounded-full", activeTab === tab.key ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground")}>{tab.count}</span>
              )}
            </button>
          ))}
        </div>

        {/* ── Summary Tab ── */}
        {activeTab === "summary" && (
          <div className="flex-1 overflow-y-auto mt-3 space-y-4">
            {/* Report info */}
            <div className="rounded-xl border bg-card p-5 space-y-3">
              <h3 className="text-sm font-semibold">Report Details</h3>
              <p className="text-sm text-foreground/80">
                <SensitiveText blurred={blurContent}>{report!.description}</SensitiveText>
              </p>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="rounded-lg border p-3">
                  <span className="text-[11px] text-muted-foreground">Type</span>
                  <div className="text-sm font-semibold mt-0.5">{report!.type}</div>
                </div>
                <div className="rounded-lg border p-3">
                  <span className="text-[11px] text-muted-foreground">Status</span>
                  <div className="mt-0.5"><span className={cn("text-[11px] font-bold px-2 py-0.5 rounded-full capitalize", statusStyles[report!.status])}>{report!.status}</span></div>
                </div>
                <div className="rounded-lg border p-3">
                  <span className="text-[11px] text-muted-foreground">Created</span>
                  <div className="text-sm font-semibold mt-0.5">{new Date(report!.createdAt).toLocaleString()}</div>
                </div>
                <div className="rounded-lg border p-3">
                  <span className="text-[11px] text-muted-foreground">Project</span>
                  <div className="text-sm font-semibold mt-0.5">{project.name}</div>
                </div>
              </div>
            </div>

            {/* Involved Users */}
            <div className="grid md:grid-cols-2 gap-4">
              {/* Reporter */}
              <div className="rounded-xl border bg-card p-4">
                <div className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider mb-3">Reporter</div>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                    {reporter?.avatar || report!.reporter.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-semibold">{reporter?.name || report!.reporter}</div>
                    <div className="text-xs text-muted-foreground">
                      {reporter?.email
                        ? (hideSensitive ? maskEmail(reporter.email) : reporter.email)
                        : "—"}
                    </div>
                  </div>
                  {reporter && (
                    <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full uppercase", reporter.role === "Admin" ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground")}>{reporter.role}</span>
                  )}
                </div>
              </div>
              {/* Reported User */}
              <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-4">
                <div className="text-[11px] text-destructive font-semibold uppercase tracking-wider mb-3">Reported User</div>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-destructive/10 flex items-center justify-center text-sm font-bold text-destructive">
                    {reportedUser?.avatar || report!.reportedUser.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-semibold">{reportedUser?.name || report!.reportedUser}</div>
                    <div className="text-xs text-muted-foreground">
                      {reportedUser?.email
                        ? (hideSensitive ? maskEmail(reportedUser.email) : reportedUser.email)
                        : "External user"}
                    </div>
                  </div>
                  <Button variant="outline" size="sm" className="text-xs h-7 gap-1 text-destructive" onClick={() => toast.success("User blocked")}>
                    <Ban className="h-3 w-3" /> Block
                  </Button>
                </div>
              </div>
            </div>

            {/* Conversation Context */}
            {conversation && (
              <div className="rounded-xl border bg-card p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-muted-foreground" /> Conversation Context
                  </h3>
                  <Button variant="outline" size="sm" className="text-xs h-7 gap-1" onClick={() => navigate(`/projects/${projectId}/conversations/${conversation.id}`)}>
                    <ExternalLink className="h-3 w-3" /> Open Full Chat
                  </Button>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
                  <div className="rounded-lg border p-3">
                    <span className="text-[11px] text-muted-foreground">Conversation</span>
                    <div className="text-sm font-semibold mt-0.5 truncate">{convoTitle}</div>
                  </div>
                  <div className="rounded-lg border p-3">
                    <span className="text-[11px] text-muted-foreground">Type</span>
                    <div className="text-sm font-semibold mt-0.5 capitalize">{conversation.type}</div>
                  </div>
                  <div className="rounded-lg border p-3">
                    <span className="text-[11px] text-muted-foreground">Participants</span>
                    <div className="text-sm font-semibold mt-0.5">{conversation.participantCount}</div>
                  </div>
                  <div className="rounded-lg border p-3">
                    <span className="text-[11px] text-muted-foreground">Messages</span>
                    <div className="text-sm font-semibold mt-0.5">{chatMessages.length}</div>
                  </div>
                  <div className="rounded-lg border p-3">
                    <span className="text-[11px] text-muted-foreground">Media</span>
                    <div className="text-sm font-semibold mt-0.5">{convoMedia.length}</div>
                  </div>
                </div>
                {/* Participants list */}
                <div className="flex items-center gap-2 flex-wrap">
                  {participants.map(u => u && (
                    <div key={u.id} className="flex items-center gap-1.5 bg-secondary/60 rounded-full px-2.5 py-1">
                      <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center text-[9px] font-bold text-primary">{u.avatar}</div>
                      <span className="text-xs font-medium">{u.name}</span>
                      <Circle className={cn("h-1.5 w-1.5 fill-current", u.status === "online" ? "text-success" : u.status === "away" ? "text-warning" : "text-muted-foreground/40")} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Reported Message Preview */}
            {reportedMsg && (
              <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 space-y-2">
                <div className="text-[11px] text-destructive font-semibold uppercase tracking-wider flex items-center gap-1.5">
                  <AlertTriangle className="h-3 w-3" /> Reported Message
                </div>
                <div className="flex items-start gap-3 p-3 bg-card rounded-lg border">
                  <div className="h-8 w-8 rounded-full bg-destructive/10 flex items-center justify-center text-[11px] font-bold text-destructive shrink-0">{reportedMsg.senderAvatar}</div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">{reportedMsg.senderName}</span>
                      <span className="text-[10px] text-muted-foreground">{formatTime(reportedMsg.timestamp)}</span>
                    </div>
                    <p className="text-sm mt-0.5">
                      <SensitiveText blurred={blurContent}>{reportedMsg.content}</SensitiveText>
                    </p>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground">
                  <strong>Reason:</strong>{" "}
                  <SensitiveText blurred={blurContent}>{report!.description}</SensitiveText>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Chat Evidence Tab ── */}
        {activeTab === "chat" && (() => {
          // Build context-focused message list: show messages around the reported one
          const reportedIdx = chatMessages.findIndex(m => m.id === report!.reportedMessageId);
          const CONTEXT_RANGE = 5;
          const contextStart = Math.max(0, reportedIdx - CONTEXT_RANGE);
          const contextEnd = Math.min(chatMessages.length - 1, reportedIdx + CONTEXT_RANGE);
          const hasBeforeTruncation = contextStart > 0;
          const hasAfterTruncation = contextEnd < chatMessages.length - 1;
          const contextMessages = reportedIdx >= 0 ? chatMessages.slice(contextStart, contextEnd + 1) : chatMessages;

          return (
          <div className="flex-1 overflow-hidden mt-3 flex gap-4">
            {/* Chat viewer */}
            <div className="flex-1 rounded-xl border bg-card flex flex-col overflow-hidden">
              <div className="px-4 py-2.5 border-b bg-secondary/30 flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-semibold">{convoTitle}</span>
                {conversation?.type === "direct" && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-primary/10 text-primary">Direct</span>
                )}
                <span className="text-[10px] text-muted-foreground ml-auto">{chatMessages.length} messages · showing context</span>
              </div>
              <div className="flex-1 overflow-y-auto px-4 lg:px-6 py-4">
                {contextMessages.length === 0 ? (
                  <div className="text-center py-12 text-sm text-muted-foreground">No messages</div>
                ) : (
                  <>
                    {hasBeforeTruncation && (
                      <div className="text-center py-2 mb-3">
                        <button onClick={() => {}} className="text-[11px] text-muted-foreground hover:text-foreground transition-colors bg-secondary/60 px-3 py-1 rounded-full">
                          ↑ {contextStart} earlier messages
                        </button>
                      </div>
                    )}
                    {contextMessages.map((msg, mi) => {
                      const isReported = msg.id === report!.reportedMessageId;
                      const isFirstUser = msg.senderId === (conversation?.participants[0] || "u1");
                      const prevMsg = mi > 0 ? contextMessages[mi - 1] : null;
                      const isSameSender = prevMsg?.senderId === msg.senderId;

                      return (
                        <div key={msg.id}>
                          {isReported && (
                            <div className="flex items-center gap-2 my-4">
                              <div className="flex-1 h-px bg-destructive/30" />
                              <div className="flex items-center gap-1.5 px-3 py-1 bg-destructive/10 rounded-full border border-destructive/20">
                                <AlertTriangle className="h-3 w-3 text-destructive" />
                                <span className="text-[10px] font-bold text-destructive uppercase tracking-wider">Reported Message Below</span>
                              </div>
                              <div className="flex-1 h-px bg-destructive/30" />
                            </div>
                          )}
                          <div
                            id={`msg-${msg.id}`}
                            className={cn(
                              "flex gap-2.5",
                              isFirstUser ? "flex-row-reverse" : "",
                              isSameSender && !isReported ? "mt-0.5" : "mt-4",
                              isReported ? "relative" : ""
                            )}
                          >
                            {isReported && (
                              <div className="absolute -inset-x-2 -inset-y-1 bg-destructive/[0.04] border-l-[3px] border-destructive/50 rounded-r-lg pointer-events-none" />
                            )}
                            {!isSameSender ? (
                              <div className={cn(
                                "h-8 w-8 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 mt-1 relative z-10",
                                isReported ? "bg-destructive/15 text-destructive ring-2 ring-destructive/30" : isFirstUser ? "bg-primary/15 text-primary" : "bg-accent text-muted-foreground"
                              )}>{msg.senderAvatar}</div>
                            ) : <div className="w-8 shrink-0" />}

                            <div className={cn("max-w-[70%] min-w-[120px] relative z-10")}>
                              {!isSameSender && (
                                <div className={cn("flex items-center gap-2 mb-1", isFirstUser ? "flex-row-reverse" : "")}>
                                  <span className={cn("text-xs font-semibold", isReported ? "text-destructive" : "")}>{msg.senderName}</span>
                                  <span className="text-[10px] text-muted-foreground">{formatTime(msg.timestamp)}</span>
                                  {isReported && (
                                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-destructive text-destructive-foreground flex items-center gap-1">
                                      <AlertTriangle className="h-2.5 w-2.5" /> REPORTED
                                    </span>
                                  )}
                                </div>
                              )}

                              <div className={cn(
                                "rounded-2xl px-3.5 py-2 text-sm leading-relaxed relative",
                                isReported ? "bg-destructive/10 border-2 border-destructive/50 text-foreground rounded-lg shadow-[0_0_12px_-3px] shadow-destructive/20" :
                                isFirstUser ? "bg-primary text-primary-foreground rounded-tr-md" : "bg-secondary/80 text-foreground rounded-tl-md"
                              )}>
                                {isReported && (
                                  <div className="flex items-center justify-between gap-2 text-[10px] font-bold text-destructive mb-2 pb-2 border-b border-destructive/25">
                                    <div className="flex items-center gap-1.5">
                                      <Shield className="h-3.5 w-3.5" />
                                      <span>⚠ REPORTED MESSAGE — UNDER REVIEW</span>
                                    </div>
                                    <span className={cn("text-[9px] px-2 py-0.5 rounded-full font-bold uppercase", statusStyles[report!.status])}>{report!.status}</span>
                                  </div>
                                )}
                                <p>
                                  <SensitiveText blurred={blurContent && isReported}>{msg.content}</SensitiveText>
                                </p>

                                {msg.type !== "text" && (
                                  <div className={cn(
                                    "mt-2 inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs cursor-pointer transition-colors",
                                    isFirstUser && !isReported ? "bg-primary-foreground/10" : "bg-background/60 border"
                                  )}>
                                    {msg.type === "voice" ? (
                                      <>
                                        <Play className="h-3 w-3" />
                                        <div className="flex items-center gap-0.5">
                                          {Array.from({ length: 16 }).map((_, i) => (
                                            <div key={i} className="w-[2px] rounded-full bg-muted-foreground/40" style={{ height: `${4 + Math.random() * 10}px` }} />
                                          ))}
                                        </div>
                                        <span className="ml-1">0:42</span>
                                      </>
                                    ) : (
                                      <>
                                        {msg.type === "image" && <ImageIcon className="h-3.5 w-3.5" />}
                                        {msg.type === "file" && <File className="h-3.5 w-3.5" />}
                                        <span className="font-medium capitalize">{msg.type}</span>
                                      </>
                                    )}
                                  </div>
                                )}

                                {isReported && (
                                  <div className="mt-2.5 pt-2 border-t border-destructive/25 space-y-1">
                                    <div className="text-xs text-destructive font-semibold flex items-center gap-1.5">
                                      <Flag className="h-3 w-3" /> Report Details
                                    </div>
                                    <div className="text-xs text-destructive/80">
                                      <strong>Reported by:</strong> {reporter?.name || report!.reporter}
                                    </div>
                                    <div className="text-xs text-destructive/80">
                                      <strong>Reason:</strong> {report!.type} — {report!.description}
                                    </div>
                                    <div className="text-xs text-destructive/80">
                                      <strong>Time:</strong> {new Date(report!.createdAt).toLocaleString()}
                                    </div>
                                  </div>
                                )}

                                {isSameSender && !isReported && (
                                  <span className={cn("text-[9px] mt-0.5 block", isFirstUser ? "text-primary-foreground/50 text-right" : "text-muted-foreground")}>{formatTime(msg.timestamp)}</span>
                                )}
                              </div>
                            </div>
                          </div>
                          {isReported && (
                            <div className="flex items-center gap-2 my-4">
                              <div className="flex-1 h-px bg-destructive/20" />
                              <span className="text-[10px] text-destructive/50 font-medium">End of reported content</span>
                              <div className="flex-1 h-px bg-destructive/20" />
                            </div>
                          )}
                        </div>
                      );
                    })}
                    {hasAfterTruncation && (
                      <div className="text-center py-2 mt-3">
                        <button onClick={() => {}} className="text-[11px] text-muted-foreground hover:text-foreground transition-colors bg-secondary/60 px-3 py-1 rounded-full">
                          ↓ {chatMessages.length - 1 - contextEnd} later messages
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Side panel */}
            <div className="hidden lg:flex flex-col w-[280px] space-y-3 shrink-0">
              {/* Conversation info */}
              <div className="rounded-xl border bg-card p-4 space-y-3">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Conversation</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">Type</span><span className="font-medium capitalize">{conversation?.type}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Status</span><span className="font-medium capitalize">{conversation?.status}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Messages</span><span className="font-medium">{chatMessages.length}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Media</span><span className="font-medium">{convoMedia.length}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Reports</span><span className="font-medium text-destructive">{reports.filter(r => r.conversationId === conversation?.id).length}</span></div>
                </div>
              </div>

              {/* Participants */}
              <div className="rounded-xl border bg-card p-4 space-y-2">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Participants</h4>
                {participants.map(u => u && (
                  <div key={u.id} className="flex items-center gap-2 py-1">
                    <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center text-[9px] font-bold text-primary">{u.avatar}</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-medium truncate">{u.name}</div>
                      <div className="text-[10px] text-muted-foreground">{u.role}</div>
                    </div>
                    <Circle className={cn("h-1.5 w-1.5 fill-current", u.status === "online" ? "text-success" : u.status === "away" ? "text-warning" : "text-muted-foreground/40")} />
                  </div>
                ))}
              </div>

              {/* Quick actions */}
              <div className="rounded-xl border bg-card p-4 space-y-2">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Quick Actions</h4>
                <Button variant="outline" size="sm" className="w-full text-xs h-7 gap-1.5 justify-start" onClick={() => toast.success("Marked as reviewing")}>
                  <Clock className="h-3 w-3" /> Mark Reviewing
                </Button>
                <Button variant="outline" size="sm" className="w-full text-xs h-7 gap-1.5 justify-start" onClick={() => toast.success("Resolved")}>
                  <CheckCircle className="h-3 w-3" /> Resolve
                </Button>
                <Button variant="outline" size="sm" className="w-full text-xs h-7 gap-1.5 justify-start text-destructive" onClick={() => toast.success("Message deleted")}>
                  <Trash2 className="h-3 w-3" /> Delete Message
                </Button>
              </div>
            </div>
          </div>
          );
        })()}

        {/* ── Evidence/Attachments Tab ── */}
        {activeTab === "evidence" && (
          <div className="flex-1 overflow-y-auto mt-3 space-y-4">
            {evidence.length === 0 ? (
              <div className="rounded-xl border bg-card p-12 text-center text-sm text-muted-foreground">No evidence attached</div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {evidence.map((e, idx) => (
                  <div
                    key={idx}
                    onClick={() => setGalleryIndex(idx)}
                    className="rounded-xl border bg-card overflow-hidden cursor-pointer hover:border-primary/30 hover:shadow-md transition-all group"
                  >
                    <div className="h-28 bg-secondary/50 flex items-center justify-center relative" style={blurContent ? { filter: "blur(8px)" } : undefined}>
                      {mediaIcon(e.type, "h-8 w-8")}
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                        <Eye className="h-5 w-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      {blurContent && (
                        <span className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] font-semibold bg-background/90 px-2 py-0.5 rounded-full">
                          Blurred
                        </span>
                      )}
                    </div>
                    <div className="p-3 flex items-center justify-between">
                      <div>
                        <div className="text-xs font-medium truncate">{e.name}</div>
                        <div className="text-[10px] text-muted-foreground mt-0.5">{e.size}</div>
                      </div>
                      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={(ev) => { ev.stopPropagation(); toast.success("Downloaded"); }} className="h-6 w-6 rounded flex items-center justify-center hover:bg-secondary"><Download className="h-3 w-3 text-muted-foreground" /></button>
                        <button onClick={(ev) => { ev.stopPropagation(); toast.success("Deleted"); }} className="h-6 w-6 rounded flex items-center justify-center hover:bg-secondary"><Trash2 className="h-3 w-3 text-destructive" /></button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Conversation media */}
            {convoMedia.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                  <ImageIcon className="h-4 w-4 text-muted-foreground" /> Media from Conversation ({convoMedia.length})
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
                  {convoMedia.map(m => (
                    <div key={m.id} className="rounded-lg border bg-card p-2.5 hover:border-primary/30 transition-all">
                      <div className="flex items-center gap-2">
                        {mediaIcon(m.type, "h-3.5 w-3.5")}
                        <span className="text-[11px] font-medium truncate">{m.name}</span>
                      </div>
                      <div className="text-[10px] text-muted-foreground mt-1">{m.size} · {m.uploadedBy}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Actions Tab ── */}
        {activeTab === "actions" && (
          <div className="flex-1 overflow-y-auto mt-3 space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              {/* Report Actions */}
              <div className="rounded-xl border bg-card p-5 space-y-3">
                <h3 className="text-sm font-semibold">Report Status</h3>
                <div className="space-y-2">
                  <Button variant="outline" size="sm" className="gap-2 w-full justify-start h-9" onClick={() => toast.success("Marked as under review")}>
                    <Clock className="h-3.5 w-3.5" /> Mark as Under Review
                  </Button>
                  <Button variant="outline" size="sm" className="gap-2 w-full justify-start h-9" onClick={() => toast.success("Report resolved")}>
                    <CheckCircle className="h-3.5 w-3.5" /> Mark as Resolved
                  </Button>
                  <Button variant="outline" size="sm" className="gap-2 w-full justify-start h-9" onClick={() => toast.success("Case escalated")}>
                    <ExternalLink className="h-3.5 w-3.5" /> Escalate Case
                  </Button>
                </div>
              </div>

              {/* Content Actions */}
              <div className="rounded-xl border bg-card p-5 space-y-3">
                <h3 className="text-sm font-semibold">Content Actions</h3>
                <div className="space-y-2">
                  <Button variant="outline" size="sm" className="gap-2 w-full justify-start h-9 text-destructive" onClick={() => toast.success("Reported message deleted")}>
                    <Trash2 className="h-3.5 w-3.5" /> Delete Reported Message
                  </Button>
                  <Button variant="outline" size="sm" className="gap-2 w-full justify-start h-9" onClick={() => toast.success("All flagged media deleted")}>
                    <FileImage className="h-3.5 w-3.5" /> Delete Flagged Media
                  </Button>
                </div>
              </div>

              {/* User Actions */}
              <div className="rounded-xl border border-warning/20 bg-warning/5 p-5 space-y-3">
                <h3 className="text-sm font-semibold text-warning">User Actions — {report!.reportedUser}</h3>
                <div className="space-y-2">
                  <Button variant="outline" size="sm" className="gap-2 w-full justify-start h-9 text-warning" onClick={() => toast.success("User warned")}>
                    <Flag className="h-3.5 w-3.5" /> Warn User
                  </Button>
                  <Button variant="outline" size="sm" className="gap-2 w-full justify-start h-9 text-destructive" onClick={() => toast.success("User blocked")}>
                    <Ban className="h-3.5 w-3.5" /> Block User
                  </Button>
                  <Button variant="outline" size="sm" className="gap-2 w-full justify-start h-9 text-destructive" onClick={() => toast.success("User suspended")}>
                    <ShieldBan className="h-3.5 w-3.5" /> Suspend User
                  </Button>
                </div>
              </div>

              {/* Conversation Actions */}
              <div className="rounded-xl border bg-card p-5 space-y-3">
                <h3 className="text-sm font-semibold">Conversation Actions</h3>
                <div className="space-y-2">
                  <Button variant="outline" size="sm" className="gap-2 w-full justify-start h-9" onClick={() => { if (conversation) navigate(`/projects/${projectId}/conversations/${conversation.id}`); }}>
                    <MessageSquare className="h-3.5 w-3.5" /> Open Full Conversation
                  </Button>
                  <Button variant="outline" size="sm" className="gap-2 w-full justify-start h-9" onClick={() => toast.success("Conversation locked")}>
                    <Shield className="h-3.5 w-3.5" /> Lock Conversation
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Gallery */}
        {galleryIndex !== null && galleryItems.length > 0 && (
          <MediaGallery items={galleryItems} initialIndex={galleryIndex} participants={[report!.reporter, report!.reportedUser]} onClose={() => setGalleryIndex(null)} />
        )}
      </div>
    );
  }

  // ══════ REPORTS LIST ══════
  return (
    <div className="animate-fade-in space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => navigate(`/projects/${projectId}`)}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-lg font-bold">Reports</h1>
            <p className="text-xs text-muted-foreground">{project.name} · {reports.length} reports · {reports.filter(r => r.status === "pending").length} pending</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input placeholder="Search reports, users..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 h-9 text-sm" />
        </div>
        <div className="flex items-center gap-1">
          {["all", "pending", "review", "resolved"].map(s => (
            <Button key={s} variant={statusFilter === s ? "default" : "outline"} size="sm" onClick={() => setStatusFilter(s)} className="capitalize text-xs h-7 px-2.5">{s}</Button>
          ))}
        </div>
      </div>

      {/* Reports Table */}
      {reports.length === 0 ? (
        <div className="rounded-xl border bg-card p-12 text-center text-muted-foreground text-sm">No reports found</div>
      ) : (
        <div className="rounded-xl border bg-card overflow-hidden divide-y">
          <div className="grid grid-cols-[1.5fr_0.6fr_1fr_0.7fr_1fr_0.7fr_0.5fr_0.5fr_0.5fr_auto] gap-3 px-4 py-2.5 bg-secondary/30 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
            <span>Report</span>
            <span>Type</span>
            <span>Reported User</span>
            <span>Reporter</span>
            <span>Conversation</span>
            <span>Participants</span>
            <span>Evidence</span>
            <span>Status</span>
            <span>Time</span>
            <span></span>
          </div>

          {reports.map(r => {
            const ev = REPORT_EVIDENCE[r.id] || [];
            const convo = r.conversationId ? getConversationById(r.conversationId) : undefined;
            const convoDisplay = convo ? (convo.type === "direct" ? getDirectTitle(convo.participants) || convo.title : convo.title) : "—";
            const convoParticipants = convo ? convo.participants.slice(0, 3).map(id => getUserById(id)).filter(Boolean) : [];

            return (
              <div
                key={r.id}
                className="grid grid-cols-[1.5fr_0.6fr_1fr_0.7fr_1fr_0.7fr_0.5fr_0.5fr_0.5fr_auto] gap-3 px-4 py-3 items-center hover:bg-secondary/20 cursor-pointer transition-colors group"
                onClick={() => { setSelectedReport(r); setActiveTab("summary"); }}
              >
                {/* Report */}
                <div className="flex items-center gap-2.5 min-w-0">
                  <AlertTriangle className={cn("h-4 w-4 shrink-0", r.status === "pending" ? "text-warning" : r.status === "review" ? "text-primary" : "text-success")} />
                  <span className="text-sm font-medium truncate">
                    <SensitiveText blurred={blurContent}>{r.content}</SensitiveText>
                  </span>
                </div>

                {/* Type */}
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-secondary text-muted-foreground uppercase w-fit">{r.type}</span>

                {/* Reported User */}
                <div className="flex items-center gap-2 min-w-0">
                  <div className="h-6 w-6 rounded-full bg-destructive/10 flex items-center justify-center text-[9px] font-bold text-destructive shrink-0">{r.reportedUser.charAt(0)}</div>
                  <span className="text-xs font-semibold truncate text-destructive">{r.reportedUser}</span>
                </div>

                {/* Reporter */}
                <div className="flex items-center gap-1.5 min-w-0">
                  <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center text-[8px] font-bold text-primary shrink-0">{r.reporter.charAt(0)}</div>
                  <span className="text-xs font-medium truncate">{r.reporter}</span>
                </div>

                {/* Conversation */}
                <div className="min-w-0">
                  {convo ? (
                    <div className="flex items-center gap-1.5">
                      <MessageSquare className="h-3 w-3 text-muted-foreground shrink-0" />
                      {convo.type === "direct" ? (
                        <span className="text-xs font-semibold truncate">{convoDisplay}</span>
                      ) : (
                        <span className="text-xs font-medium truncate">{convoDisplay}</span>
                      )}
                      <span className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase shrink-0",
                        convo.type === "direct" ? "bg-primary/10 text-primary" : convo.type === "support" ? "bg-warning/10 text-warning" : "bg-secondary text-muted-foreground"
                      )}>{convo.type}</span>
                    </div>
                  ) : <span className="text-xs text-muted-foreground">—</span>}
                </div>

                {/* Participants */}
                <div className="flex -space-x-1.5">
                  {convoParticipants.map(u => u && (
                    <div key={u.id} className="h-5 w-5 rounded-full bg-secondary border-2 border-card flex items-center justify-center text-[8px] font-bold text-muted-foreground" title={u.name}>{u.avatar}</div>
                  ))}
                </div>

                {/* Evidence */}
                {ev.length > 0 ? (
                  <div className="flex items-center gap-0.5">
                    {ev.slice(0, 2).map((e, i) => (
                      <div key={i} className="h-6 w-6 rounded bg-secondary flex items-center justify-center">{mediaIcon(e.type, "h-3 w-3")}</div>
                    ))}
                    {ev.length > 2 && <span className="text-[10px] text-muted-foreground">+{ev.length - 2}</span>}
                  </div>
                ) : <span className="text-[10px] text-muted-foreground">—</span>}

                {/* Status */}
                <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full capitalize w-fit", statusStyles[r.status])}>{r.status}</span>

                {/* Time */}
                <span className="text-[11px] text-muted-foreground">{r.time}</span>

                {/* Actions */}
                <div onClick={e => e.stopPropagation()}>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="h-7 w-7 rounded-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-secondary text-muted-foreground">
                        <MoreHorizontal className="h-3.5 w-3.5" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem onClick={() => { setSelectedReport(r); setActiveTab("summary"); }}><Eye className="h-3.5 w-3.5 mr-2" /> View Report</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => { setSelectedReport(r); setActiveTab("chat"); }}><MessageSquare className="h-3.5 w-3.5 mr-2" /> View Chat Evidence</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => { setSelectedReport(r); setActiveTab("evidence"); }}><FileImage className="h-3.5 w-3.5 mr-2" /> View Attachments</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => toast.success("Marked as reviewing")}><Clock className="h-3.5 w-3.5 mr-2" /> Mark Reviewing</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => toast.success("Resolved")}><CheckCircle className="h-3.5 w-3.5 mr-2" /> Resolve</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => toast.success("User blocked")} className="text-destructive"><Ban className="h-3.5 w-3.5 mr-2" /> Block User</DropdownMenuItem>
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
