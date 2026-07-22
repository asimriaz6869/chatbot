import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authApi } from "@/lib/api/auth";
import { authStorage, type StoredAdmin } from "@/lib/api/authStorage";
import { ApiError, type AdminUser } from "@/lib/api/types";
import { projectStore } from "@/stores/projectStore";

export type LockScreenPrefs = {
  enabled: boolean;
  require_password: boolean;
  auto_lock: boolean;
};

export type PrivacyPrefs = {
  hide_sensitive: boolean;
  blur_content: boolean;
};

const defaultLockPrefs: LockScreenPrefs = {
  enabled: true,
  require_password: true,
  auto_lock: true,
};

const defaultPrivacyPrefs: PrivacyPrefs = {
  hide_sensitive: false,
  blur_content: false,
};

function toStoredAdmin(user: Pick<AdminUser, "id" | "name" | "email" | "role" | "status" | "avatar_url">): StoredAdmin {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    avatar_url: user.avatar_url ?? null,
  };
}

interface AuthContextType {
  isAuthenticated: boolean;
  isBootstrapping: boolean;
  isLoading: boolean;
  isLocked: boolean;
  admin: StoredAdmin | null;
  login: (email: string, password: string, remember?: boolean) => Promise<{ ok: true } | { ok: false; message: string }>;
  logout: () => Promise<void>;
  logoutAll: () => Promise<void>;
  lockScreen: () => void;
  unlockScreen: (password?: string) => Promise<boolean>;
  updateAdmin: (user: StoredAdmin) => void;
  sessionTimeoutMinutes: number | null;
  setSessionTimeoutMinutes: (minutes: number | null) => void;
  lockScreenPreferences: LockScreenPrefs;
  setLockScreenPreferences: (prefs: LockScreenPrefs) => void;
  privacyPreferences: PrivacyPrefs;
  setPrivacyPreferences: (prefs: PrivacyPrefs) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isBootstrapping, setIsBootstrapping] = useState(() => authStorage.isAuthenticated());
  const [isAuthenticated, setIsAuthenticated] = useState(() => authStorage.isAuthenticated());
  const [isLoading, setIsLoading] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [admin, setAdmin] = useState<StoredAdmin | null>(() => authStorage.getUser());
  const [sessionTimeoutMinutes, setSessionTimeoutMinutes] = useState<number | null>(30);
  const [lockScreenPreferences, setLockScreenPreferences] = useState<LockScreenPrefs>(defaultLockPrefs);
  const [privacyPreferences, setPrivacyPreferences] = useState<PrivacyPrefs>(defaultPrivacyPrefs);

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      if (!authStorage.isAuthenticated()) {
        setIsBootstrapping(false);
        return;
      }

      try {
        const { user } = await authApi.me();
        if (cancelled) return;

        const nextAdmin = toStoredAdmin(user);
        setAdmin(nextAdmin);
        setSessionTimeoutMinutes(user.session_timeout_minutes ?? 30);
        if (user.lock_screen_preferences) {
          setLockScreenPreferences({ ...defaultLockPrefs, ...user.lock_screen_preferences });
        }
        if (user.privacy_preferences) {
          setPrivacyPreferences({ ...defaultPrivacyPrefs, ...user.privacy_preferences });
        }
        setIsAuthenticated(true);
        authStorage.persist({
          token: authStorage.getToken()!,
          user: nextAdmin,
          expiresAt: authStorage.getExpiresAt(),
        });
      } catch {
        if (cancelled) return;
        authStorage.clear();
        setAdmin(null);
        setIsAuthenticated(false);
        setIsLocked(false);
      } finally {
        if (!cancelled) setIsBootstrapping(false);
      }
    }

    void bootstrap();

    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (email: string, password: string, remember = false) => {
    setIsLoading(true);

    try {
      const data = await authApi.login({ email, password, remember });
      const nextAdmin = toStoredAdmin(data.user);

      authStorage.persist({
        token: data.token,
        user: nextAdmin,
        expiresAt: data.expires_at,
      });

      setAdmin(nextAdmin);
      setSessionTimeoutMinutes(data.user.session_timeout_minutes ?? 30);
      if (data.user.lock_screen_preferences) {
        setLockScreenPreferences({ ...defaultLockPrefs, ...data.user.lock_screen_preferences });
      }
      if (data.user.privacy_preferences) {
        setPrivacyPreferences({ ...defaultPrivacyPrefs, ...data.user.privacy_preferences });
      }
      setIsAuthenticated(true);
      setIsLocked(false);

      return { ok: true as const };
    } catch (error) {
      const message = error instanceof ApiError
        ? (error.errors?.email?.[0] || error.errors?.password?.[0] || error.message)
        : "Unable to sign in. Please try again.";

      return { ok: false as const, message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      if (authStorage.getToken()) {
        await authApi.logout();
      }
    } catch {
      // Always clear local session even if the API call fails.
    } finally {
      authStorage.clear();
      projectStore.reset();
      setAdmin(null);
      setIsAuthenticated(false);
      setIsLocked(false);
    }
  }, []);

  const logoutAll = useCallback(async () => {
    try {
      if (authStorage.getToken()) {
        await authApi.logoutAll();
      }
    } catch {
      // Clear locally anyway.
    } finally {
      authStorage.clear();
      projectStore.reset();
      setAdmin(null);
      setIsAuthenticated(false);
      setIsLocked(false);
    }
  }, []);

  const lockScreen = useCallback(() => {
    setLockScreenPreferences((prefs) => {
      if (prefs.enabled) {
        setIsLocked(true);
      }
      return prefs;
    });
  }, []);

  const unlockScreen = useCallback(async (password = "") => {
    if (!admin?.email) return false;

    // Fast unlock when password is not required.
    if (!lockScreenPreferences.require_password) {
      setIsLocked(false);
      return true;
    }

    if (!password) return false;

    try {
      const data = await authApi.login({
        email: admin.email,
        password,
        remember: Boolean(authStorage.getExpiresAt()),
        device_name: "LoCoNet Admin Console (unlock)",
      });

      const nextAdmin = toStoredAdmin(data.user);

      authStorage.persist({
        token: data.token,
        user: nextAdmin,
        expiresAt: data.expires_at,
      });

      setAdmin(nextAdmin);
      setSessionTimeoutMinutes(data.user.session_timeout_minutes ?? 30);
      if (data.user.lock_screen_preferences) {
        setLockScreenPreferences({ ...defaultLockPrefs, ...data.user.lock_screen_preferences });
      }
      if (data.user.privacy_preferences) {
        setPrivacyPreferences({ ...defaultPrivacyPrefs, ...data.user.privacy_preferences });
      }
      setIsLocked(false);
      return true;
    } catch {
      return false;
    }
  }, [admin?.email, lockScreenPreferences.require_password]);

  const updateAdmin = useCallback((user: StoredAdmin) => {
    setAdmin(user);
    const token = authStorage.getToken();
    if (!token) return;
    authStorage.persist({
      token,
      user,
      expiresAt: authStorage.getExpiresAt(),
    });
  }, []);

  const value = useMemo(
    () => ({
      isAuthenticated,
      isBootstrapping,
      isLoading,
      isLocked,
      admin,
      login,
      logout,
      logoutAll,
      lockScreen,
      unlockScreen,
      updateAdmin,
      sessionTimeoutMinutes,
      setSessionTimeoutMinutes,
      lockScreenPreferences,
      setLockScreenPreferences,
      privacyPreferences,
      setPrivacyPreferences,
    }),
    [admin, isAuthenticated, isBootstrapping, isLoading, isLocked, lockScreen, lockScreenPreferences, login, logout, logoutAll, privacyPreferences, sessionTimeoutMinutes, unlockScreen, updateAdmin],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
