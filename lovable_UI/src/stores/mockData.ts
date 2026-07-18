// Structured mock data that behaves like real backend data
// All entities reference project names for filtering

export interface MockUser {
  id: string;
  name: string;
  email: string;
  status: "online" | "offline" | "away";
  role: string;
  project: string;
  avatar: string;
  joinedAt: string;
  lastActive: string;
}

export interface MockMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  content: string;
  timestamp: string;
  type: "text" | "image" | "voice" | "file";
  mediaUrl?: string;
}

export interface MockConversation {
  id: string;
  title: string;
  lastMsg: string;
  participants: string[];
  participantCount: number;
  status: "active" | "idle" | "closed";
  project: string;
  time: string;
  unread: number;
  type: "group" | "direct" | "support";
}

export interface MockReport {
  id: string;
  content: string;
  description: string;
  type: string;
  status: "pending" | "review" | "resolved";
  reporter: string;
  reporterId: string;
  reportedUser: string;
  reportedUserId: string;
  project: string;
  time: string;
  createdAt: string;
  conversationId?: string;
  reportedMessageId?: string;
}

export interface MockBlockedUser {
  id: string;
  userId: string;
  name: string;
  email: string;
  reason: string;
  duration: string;
  project: string;
  blockedAt: string;
  blockedBy: string;
}

export interface MockMedia {
  id: string;
  name: string;
  type: "image" | "voice" | "video" | "document";
  size: string;
  sizeBytes: number;
  project: string;
  uploaded: string;
  uploadedBy: string;
  conversationId?: string;
  url: string;
  flagged: boolean;
}

export interface MockRealtimeEvent {
  id: string;
  text: string;
  type: "success" | "warning" | "neutral" | "error";
  time: string;
  project: string;
}

// ── Users ──
export const USERS: MockUser[] = [
  { id: "u1", name: "Ahmad Khalil", email: "ahmad@yekbun.com", status: "online", role: "Admin", project: "YekBun_Live", avatar: "AK", joinedAt: "2025-06-15", lastActive: "Just now" },
  { id: "u2", name: "Sara Hassan", email: "sara@yekbun.com", status: "online", role: "User", project: "YekBun_Live", avatar: "SH", joinedAt: "2025-07-20", lastActive: "2m ago" },
  { id: "u3", name: "Omar Naji", email: "omar@yahala.io", status: "offline", role: "Moderator", project: "Yahala_Live", avatar: "ON", joinedAt: "2025-05-10", lastActive: "1h ago" },
  { id: "u4", name: "Lina Farah", email: "lina@yahala.io", status: "online", role: "User", project: "Yahala_Live", avatar: "LF", joinedAt: "2025-08-01", lastActive: "5m ago" },
  { id: "u5", name: "Kerem Yildiz", email: "kerem@logiteam.dev", status: "offline", role: "Admin", project: "LogiTeam_Chat", avatar: "KY", joinedAt: "2025-09-03", lastActive: "3h ago" },
  { id: "u6", name: "Dina Mansour", email: "dina@logiteam.dev", status: "online", role: "User", project: "LogiTeam_Chat", avatar: "DM", joinedAt: "2025-10-12", lastActive: "Just now" },
  { id: "u7", name: "Rami Saleh", email: "rami@yekbun.com", status: "away", role: "Support", project: "YekBun_Live", avatar: "RS", joinedAt: "2025-04-22", lastActive: "15m ago" },
  { id: "u8", name: "Nour Issa", email: "nour@yahala.io", status: "online", role: "User", project: "Yahala_Live", avatar: "NI", joinedAt: "2025-11-05", lastActive: "1m ago" },
  { id: "u9", name: "Tarek Bazzi", email: "tarek@yekbun.com", status: "online", role: "User", project: "YekBun_Live", avatar: "TB", joinedAt: "2025-12-01", lastActive: "8m ago" },
  { id: "u10", name: "Maya Khoury", email: "maya@yahala.io", status: "offline", role: "Support", project: "Yahala_Live", avatar: "MK", joinedAt: "2025-09-18", lastActive: "2h ago" },
  { id: "u11", name: "Fadi Nassar", email: "fadi@logiteam.dev", status: "online", role: "Moderator", project: "LogiTeam_Chat", avatar: "FN", joinedAt: "2025-11-20", lastActive: "Just now" },
  { id: "u12", name: "Hana Deeb", email: "hana@logiteam.dev", status: "away", role: "User", project: "LogiTeam_Chat", avatar: "HD", joinedAt: "2026-01-05", lastActive: "30m ago" },
];

// ── Messages ──
export const MESSAGES: MockMessage[] = [
  { id: "msg1", conversationId: "c1", senderId: "u1", senderName: "Ahmad Khalil", senderAvatar: "AK", content: "Hi team, we have a new support ticket from a premium user.", timestamp: "2026-04-06T09:00:00Z", type: "text" },
  { id: "msg2", conversationId: "c1", senderId: "u7", senderName: "Rami Saleh", senderAvatar: "RS", content: "I'll take a look. What's the issue?", timestamp: "2026-04-06T09:01:00Z", type: "text" },
  { id: "msg3", conversationId: "c1", senderId: "u2", senderName: "Sara Hassan", senderAvatar: "SH", content: "They're having trouble with voice messages on Android.", timestamp: "2026-04-06T09:02:00Z", type: "text" },
  { id: "msg4", conversationId: "c1", senderId: "u7", senderName: "Rami Saleh", senderAvatar: "RS", content: "Got it. I'll check the logs and get back to you.", timestamp: "2026-04-06T09:03:00Z", type: "text" },
  { id: "msg5", conversationId: "c1", senderId: "u1", senderName: "Ahmad Khalil", senderAvatar: "AK", content: "Thanks Rami. Issue resolved, closing ticket.", timestamp: "2026-04-06T09:15:00Z", type: "text" },
  { id: "msg6", conversationId: "c2", senderId: "u2", senderName: "Sara Hassan", senderAvatar: "SH", content: "Welcome to the team everyone! 🎉", timestamp: "2026-04-06T08:30:00Z", type: "text" },
  { id: "msg7", conversationId: "c2", senderId: "u9", senderName: "Tarek Bazzi", senderAvatar: "TB", content: "Thanks! Excited to be here.", timestamp: "2026-04-06T08:32:00Z", type: "text" },
  { id: "msg8", conversationId: "c2", senderId: "u1", senderName: "Ahmad Khalil", senderAvatar: "AK", content: "Welcome aboard Tarek!", timestamp: "2026-04-06T08:35:00Z", type: "text" },
  { id: "msg9", conversationId: "c3", senderId: "u5", senderName: "Kerem Yildiz", senderAvatar: "KY", content: "Build v2.4 has been deployed to staging.", timestamp: "2026-04-06T07:45:00Z", type: "text" },
  { id: "msg10", conversationId: "c3", senderId: "u6", senderName: "Dina Mansour", senderAvatar: "DM", content: "Running integration tests now.", timestamp: "2026-04-06T07:50:00Z", type: "text" },
  { id: "msg11", conversationId: "c3", senderId: "u11", senderName: "Fadi Nassar", senderAvatar: "FN", content: "All tests passed ✅ Build v2.4 deployed successfully.", timestamp: "2026-04-06T08:00:00Z", type: "text" },
  { id: "msg12", conversationId: "c4", senderId: "u4", senderName: "Lina Farah", senderAvatar: "LF", content: "New review submitted by a user in Egypt.", timestamp: "2026-04-06T06:00:00Z", type: "text" },
  { id: "msg13", conversationId: "c4", senderId: "u3", senderName: "Omar Naji", senderAvatar: "ON", content: "I'll review the feedback. Thanks Lina.", timestamp: "2026-04-06T06:10:00Z", type: "text" },
  { id: "msg14", conversationId: "c5", senderId: "u11", senderName: "Fadi Nassar", senderAvatar: "FN", content: "Found an audio glitch on iOS when switching channels.", timestamp: "2026-04-06T05:00:00Z", type: "text" },
  { id: "msg15", conversationId: "c5", senderId: "u5", senderName: "Kerem Yildiz", senderAvatar: "KY", content: "Patch deployed. Audio glitch on iOS fixed.", timestamp: "2026-04-06T05:30:00Z", type: "text" },
  { id: "msg16", conversationId: "c6", senderId: "u8", senderName: "Nour Issa", senderAvatar: "NI", content: "Server maintenance tonight at 2 AM UTC.", timestamp: "2026-04-06T03:00:00Z", type: "text" },
  { id: "msg17", conversationId: "c7", senderId: "u1", senderName: "Ahmad Khalil", senderAvatar: "AK", content: "Hey Sara, did you see the new analytics report?", timestamp: "2026-04-06T10:00:00Z", type: "text" },
  { id: "msg18", conversationId: "c7", senderId: "u2", senderName: "Sara Hassan", senderAvatar: "SH", content: "Yes! The engagement numbers look great this month.", timestamp: "2026-04-06T10:02:00Z", type: "text" },
  { id: "msg19", conversationId: "c8", senderId: "u3", senderName: "Omar Naji", senderAvatar: "ON", content: "We need to discuss the moderation policy update.", timestamp: "2026-04-06T09:30:00Z", type: "text" },
  { id: "msg20", conversationId: "c8", senderId: "u10", senderName: "Maya Khoury", senderAvatar: "MK", content: "I've drafted the new guidelines. Sending them over.", timestamp: "2026-04-06T09:35:00Z", type: "text" },
];

// ── Conversations ──
export const CONVERSATIONS: MockConversation[] = [
  { id: "c1", title: "Support Channel", lastMsg: "Issue resolved, closing ticket.", participants: ["u1", "u2", "u7"], participantCount: 3, status: "active", project: "YekBun_Live", time: "2m ago", unread: 0, type: "support" },
  { id: "c2", title: "General Chat", lastMsg: "Welcome to the team!", participants: ["u1", "u2", "u7", "u9"], participantCount: 12, status: "active", project: "YekBun_Live", time: "5m ago", unread: 3, type: "group" },
  { id: "c3", title: "Dev Updates", lastMsg: "Build v2.4 deployed successfully.", participants: ["u5", "u6", "u11"], participantCount: 5, status: "active", project: "LogiTeam_Chat", time: "15m ago", unread: 0, type: "group" },
  { id: "c4", title: "Customer Feedback", lastMsg: "New review submitted.", participants: ["u3", "u4", "u8"], participantCount: 8, status: "idle", project: "Yahala_Live", time: "1h ago", unread: 1, type: "group" },
  { id: "c5", title: "Bug Reports", lastMsg: "Audio glitch on iOS fixed.", participants: ["u5", "u11", "u12"], participantCount: 4, status: "active", project: "LogiTeam_Chat", time: "30m ago", unread: 0, type: "support" },
  { id: "c6", title: "Announcements", lastMsg: "Server maintenance tonight.", participants: ["u3", "u4", "u8", "u10"], participantCount: 20, status: "idle", project: "Yahala_Live", time: "3h ago", unread: 0, type: "group" },
  { id: "c7", title: "Ahmad & Sara DM", lastMsg: "The engagement numbers look great this month.", participants: ["u1", "u2"], participantCount: 2, status: "active", project: "YekBun_Live", time: "10m ago", unread: 1, type: "direct" },
  { id: "c8", title: "Moderation Team", lastMsg: "I've drafted the new guidelines.", participants: ["u3", "u10"], participantCount: 2, status: "active", project: "Yahala_Live", time: "25m ago", unread: 2, type: "direct" },
];

// ── Reports ──
export const REPORTS: MockReport[] = [
  { id: "r1", content: "Spam messages in general chat", description: "User repeatedly posting promotional links in the general chat channel. Multiple users have reported this behavior.", type: "Spam", status: "pending", reporter: "Sara H.", reporterId: "u2", reportedUser: "Unknown Bot", reportedUserId: "u99", project: "YekBun_Live", time: "10m ago", createdAt: "2026-04-06T09:50:00Z", conversationId: "c2", reportedMessageId: "msg7" },
  { id: "r2", content: "Inappropriate profile picture", description: "User has set a profile picture that violates community guidelines. The image contains offensive content.", type: "Content", status: "review", reporter: "Omar N.", reporterId: "u3", reportedUser: "User_445", reportedUserId: "u98", project: "Yahala_Live", time: "1h ago", createdAt: "2026-04-06T09:00:00Z", conversationId: "c4", reportedMessageId: "msg12" },
  { id: "r3", content: "Harassment in DMs", description: "A user is sending threatening and harassing messages via direct messages to multiple users.", type: "Abuse", status: "pending", reporter: "Lina F.", reporterId: "u4", reportedUser: "TrollUser99", reportedUserId: "u97", project: "Yahala_Live", time: "2h ago", createdAt: "2026-04-06T08:00:00Z", conversationId: "c8", reportedMessageId: "msg19" },
  { id: "r4", content: "Bot spamming links", description: "Automated bot account posting phishing links in the dev updates channel.", type: "Spam", status: "resolved", reporter: "Kerem Y.", reporterId: "u5", reportedUser: "SpamBot_42", reportedUserId: "u96", project: "LogiTeam_Chat", time: "1d ago", createdAt: "2026-04-05T10:00:00Z", conversationId: "c3", reportedMessageId: "msg9" },
  { id: "r5", content: "Impersonating admin", description: "User changed their display name and avatar to impersonate a system administrator.", type: "Abuse", status: "pending", reporter: "Dina M.", reporterId: "u6", reportedUser: "FakeAdmin", reportedUserId: "u95", project: "LogiTeam_Chat", time: "4h ago", createdAt: "2026-04-06T06:00:00Z", conversationId: "c5", reportedMessageId: "msg14" },
];

// ── Blocked Users ──
export const BLOCKED_USERS: MockBlockedUser[] = [
  { id: "b1", userId: "u96", name: "SpamBot_42", email: "bot42@spam.net", reason: "Automated spam", duration: "Permanent", project: "YekBun_Live", blockedAt: "2026-04-04", blockedBy: "Ahmad Khalil" },
  { id: "b2", userId: "u97", name: "TrollUser99", email: "troll@temp.io", reason: "Harassment", duration: "30 days", project: "Yahala_Live", blockedAt: "2026-04-01", blockedBy: "Omar Naji" },
  { id: "b3", userId: "u95", name: "FakeAccount", email: "fake@temp.io", reason: "Impersonation", duration: "Permanent", project: "LogiTeam_Chat", blockedAt: "2026-03-30", blockedBy: "Kerem Yildiz" },
  { id: "b4", userId: "u94", name: "AbusiveUser", email: "abuse@temp.io", reason: "Repeated violations", duration: "90 days", project: "YekBun_Live", blockedAt: "2026-03-25", blockedBy: "Rami Saleh" },
];

// ── Media ──
export const MEDIA: MockMedia[] = [
  { id: "m1", name: "screenshot.png", type: "image", size: "2.4 MB", sizeBytes: 2516582, project: "YekBun_Live", uploaded: "1h ago", uploadedBy: "Ahmad Khalil", conversationId: "c1", url: "/placeholder.svg", flagged: false },
  { id: "m2", name: "voice_note.ogg", type: "voice", size: "340 KB", sizeBytes: 348160, project: "YekBun_Live", uploaded: "2h ago", uploadedBy: "Sara Hassan", conversationId: "c2", url: "/placeholder.svg", flagged: false },
  { id: "m3", name: "report.pdf", type: "document", size: "1.1 MB", sizeBytes: 1153434, project: "Yahala_Live", uploaded: "3h ago", uploadedBy: "Omar Naji", url: "/placeholder.svg", flagged: false },
  { id: "m4", name: "demo_video.mp4", type: "video", size: "18.5 MB", sizeBytes: 19398656, project: "LogiTeam_Chat", uploaded: "5h ago", uploadedBy: "Kerem Yildiz", conversationId: "c3", url: "/placeholder.svg", flagged: false },
  { id: "m5", name: "logo.svg", type: "image", size: "45 KB", sizeBytes: 46080, project: "Yahala_Live", uploaded: "1d ago", uploadedBy: "Lina Farah", url: "/placeholder.svg", flagged: false },
  { id: "m6", name: "meeting_rec.ogg", type: "voice", size: "1.2 MB", sizeBytes: 1258291, project: "LogiTeam_Chat", uploaded: "1d ago", uploadedBy: "Fadi Nassar", conversationId: "c5", url: "/placeholder.svg", flagged: false },
  { id: "m7", name: "dashboard_mockup.png", type: "image", size: "3.8 MB", sizeBytes: 3984588, project: "YekBun_Live", uploaded: "2d ago", uploadedBy: "Tarek Bazzi", url: "/placeholder.svg", flagged: true },
  { id: "m8", name: "api_docs.pdf", type: "document", size: "890 KB", sizeBytes: 911360, project: "LogiTeam_Chat", uploaded: "3d ago", uploadedBy: "Dina Mansour", url: "/placeholder.svg", flagged: false },
  { id: "m9", name: "onboarding_video.mp4", type: "video", size: "24.1 MB", sizeBytes: 25270886, project: "Yahala_Live", uploaded: "4d ago", uploadedBy: "Nour Issa", url: "/placeholder.svg", flagged: false },
  { id: "m10", name: "team_photo.jpg", type: "image", size: "5.2 MB", sizeBytes: 5452595, project: "YekBun_Live", uploaded: "5d ago", uploadedBy: "Rami Saleh", url: "/placeholder.svg", flagged: false },
];

// ── Realtime Events ──
export const REALTIME_EVENTS: MockRealtimeEvent[] = [
  { id: "e1", text: "User Ahmad Khalil connected", type: "success", time: "Just now", project: "YekBun_Live" },
  { id: "e2", text: "Message delivered to Support Channel", type: "neutral", time: "1s ago", project: "YekBun_Live" },
  { id: "e3", text: "Voice message uploaded", type: "neutral", time: "5s ago", project: "YekBun_Live" },
  { id: "e4", text: "WebSocket reconnect for user Rami S.", type: "warning", time: "12s ago", project: "YekBun_Live" },
  { id: "e5", text: "Push notification sent (batch: 24)", type: "success", time: "30s ago", project: "Yahala_Live" },
  { id: "e6", text: "Rate limit warning: 95% threshold", type: "warning", time: "1m ago", project: "LogiTeam_Chat" },
  { id: "e7", text: "User Lina Farah connected", type: "success", time: "2m ago", project: "Yahala_Live" },
  { id: "e8", text: "File upload completed: report.pdf", type: "neutral", time: "3m ago", project: "Yahala_Live" },
  { id: "e9", text: "New conversation created: Bug Reports", type: "neutral", time: "5m ago", project: "LogiTeam_Chat" },
  { id: "e10", text: "User Dina Mansour went offline", type: "warning", time: "8m ago", project: "LogiTeam_Chat" },
  { id: "e11", text: "Moderation action: user blocked", type: "error", time: "10m ago", project: "Yahala_Live" },
  { id: "e12", text: "API key rotated for project", type: "neutral", time: "15m ago", project: "YekBun_Live" },
];

// ── Filter helpers ──
export function filterByProject<T extends { project: string }>(items: T[], projectName: string): T[] {
  if (projectName === "all") return items;
  return items.filter(i => i.project === projectName);
}

export function getMessagesForConversation(conversationId: string): MockMessage[] {
  return MESSAGES.filter(m => m.conversationId === conversationId);
}

export function getUserById(userId: string): MockUser | undefined {
  return USERS.find(u => u.id === userId);
}

export function getConversationById(id: string): MockConversation | undefined {
  return CONVERSATIONS.find(c => c.id === id);
}

// Chart data
export const CHART_DATA = [
  { name: "Mon", messages: 4200, users: 320 },
  { name: "Tue", messages: 5100, users: 380 },
  { name: "Wed", messages: 4800, users: 350 },
  { name: "Thu", messages: 6200, users: 420 },
  { name: "Fri", messages: 5800, users: 400 },
  { name: "Sat", messages: 3100, users: 220 },
  { name: "Sun", messages: 2800, users: 190 },
];

export const GROWTH_DATA = [
  { name: "Jan", value: 120 }, { name: "Feb", value: 180 }, { name: "Mar", value: 240 },
  { name: "Apr", value: 310 }, { name: "May", value: 420 }, { name: "Jun", value: 580 },
];
