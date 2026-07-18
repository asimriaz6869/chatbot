import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authApi } from "@/lib/api/auth";
import { authStorage, type StoredAdmin } from "@/lib/api/authStorage";
import { ApiError } from "@/lib/api/types";

interface AuthContextType {
  isAuthenticated: boolean;
  isBootstrapping: boolean;
  isLoading: boolean;
  isLocked: boolean;
  admin: StoredAdmin | null;
  login: (email: string, password: string, remember?: boolean) => Promise<{ ok: true } | { ok: false; message: string }>;
  logout: () => Promise<void>;
  lockScreen: () => void;
  unlockScreen: (password: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isBootstrapping, setIsBootstrapping] = useState(() => authStorage.isAuthenticated());
  const [isAuthenticated, setIsAuthenticated] = useState(() => authStorage.isAuthenticated());
  const [isLoading, setIsLoading] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [admin, setAdmin] = useState<StoredAdmin | null>(() => authStorage.getUser());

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

        const nextAdmin = { id: user.id, name: user.name, email: user.email };
        setAdmin(nextAdmin);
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
      const nextAdmin = {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
      };

      authStorage.persist({
        token: data.token,
        user: nextAdmin,
        expiresAt: data.expires_at,
      });

      setAdmin(nextAdmin);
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
      setAdmin(null);
      setIsAuthenticated(false);
      setIsLocked(false);
    }
  }, []);

  const lockScreen = useCallback(() => {
    setIsLocked(true);
  }, []);

  const unlockScreen = useCallback(async (password: string) => {
    if (!admin?.email) return false;

    try {
      const data = await authApi.login({
        email: admin.email,
        password,
        remember: Boolean(authStorage.getExpiresAt()),
        device_name: "LoCoNet Admin Console (unlock)",
      });

      authStorage.persist({
        token: data.token,
        user: {
          id: data.user.id,
          name: data.user.name,
          email: data.user.email,
        },
        expiresAt: data.expires_at,
      });

      setAdmin({
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
      });
      setIsLocked(false);
      return true;
    } catch {
      return false;
    }
  }, [admin?.email]);

  const value = useMemo(
    () => ({
      isAuthenticated,
      isBootstrapping,
      isLoading,
      isLocked,
      admin,
      login,
      logout,
      lockScreen,
      unlockScreen,
    }),
    [admin, isAuthenticated, isBootstrapping, isLoading, isLocked, lockScreen, login, logout, unlockScreen],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
