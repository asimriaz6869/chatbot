import type {
  ApiProjectBlockedUser,
  ApiProjectConversation,
  ApiProjectMedia,
  ApiProjectMember,
  ApiProjectMessage,
  ApiProjectReport,
  ApiRealtimeEvent,
} from "@/lib/api/projectData";
import type {
  MockBlockedUser,
  MockConversation,
  MockMedia,
  MockMessage,
  MockRealtimeEvent,
  MockReport,
  MockUser,
} from "@/stores/mockData";

export function toMockUser(u: ApiProjectMember, projectName = ""): MockUser {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    status: (u.status as MockUser["status"]) || "offline",
    role: u.role,
    project: projectName,
    avatar: u.avatar,
    joinedAt: u.joined_at,
    lastActive: u.last_active,
  };
}

export function toMockConversation(c: ApiProjectConversation, projectName = ""): MockConversation {
  return {
    id: c.id,
    title: c.title,
    lastMsg: c.last_msg,
    participants: c.participants || [],
    participantCount: c.participant_count,
    status: (c.status as MockConversation["status"]) || "active",
    project: projectName,
    time: c.time,
    unread: c.unread,
    type: (c.type as MockConversation["type"]) || "group",
  };
}

export function toMockMessage(m: ApiProjectMessage): MockMessage {
  return {
    id: m.id,
    conversationId: m.conversation_id,
    senderId: m.sender_id,
    senderName: m.sender_name,
    senderAvatar: m.sender_avatar,
    content: m.content,
    timestamp: m.timestamp || new Date().toISOString(),
    type: (m.type as MockMessage["type"]) || "text",
    mediaUrl: m.media_url || undefined,
  };
}

export function toMockMedia(m: ApiProjectMedia, projectName = ""): MockMedia {
  return {
    id: m.id,
    name: m.name,
    type: (m.type as MockMedia["type"]) || "document",
    size: m.size,
    sizeBytes: m.size_bytes,
    project: projectName,
    uploaded: m.uploaded,
    uploadedBy: m.uploaded_by,
    conversationId: m.conversation_id || undefined,
    url: m.url,
    flagged: m.flagged,
  };
}

export function toMockReport(r: ApiProjectReport, projectName = ""): MockReport {
  return {
    id: r.id,
    content: r.content,
    description: r.description,
    type: r.type,
    status: (r.status as MockReport["status"]) || "pending",
    reporter: r.reporter,
    reporterId: r.reporter_id,
    reportedUser: r.reported_user,
    reportedUserId: r.reported_user_id,
    project: projectName,
    time: r.time,
    createdAt: r.created_at || new Date().toISOString(),
    conversationId: r.conversation_id || undefined,
    reportedMessageId: r.reported_message_id || undefined,
  };
}

export function toMockBlocked(b: ApiProjectBlockedUser, projectName = ""): MockBlockedUser {
  return {
    id: b.id,
    userId: b.user_id,
    name: b.name,
    email: b.email,
    reason: b.reason,
    duration: b.duration,
    project: projectName,
    blockedAt: b.blocked_at,
    blockedBy: b.blocked_by,
  };
}

export function toMockRealtime(e: ApiRealtimeEvent, projectName = ""): MockRealtimeEvent {
  return {
    id: e.id,
    text: e.text,
    type: (e.type as MockRealtimeEvent["type"]) || "neutral",
    time: e.time,
    project: projectName,
  };
}
