const TOKEN_KEY = "chat_admin_token";
const USER_KEY = "chat_admin_user";
const EXPIRES_KEY = "chat_admin_token_expires";

export type StoredAdmin = {
  id: number | string;
  name: string;
  email: string;
  role?: string;
  status?: string;
  avatar_url?: string | null;
};

export const authStorage = {
  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  },

  getUser(): StoredAdmin | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as StoredAdmin;
    } catch {
      return null;
    }
  },

  getExpiresAt(): string | null {
    return localStorage.getItem(EXPIRES_KEY);
  },

  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) return false;

    const expiresAt = this.getExpiresAt();
    if (expiresAt && new Date(expiresAt).getTime() <= Date.now()) {
      this.clear();
      return false;
    }

    return true;
  },

  persist(params: {
    token: string;
    user: StoredAdmin;
    expiresAt?: string | null;
  }): void {
    localStorage.setItem(TOKEN_KEY, params.token);
    localStorage.setItem(USER_KEY, JSON.stringify(params.user));
    if (params.expiresAt) {
      localStorage.setItem(EXPIRES_KEY, params.expiresAt);
    } else {
      localStorage.removeItem(EXPIRES_KEY);
    }
    // Legacy flag kept for any residual UI checks during transition.
    localStorage.setItem("chat_admin_auth", "true");
  },

  clear(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(EXPIRES_KEY);
    localStorage.removeItem("chat_admin_auth");
  },
};
