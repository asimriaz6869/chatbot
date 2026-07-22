import { apiRequest } from "@/lib/api/client";
import type { AdminUser, LoginData, LoginPayload } from "@/lib/api/types";

export const authApi = {
  login(payload: LoginPayload) {
    return apiRequest<LoginData>("/auth/login", {
      method: "POST",
      body: {
        ...payload,
        device_name: payload.device_name || "LoCoNet Admin Console",
      },
      auth: false,
    });
  },

  me() {
    return apiRequest<{ user: AdminUser }>("/auth/me", {
      method: "GET",
    });
  },

  logout() {
    return apiRequest<null>("/auth/logout", {
      method: "POST",
    });
  },

  logoutAll() {
    return apiRequest<null>("/auth/logout-all", {
      method: "POST",
    });
  },
};
