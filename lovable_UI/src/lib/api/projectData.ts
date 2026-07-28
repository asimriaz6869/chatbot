import { apiRequest } from "@/lib/api/client";

export type ApiProjectMember = {
  id: string;
  name: string;
  email: string;
  status: "online" | "offline" | "away" | string;
  role: string;
  avatar: string;
  joined_at: string;
  last_active: string;
};

export type ApiProjectConversation = {
  id: string;
  title: string;
  last_msg: string;
  participants: string[];
  participant_count: number;
  status: "active" | "idle" | "closed" | string;
  unread: number;
  type: "group" | "direct" | "support" | string;
  time: string;
  last_activity_at?: string | null;
};

export type ApiProjectMessage = {
  id: string;
  conversation_id: string;
  sender_id: string;
  sender_name: string;
  sender_avatar: string;
  content: string;
  type: "text" | "image" | "voice" | "file" | string;
  media_url?: string | null;
  timestamp?: string | null;
};

export type ApiProjectMedia = {
  id: string;
  name: string;
  type: "image" | "voice" | "video" | "document" | string;
  size: string;
  size_bytes: number;
  uploaded: string;
  uploaded_by: string;
  conversation_id?: string | null;
  url: string;
  flagged: boolean;
  uploaded_at?: string | null;
};

export type ApiProjectReport = {
  id: string;
  content: string;
  description: string;
  type: string;
  status: "pending" | "review" | "resolved" | string;
  reporter: string;
  reporter_id: string;
  reported_user: string;
  reported_user_id: string;
  conversation_id?: string | null;
  reported_message_id?: string | null;
  time: string;
  created_at?: string | null;
};

export type ApiProjectBlockedUser = {
  id: string;
  user_id: string;
  name: string;
  email: string;
  reason: string;
  duration: string;
  blocked_by: string;
  blocked_at: string;
};

export type ApiRealtimeEvent = {
  id: string;
  text: string;
  type: "success" | "warning" | "neutral" | "error" | string;
  time: string;
  occurred_at?: string | null;
};

export const projectDataApi = {
  users(projectId: string) {
    return apiRequest<{ items: ApiProjectMember[] }>(`/projects/${projectId}/users`);
  },
  conversations(projectId: string) {
    return apiRequest<{ items: ApiProjectConversation[] }>(`/projects/${projectId}/conversations`);
  },
  conversation(projectId: string, conversationId: string) {
    return apiRequest<{ conversation: ApiProjectConversation }>(
      `/projects/${projectId}/conversations/${conversationId}`,
    );
  },
  messages(projectId: string, conversationId: string) {
    return apiRequest<{ items: ApiProjectMessage[] }>(
      `/projects/${projectId}/conversations/${conversationId}/messages`,
    );
  },
  media(projectId: string) {
    return apiRequest<{ items: ApiProjectMedia[] }>(`/projects/${projectId}/media`);
  },
  reports(projectId: string) {
    return apiRequest<{ items: ApiProjectReport[] }>(`/projects/${projectId}/reports`);
  },
  blockedUsers(projectId: string) {
    return apiRequest<{ items: ApiProjectBlockedUser[] }>(`/projects/${projectId}/blocked-users`);
  },
  realtimeEvents(projectId: string) {
    return apiRequest<{ items: ApiRealtimeEvent[] }>(`/projects/${projectId}/realtime-events`);
  },
};
