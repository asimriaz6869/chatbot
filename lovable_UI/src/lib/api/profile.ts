import { apiRequest, apiUpload } from "@/lib/api/client";
import type { AdminUser } from "@/lib/api/types";

export type UpdateProfilePayload = {
  name: string;
  email: string;
  status: "online" | "away" | "busy";
};

export type ChangePasswordPayload = {
  current_password: string;
  password: string;
};

export type LoginHistoryItem = {
  id: string;
  device: string;
  ip: string;
  status: "success" | "failed";
  occurred_at: string | null;
  date: string;
};

export type NotificationPreferences = {
  enabled: boolean;
  sound: boolean;
  in_app: boolean;
  reports: boolean;
  system: boolean;
};

export type LockScreenPreferences = {
  enabled: boolean;
  require_password: boolean;
  auto_lock: boolean;
};

export type PrivacyPreferences = {
  hide_sensitive: boolean;
  blur_content: boolean;
};

export type ActivityItem = {
  id: string;
  action: string;
  type: "moderation" | "report" | "settings" | "review" | string;
  time: string;
  occurred_at: string | null;
};

export type SessionItem = {
  id: string;
  device: string;
  location: string;
  ip: string | null;
  current: boolean;
  last_active: string;
  last_used_at: string | null;
  created_at: string | null;
};

export const profileApi = {
  get() {
    return apiRequest<{ user: AdminUser }>("/profile", {
      method: "GET",
    });
  },

  update(payload: UpdateProfilePayload) {
    return apiRequest<{ user: AdminUser }>("/profile", {
      method: "PUT",
      body: payload,
    });
  },

  uploadAvatar(file: File) {
    const formData = new FormData();
    formData.append("avatar", file);
    return apiUpload<{ user: AdminUser }>("/profile/avatar", formData);
  },

  deleteAvatar() {
    return apiRequest<{ user: AdminUser }>("/profile/avatar", {
      method: "DELETE",
    });
  },

  changePassword(payload: ChangePasswordPayload) {
    return apiRequest<null>("/profile/password", {
      method: "PUT",
      body: payload,
    });
  },

  loginHistory() {
    return apiRequest<{ items: LoginHistoryItem[] }>("/profile/login-history", {
      method: "GET",
    });
  },

  activityLog() {
    return apiRequest<{ items: ActivityItem[] }>("/profile/activity", {
      method: "GET",
    });
  },

  sessions() {
    return apiRequest<{ items: SessionItem[]; session_timeout_minutes: number | null }>("/profile/sessions", {
      method: "GET",
    });
  },

  updateSessionSettings(session_timeout_minutes: number | null) {
    return apiRequest<{ session_timeout_minutes: number | null }>("/profile/session-settings", {
      method: "PUT",
      body: { session_timeout_minutes },
    });
  },

  revokeSession(tokenId: string) {
    return apiRequest<null>(`/profile/sessions/${tokenId}`, {
      method: "DELETE",
    });
  },

  getNotificationPreferences() {
    return apiRequest<{ preferences: NotificationPreferences }>("/profile/notification-preferences", {
      method: "GET",
    });
  },

  updateNotificationPreferences(payload: NotificationPreferences) {
    return apiRequest<{ preferences: NotificationPreferences }>("/profile/notification-preferences", {
      method: "PUT",
      body: payload,
    });
  },

  getLockScreenPreferences() {
    return apiRequest<{ preferences: LockScreenPreferences }>("/profile/lock-screen-preferences", {
      method: "GET",
    });
  },

  updateLockScreenPreferences(payload: LockScreenPreferences) {
    return apiRequest<{ preferences: LockScreenPreferences }>("/profile/lock-screen-preferences", {
      method: "PUT",
      body: payload,
    });
  },

  getPrivacyPreferences() {
    return apiRequest<{ preferences: PrivacyPreferences }>("/profile/privacy-preferences", {
      method: "GET",
    });
  },

  updatePrivacyPreferences(payload: PrivacyPreferences) {
    return apiRequest<{ preferences: PrivacyPreferences }>("/profile/privacy-preferences", {
      method: "PUT",
      body: payload,
    });
  },
};
