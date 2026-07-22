import { useState, useEffect, useCallback, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { profileApi, type ActivityItem, type LoginHistoryItem, type SessionItem } from "@/lib/api/profile";
import { ApiError } from "@/lib/api/types";
import { toast } from "sonner";
import { AdminAvatar } from "@/components/AdminAvatar";
import {
  User, Shield, Palette, Activity, Camera, Save, Check, Eye, EyeOff,
  Monitor, Clock, MapPin, Bell, Lock, EyeOff as EyeOffIcon, Sun, Trash2, Loader2
} from "lucide-react";

/* ── Sidebar nav ── */
const sidebarSections = [
  {
    title: "Account",
    items: [
      { id: "profile", label: "Profile", icon: User },
      { id: "security", label: "Security", icon: Shield },
      { id: "activity", label: "Activity Log", icon: Activity },
    ],
  },
  {
    title: "Preferences",
    items: [
      { id: "general", label: "General", icon: Sun },
      { id: "notifications", label: "Notifications", icon: Bell },
      { id: "appearance", label: "Appearance", icon: Palette },
    ],
  },
  {
    title: "System",
    items: [
      { id: "sessions", label: "Sessions", icon: Monitor },
      { id: "lockscreen", label: "Lock Screen", icon: Lock },
      { id: "privacy", label: "Privacy", icon: EyeOffIcon },
    ],
  },
];

/* ── Toggle ── */
function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`relative h-[22px] w-[42px] rounded-full transition-colors duration-200 ${checked ? "bg-primary" : "bg-border"}`}
    >
      <span className={`absolute top-[2px] left-[2px] h-[18px] w-[18px] rounded-full bg-card shadow transition-transform duration-200 ${checked ? "translate-x-5" : ""}`} />
    </button>
  );
}

/* ── Data ── */
/* sessions loaded from API */

/* ── Reusable card wrapper ── */
function SectionCard({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border bg-card overflow-hidden">
      <div className="px-6 py-5 border-b bg-secondary/20">
        <h3 className="text-[15px] font-semibold tracking-tight">{title}</h3>
        {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

function SettingRow({ label, desc, children, last }: { label: string; desc: string; children: React.ReactNode; last?: boolean }) {
  return (
    <div className={`flex items-center justify-between py-4 ${!last ? "border-b" : ""}`}>
      <div className="pr-4">
        <div className="text-sm font-medium">{label}</div>
        <div className="text-[13px] text-muted-foreground mt-0.5">{desc}</div>
      </div>
      {children}
    </div>
  );
}

function PremiumSelect({ options, defaultValue, value, onChange }: { options: string[]; defaultValue?: string; value?: string; onChange?: (v: string) => void }) {
  return (
    <select
      value={value}
      defaultValue={defaultValue}
      onChange={(e) => onChange?.(e.target.value)}
      className="h-9 px-3.5 pr-8 rounded-lg border bg-card text-sm font-medium outline-none cursor-pointer hover:border-primary/40 focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all appearance-none"
      style={{ backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: 'right 0.5rem center', backgroundRepeat: 'no-repeat', backgroundSize: '1.25em 1.25em' }}
    >
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

/* ── Main Page ── */
export default function AdminSettingsPage() {
  const [searchParams] = useSearchParams();
  const { admin, logoutAll, updateAdmin, setSessionTimeoutMinutes, setLockScreenPreferences, setPrivacyPreferences } = useAuth();
  const [activeTab, setActiveTab] = useState("profile");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    current_password: "",
    password: "",
  });
  const [savingPassword, setSavingPassword] = useState(false);
  const [loginHistory, setLoginHistory] = useState<LoginHistoryItem[]>([]);
  const [loadingLoginHistory, setLoadingLoginHistory] = useState(false);
  const [loadingNotifs, setLoadingNotifs] = useState(false);
  const [savingNotifs, setSavingNotifs] = useState(false);
  const [recentActions, setRecentActions] = useState<ActivityItem[]>([]);
  const [loadingActivity, setLoadingActivity] = useState(false);
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [revokingSessionId, setRevokingSessionId] = useState<string | null>(null);
  const [loggingOutAll, setLoggingOutAll] = useState(false);

  const [form, setForm] = useState({
    name: admin?.name || "Admin",
    email: admin?.email || "admin@gmail.com",
    status: (admin?.status as string) || "online",
    role: admin?.role || "Administrator",
  });

  const [notifs, setNotifs] = useState({ enabled: true, sound: true, inApp: true, reports: true, system: true });
  const [autoLogout, setAutoLogout] = useState<number | null>(30);
  const [savingSessionSettings, setSavingSessionSettings] = useState(false);
  const [lockEnabled, setLockEnabled] = useState(true);
  const [lockPassword, setLockPassword] = useState(true);
  const [autoLock, setAutoLock] = useState(true);
  const [loadingLockPrefs, setLoadingLockPrefs] = useState(false);
  const [savingLockPrefs, setSavingLockPrefs] = useState(false);
  const [hideSensitive, setHideSensitive] = useState(false);
  const [blurContent, setBlurContent] = useState(false);
  const [loadingPrivacyPrefs, setLoadingPrivacyPrefs] = useState(false);
  const [savingPrivacyPrefs, setSavingPrivacyPrefs] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(admin?.avatar_url ?? null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [removingAvatar, setRemovingAvatar] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab) {
      const allIds = sidebarSections.flatMap(s => s.items.map(i => i.id));
      if (allIds.includes(tab)) setActiveTab(tab);
    }
  }, [searchParams]);

  const loadProfile = useCallback(async () => {
    setLoadingProfile(true);
    try {
      const { user } = await profileApi.get();
      setForm({
        name: user.name,
        email: user.email,
        status: (user.status as string) || "online",
        role: user.role || "Administrator",
      });
      setAvatarUrl(user.avatar_url ?? null);
      updateAdmin({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        avatar_url: user.avatar_url ?? null,
      });
    } catch (error) {
      const message = error instanceof ApiError ? error.message : "Unable to load profile.";
      toast.error(message);
    } finally {
      setLoadingProfile(false);
    }
  }, [updateAdmin]);

  useEffect(() => {
    if (activeTab === "profile") {
      void loadProfile();
    }
  }, [activeTab, loadProfile]);

  const loadLoginHistory = useCallback(async () => {
    setLoadingLoginHistory(true);
    try {
      const { items } = await profileApi.loginHistory();
      setLoginHistory(items);
    } catch (error) {
      const message = error instanceof ApiError ? error.message : "Unable to load login history.";
      toast.error(message);
    } finally {
      setLoadingLoginHistory(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === "security") {
      void loadLoginHistory();
    }
  }, [activeTab, loadLoginHistory]);

  const prefsToUi = (preferences: { enabled: boolean; sound: boolean; in_app: boolean; reports: boolean; system: boolean }) => ({
    enabled: preferences.enabled,
    sound: preferences.sound,
    inApp: preferences.in_app,
    reports: preferences.reports,
    system: preferences.system,
  });

  const uiToPrefs = (state: typeof notifs) => ({
    enabled: state.enabled,
    sound: state.sound,
    in_app: state.inApp,
    reports: state.reports,
    system: state.system,
  });

  const loadNotificationPreferences = useCallback(async () => {
    setLoadingNotifs(true);
    try {
      const { preferences } = await profileApi.getNotificationPreferences();
      setNotifs(prefsToUi(preferences));
    } catch (error) {
      const message = error instanceof ApiError ? error.message : "Unable to load notification preferences.";
      toast.error(message);
    } finally {
      setLoadingNotifs(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === "notifications") {
      void loadNotificationPreferences();
    }
  }, [activeTab, loadNotificationPreferences]);

  const saveNotificationPreferences = async (next: typeof notifs, showToast = true) => {
    setSavingNotifs(true);
    try {
      const { preferences } = await profileApi.updateNotificationPreferences(uiToPrefs(next));
      setNotifs(prefsToUi(preferences));
      if (showToast) {
        setSaved(true);
        toast.success("Notification preferences saved.");
        setTimeout(() => setSaved(false), 2000);
      }
    } catch (error) {
      const message = error instanceof ApiError ? error.message : "Unable to save notification preferences.";
      toast.error(message);
      await loadNotificationPreferences();
    } finally {
      setSavingNotifs(false);
    }
  };

  const handleNotifToggle = (key: keyof typeof notifs, value: boolean) => {
    const next = { ...notifs, [key]: value };
    setNotifs(next);
    void saveNotificationPreferences(next, false);
  };

  const loadActivityLog = useCallback(async () => {
    setLoadingActivity(true);
    try {
      const { items } = await profileApi.activityLog();
      setRecentActions(items);
    } catch (error) {
      const message = error instanceof ApiError ? error.message : "Unable to load activity log.";
      toast.error(message);
    } finally {
      setLoadingActivity(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === "activity") {
      void loadActivityLog();
    }
  }, [activeTab, loadActivityLog]);

  const timeoutToLabel = (minutes: number | null) => {
    if (minutes === null) return "Never";
    if (minutes === 60) return "1 hour";
    return `${minutes} minutes`;
  };

  const labelToTimeout = (label: string): number | null => {
    if (label === "Never") return null;
    if (label === "1 hour") return 60;
    return Number.parseInt(label.split(" ")[0], 10);
  };

  const loadSessions = useCallback(async () => {
    setLoadingSessions(true);
    try {
      const data = await profileApi.sessions();
      setSessions(data.items);
      setAutoLogout(data.session_timeout_minutes);
      setSessionTimeoutMinutes(data.session_timeout_minutes);
    } catch (error) {
      const message = error instanceof ApiError ? error.message : "Unable to load sessions.";
      toast.error(message);
    } finally {
      setLoadingSessions(false);
    }
  }, [setSessionTimeoutMinutes]);

  useEffect(() => {
    if (activeTab === "sessions") {
      void loadSessions();
    }
  }, [activeTab, loadSessions]);

  const handleSessionTimeoutChange = async (label: string) => {
    const next = labelToTimeout(label);
    setAutoLogout(next);
    setSavingSessionSettings(true);
    try {
      const data = await profileApi.updateSessionSettings(next);
      setAutoLogout(data.session_timeout_minutes);
      setSessionTimeoutMinutes(data.session_timeout_minutes);
      toast.success("Session timeout updated.");
    } catch (error) {
      const message = error instanceof ApiError ? error.message : "Unable to update session timeout.";
      toast.error(message);
      await loadSessions();
    } finally {
      setSavingSessionSettings(false);
    }
  };

  const handleRevokeSession = async (sessionId: string) => {
    setRevokingSessionId(sessionId);
    try {
      await profileApi.revokeSession(sessionId);
      toast.success("Session revoked.");
      await loadSessions();
    } catch (error) {
      const message = error instanceof ApiError ? error.message : "Unable to revoke session.";
      toast.error(message);
    } finally {
      setRevokingSessionId(null);
    }
  };

  const handleLogoutAllSessions = async () => {
    setLoggingOutAll(true);
    try {
      await logoutAll();
      toast.success("Logged out of all sessions.");
    } catch {
      toast.error("Unable to log out of all sessions.");
    } finally {
      setLoggingOutAll(false);
    }
  };

  const loadLockScreenPreferences = useCallback(async () => {
    setLoadingLockPrefs(true);
    try {
      const { preferences } = await profileApi.getLockScreenPreferences();
      setLockEnabled(preferences.enabled);
      setLockPassword(preferences.require_password);
      setAutoLock(preferences.auto_lock);
      setLockScreenPreferences(preferences);
    } catch (error) {
      const message = error instanceof ApiError ? error.message : "Unable to load lock screen preferences.";
      toast.error(message);
    } finally {
      setLoadingLockPrefs(false);
    }
  }, [setLockScreenPreferences]);

  useEffect(() => {
    if (activeTab === "lockscreen") {
      void loadLockScreenPreferences();
    }
  }, [activeTab, loadLockScreenPreferences]);

  const saveLockScreenPreferences = async (next: {
    enabled: boolean;
    require_password: boolean;
    auto_lock: boolean;
  }) => {
    setSavingLockPrefs(true);
    try {
      const { preferences } = await profileApi.updateLockScreenPreferences(next);
      setLockEnabled(preferences.enabled);
      setLockPassword(preferences.require_password);
      setAutoLock(preferences.auto_lock);
      setLockScreenPreferences(preferences);
    } catch (error) {
      const message = error instanceof ApiError ? error.message : "Unable to save lock screen preferences.";
      toast.error(message);
      await loadLockScreenPreferences();
    } finally {
      setSavingLockPrefs(false);
    }
  };

  const handleLockToggle = (
    key: "enabled" | "require_password" | "auto_lock",
    value: boolean,
  ) => {
    const next = {
      enabled: key === "enabled" ? value : lockEnabled,
      require_password: key === "require_password" ? value : lockPassword,
      auto_lock: key === "auto_lock" ? value : autoLock,
    };
    if (key === "enabled") setLockEnabled(value);
    if (key === "require_password") setLockPassword(value);
    if (key === "auto_lock") setAutoLock(value);
    void saveLockScreenPreferences(next);
  };

  const loadPrivacyPreferences = useCallback(async () => {
    setLoadingPrivacyPrefs(true);
    try {
      const { preferences } = await profileApi.getPrivacyPreferences();
      setHideSensitive(preferences.hide_sensitive);
      setBlurContent(preferences.blur_content);
      setPrivacyPreferences(preferences);
    } catch (error) {
      const message = error instanceof ApiError ? error.message : "Unable to load privacy preferences.";
      toast.error(message);
    } finally {
      setLoadingPrivacyPrefs(false);
    }
  }, [setPrivacyPreferences]);

  useEffect(() => {
    if (activeTab === "privacy") {
      void loadPrivacyPreferences();
    }
  }, [activeTab, loadPrivacyPreferences]);

  const savePrivacyPreferences = async (next: {
    hide_sensitive: boolean;
    blur_content: boolean;
  }) => {
    setSavingPrivacyPrefs(true);
    try {
      const { preferences } = await profileApi.updatePrivacyPreferences(next);
      setHideSensitive(preferences.hide_sensitive);
      setBlurContent(preferences.blur_content);
      setPrivacyPreferences(preferences);
    } catch (error) {
      const message = error instanceof ApiError ? error.message : "Unable to save privacy preferences.";
      toast.error(message);
      await loadPrivacyPreferences();
    } finally {
      setSavingPrivacyPrefs(false);
    }
  };

  const handlePrivacyToggle = (key: "hide_sensitive" | "blur_content", value: boolean) => {
    const next = {
      hide_sensitive: key === "hide_sensitive" ? value : hideSensitive,
      blur_content: key === "blur_content" ? value : blurContent,
    };
    if (key === "hide_sensitive") setHideSensitive(value);
    if (key === "blur_content") setBlurContent(value);
    void savePrivacyPreferences(next);
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const { user } = await profileApi.update({
        name: form.name.trim(),
        email: form.email.trim(),
        status: form.status as "online" | "away" | "busy",
      });

      setForm({
        name: user.name,
        email: user.email,
        status: (user.status as string) || "online",
        role: user.role || "Administrator",
      });
      setAvatarUrl(user.avatar_url ?? null);
      updateAdmin({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        avatar_url: user.avatar_url ?? null,
      });

      setSaved(true);
      toast.success("Profile updated successfully.");
      setTimeout(() => setSaved(false), 2000);
    } catch (error) {
      const message = error instanceof ApiError
        ? (error.errors?.name?.[0] || error.errors?.email?.[0] || error.errors?.status?.[0] || error.message)
        : "Unable to save profile.";
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarChange = async (file: File | undefined) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image must be 2MB or smaller.");
      return;
    }

    setUploadingAvatar(true);
    try {
      const { user } = await profileApi.uploadAvatar(file);
      setAvatarUrl(user.avatar_url ?? null);
      updateAdmin({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        avatar_url: user.avatar_url ?? null,
      });
      toast.success("Profile photo updated.");
    } catch (error) {
      const message = error instanceof ApiError
        ? (error.errors?.avatar?.[0] || error.message)
        : "Unable to upload profile photo.";
      toast.error(message);
    } finally {
      setUploadingAvatar(false);
      if (avatarInputRef.current) avatarInputRef.current.value = "";
    }
  };

  const handleRemoveAvatar = async () => {
    setRemovingAvatar(true);
    try {
      const { user } = await profileApi.deleteAvatar();
      setAvatarUrl(null);
      updateAdmin({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        avatar_url: null,
      });
      toast.success("Profile photo removed.");
    } catch (error) {
      const message = error instanceof ApiError ? error.message : "Unable to remove profile photo.";
      toast.error(message);
    } finally {
      setRemovingAvatar(false);
    }
  };

  const handleChangePassword = async () => {
    setSavingPassword(true);
    try {
      await profileApi.changePassword({
        current_password: passwordForm.current_password,
        password: passwordForm.password,
      });
      setPasswordForm({ current_password: "", password: "" });
      toast.success("Password updated successfully.");
    } catch (error) {
      const message = error instanceof ApiError
        ? (error.errors?.current_password?.[0] || error.errors?.password?.[0] || error.message)
        : "Unable to update password.";
      toast.error(message);
    } finally {
      setSavingPassword(false);
    }
  };

  const handleSave = () => {
    if (activeTab === "profile") {
      void handleSaveProfile();
      return;
    }
    if (activeTab === "security") {
      void handleChangePassword();
      return;
    }
    if (activeTab === "notifications") {
      void saveNotificationPreferences(notifs, true);
      return;
    }
    if (activeTab === "lockscreen") {
      void saveLockScreenPreferences({
        enabled: lockEnabled,
        require_password: lockPassword,
        auto_lock: autoLock,
      }).then(() => {
        setSaved(true);
        toast.success("Lock screen preferences saved.");
        setTimeout(() => setSaved(false), 2000);
      });
      return;
    }
    if (activeTab === "privacy") {
      void savePrivacyPreferences({
        hide_sensitive: hideSensitive,
        blur_content: blurContent,
      }).then(() => {
        setSaved(true);
        toast.success("Privacy preferences saved.");
        setTimeout(() => setSaved(false), 2000);
      });
      return;
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const statusLabel = form.status === "away" ? "Away" : form.status === "busy" ? "Busy" : "Online";
  const statusDotClass = form.status === "away" ? "bg-warning" : form.status === "busy" ? "bg-destructive" : "bg-success";
  const statusTextClass = form.status === "away" ? "text-warning bg-warning/10" : form.status === "busy" ? "text-destructive bg-destructive/10" : "text-success bg-success/10";

  const inputClass = "w-full h-11 px-4 rounded-xl border bg-card text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all placeholder:text-muted-foreground/60";

  return (
    <div className="max-w-5xl mx-auto">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">Account & Settings</h1>
        <p className="text-sm text-muted-foreground mt-1.5">Manage your profile, preferences, and security settings</p>
      </div>

      <div className="flex gap-8">
        {/* Left Nav */}
        <div className="w-56 shrink-0 space-y-6">
          {/* Mini Profile Card */}
          <div className="rounded-2xl border bg-card p-4">
            <div className="flex items-center gap-3">
              <AdminAvatar
                name={form.name}
                avatarUrl={avatarUrl}
                className="h-11 w-11 rounded-full bg-gradient-to-br from-primary/25 to-primary/5 text-sm font-bold border border-primary/10"
              />
              <div className="min-w-0">
                <div className="text-sm font-semibold truncate">{form.name}</div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className={`h-1.5 w-1.5 rounded-full ${statusDotClass}`} />
                  <span className="text-[11px] text-muted-foreground">{statusLabel}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Nav Sections */}
          {sidebarSections.map((section) => (
            <div key={section.title}>
              <div className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground/60 px-3 mb-2">
                {section.title}
              </div>
              <div className="space-y-0.5">
                {section.items.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center gap-2.5 w-full px-3 py-2 rounded-xl text-[13px] font-medium transition-all duration-150 ${
                      activeTab === item.id
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                    }`}
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 space-y-6 pb-20">

          {/* ── PROFILE ── */}
          {activeTab === "profile" && (
            <>
              {/* Avatar Header */}
              <div className="rounded-2xl border bg-card overflow-hidden">
                <div className="h-24 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent" />
                <div className="px-6 pb-6 -mt-10">
                  <div className="flex items-end gap-5">
                    <div className="relative group">
                      <AdminAvatar
                        name={form.name}
                        avatarUrl={avatarUrl}
                        className="h-20 w-20 rounded-2xl bg-gradient-to-br from-primary/25 to-primary/5 text-2xl font-bold border-[3px] border-card shadow-lg"
                      />
                      <input
                        ref={avatarInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        className="hidden"
                        onChange={(e) => { void handleAvatarChange(e.target.files?.[0]); }}
                      />
                      <button
                        type="button"
                        disabled={uploadingAvatar}
                        onClick={() => avatarInputRef.current?.click()}
                        className="absolute inset-0 rounded-2xl bg-foreground/0 group-hover:bg-foreground/30 flex items-center justify-center transition-all duration-200 disabled:opacity-60"
                        title="Upload profile photo"
                      >
                        {uploadingAvatar
                          ? <Loader2 className="h-5 w-5 text-primary-foreground animate-spin" />
                          : <Camera className="h-5 w-5 text-primary-foreground opacity-0 group-hover:opacity-100 transition-opacity" />}
                      </button>
                    </div>
                    <div className="pb-1">
                      <h2 className="text-lg font-bold">{form.name}</h2>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${statusTextClass}`}>
                          <span className={`h-1.5 w-1.5 rounded-full animate-pulse ${statusDotClass}`} />
                          {statusLabel}
                        </span>
                        <span className="text-[11px] font-medium text-muted-foreground bg-secondary px-2.5 py-0.5 rounded-full">{form.role}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          type="button"
                          disabled={uploadingAvatar}
                          onClick={() => avatarInputRef.current?.click()}
                          className="text-xs font-medium text-primary hover:underline disabled:opacity-60"
                        >
                          {uploadingAvatar ? "Uploading..." : "Change photo"}
                        </button>
                        {avatarUrl && (
                          <>
                            <span className="text-muted-foreground/40">·</span>
                            <button
                              type="button"
                              disabled={removingAvatar}
                              onClick={() => { void handleRemoveAvatar(); }}
                              className="text-xs font-medium text-destructive hover:underline disabled:opacity-60"
                            >
                              {removingAvatar ? "Removing..." : "Remove"}
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <SectionCard title="Personal Information" description="Update your personal details">
                <div className="grid grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Full Name</label>
                    <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Email</label>
                    <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputClass} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Role</label>
                    <input value={form.role} disabled className={`${inputClass} bg-muted text-muted-foreground cursor-not-allowed`} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</label>
                    <PremiumSelect options={["Online", "Away", "Busy"]} value={statusLabel} onChange={(v) => setForm({ ...form, status: v.toLowerCase() })} />
                  </div>
                </div>
                <div className="flex justify-end mt-6">
                  <button
                    onClick={handleSave}
                    disabled={saving || loadingProfile}
                    className="inline-flex items-center gap-2 h-10 px-6 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 shadow-sm hover:shadow transition-all disabled:opacity-60"
                  >
                    {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</> : saved ? <><Check className="h-4 w-4" /> Saved</> : <><Save className="h-4 w-4" /> Save Changes</>}
                  </button>
                </div>
              </SectionCard>
            </>
          )}

          {/* ── SECURITY ── */}
          {activeTab === "security" && (
            <>
              <SectionCard title="Change Password" description="Update your admin credentials">
                <div className="grid grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Current Password</label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={passwordForm.current_password}
                        onChange={(e) => setPasswordForm({ ...passwordForm, current_password: e.target.value })}
                        autoComplete="current-password"
                        className={`${inputClass} pr-11`}
                      />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">New Password</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={passwordForm.password}
                      onChange={(e) => setPasswordForm({ ...passwordForm, password: e.target.value })}
                      autoComplete="new-password"
                      className={inputClass}
                    />
                  </div>
                </div>
                <div className="flex justify-end mt-6">
                  <button
                    type="button"
                    onClick={handleChangePassword}
                    disabled={savingPassword || !passwordForm.current_password || !passwordForm.password}
                    className="inline-flex items-center gap-2 h-10 px-6 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 shadow-sm hover:shadow transition-all disabled:opacity-60"
                  >
                    {savingPassword ? <><Loader2 className="h-4 w-4 animate-spin" /> Updating...</> : "Update Password"}
                  </button>
                </div>
              </SectionCard>

              <SectionCard title="Login History" description="Recent sign-in activity on your account">
                <div className="space-y-2">
                  {loadingLoginHistory ? (
                    <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Loading login history...
                    </div>
                  ) : loginHistory.length === 0 ? (
                    <div className="py-8 text-center text-sm text-muted-foreground">
                      No login activity yet. Sign-ins will appear here.
                    </div>
                  ) : (
                    loginHistory.map((entry) => (
                      <div key={entry.id} className="flex items-center justify-between p-3.5 rounded-xl border hover:border-primary/20 hover:shadow-sm transition-all duration-150">
                        <div className="flex items-center gap-3.5">
                          <div className={`h-9 w-9 rounded-xl flex items-center justify-center ${entry.status === "success" ? "bg-success/10" : "bg-destructive/10"}`}>
                            <Monitor className={`h-4 w-4 ${entry.status === "success" ? "text-success" : "text-destructive"}`} />
                          </div>
                          <div>
                            <div className="text-sm font-medium">{entry.device}</div>
                            <div className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5">
                              <MapPin className="h-3 w-3" /> {entry.ip}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-muted-foreground flex items-center gap-1"><Clock className="h-3 w-3" /> {entry.date}</div>
                          <span className={`text-[11px] font-semibold ${entry.status === "success" ? "text-success" : "text-destructive"}`}>
                            {entry.status === "success" ? "Successful" : "Failed"}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </SectionCard>
            </>
          )}

          {/* ── ACTIVITY ── */}
          {activeTab === "activity" && (
            <SectionCard title="Recent Activity" description="Your latest actions in the dashboard">
              <div className="space-y-2">
                {loadingActivity ? (
                  <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading activity...
                  </div>
                ) : recentActions.length === 0 ? (
                  <div className="py-8 text-center text-sm text-muted-foreground">
                    No recent activity yet. Dashboard actions will appear here.
                  </div>
                ) : (
                  recentActions.map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-3.5 rounded-xl border hover:border-primary/20 hover:shadow-sm transition-all duration-150">
                      <div className="flex items-center gap-3.5">
                        <div className={`h-9 w-9 rounded-xl flex items-center justify-center ${
                          item.type === "moderation" ? "bg-destructive/10" : item.type === "report" ? "bg-warning/10" : item.type === "settings" ? "bg-primary/10" : "bg-secondary"
                        }`}>
                          <Activity className={`h-4 w-4 ${
                            item.type === "moderation" ? "text-destructive" : item.type === "report" ? "text-warning" : item.type === "settings" ? "text-primary" : "text-muted-foreground"
                          }`} />
                        </div>
                        <div className="text-sm font-medium">{item.action}</div>
                      </div>
                      <span className="text-xs text-muted-foreground font-medium">{item.time}</span>
                    </div>
                  ))
                )}
              </div>
            </SectionCard>
          )}

          {/* ── GENERAL ── */}
          {activeTab === "general" && (
            <SectionCard title="General Settings" description="Configure your dashboard defaults">
              {[
                { label: "Dashboard Theme", desc: "Choose your preferred appearance", options: ["Light", "Dark", "System"], last: false },
                { label: "UI Density", desc: "Adjust content spacing and layout", options: ["Comfortable", "Compact"], last: false },
                { label: "Language", desc: "Dashboard display language", options: ["English", "Arabic", "French", "Spanish", "German"], last: true },
              ].map((s) => (
                <SettingRow key={s.label} label={s.label} desc={s.desc} last={s.last}>
                  <PremiumSelect options={s.options} defaultValue={s.options[0]} />
                </SettingRow>
              ))}
            </SectionCard>
          )}

          {/* ── NOTIFICATIONS ── */}
          {activeTab === "notifications" && (
            <SectionCard title="Notification Preferences" description="Control how you receive alerts">
              {loadingNotifs ? (
                <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading preferences...
                </div>
              ) : (
                ([
                  { key: "enabled" as const, label: "Enable Notifications", desc: "Receive dashboard notifications", last: false },
                  { key: "sound" as const, label: "Notification Sound", desc: "Play sound for new alerts", last: false },
                  { key: "inApp" as const, label: "In-App Alerts", desc: "Show pop-up alerts inside dashboard", last: false },
                  { key: "reports" as const, label: "Report Alerts", desc: "Get notified for new user reports", last: false },
                  { key: "system" as const, label: "System Alerts", desc: "Get notified for system status changes", last: true },
                ]).map((item) => (
                  <SettingRow key={item.key} label={item.label} desc={item.desc} last={item.last}>
                    <Toggle
                      checked={notifs[item.key]}
                      onChange={(v) => handleNotifToggle(item.key, v)}
                    />
                  </SettingRow>
                ))
              )}
              {savingNotifs && !loadingNotifs && (
                <div className="pt-3 text-xs text-muted-foreground flex items-center gap-1.5">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Saving...
                </div>
              )}
            </SectionCard>
          )}

          {/* ── APPEARANCE ── */}
          {activeTab === "appearance" && (
            <SectionCard title="Appearance" description="Customize the look and feel">
              <SettingRow label="Theme" desc="Choose dashboard appearance">
                <PremiumSelect options={["Light", "Dark", "System"]} defaultValue="Light" />
              </SettingRow>
              <SettingRow label="Accent Color" desc="Primary color used across the UI" last>
                <div className="flex gap-2">
                  {["bg-primary", "bg-success", "bg-warning", "bg-destructive"].map((c) => (
                    <button key={c} className={`h-7 w-7 rounded-full ${c} border-2 border-transparent hover:border-foreground/20 transition-colors`} />
                  ))}
                </div>
              </SettingRow>
            </SectionCard>
          )}

          {/* ── SESSIONS ── */}
          {activeTab === "sessions" && (
            <>
              <SectionCard title="Auto Logout" description="Configure session timeout behavior">
                <SettingRow label="Inactivity Timeout" desc="Automatically log out after inactivity" last>
                  <div className="flex items-center gap-2">
                    {savingSessionSettings && <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />}
                    <PremiumSelect
                      options={["5 minutes", "15 minutes", "30 minutes", "1 hour", "Never"]}
                      value={timeoutToLabel(autoLogout)}
                      onChange={(v) => { void handleSessionTimeoutChange(v); }}
                    />
                  </div>
                </SettingRow>
              </SectionCard>

              <SectionCard title="Active Sessions" description="Devices currently signed into your account">
                <div className="space-y-2">
                  {loadingSessions ? (
                    <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Loading sessions...
                    </div>
                  ) : sessions.length === 0 ? (
                    <div className="py-8 text-center text-sm text-muted-foreground">
                      No active sessions found.
                    </div>
                  ) : (
                    sessions.map((s) => (
                      <div key={s.id} className="flex items-center justify-between p-3.5 rounded-xl border hover:border-primary/20 hover:shadow-sm transition-all duration-150">
                        <div className="flex items-center gap-3.5">
                          <div className="h-10 w-10 rounded-xl bg-secondary flex items-center justify-center">
                            <Monitor className="h-4.5 w-4.5 text-muted-foreground" />
                          </div>
                          <div>
                            <div className="text-sm font-medium flex items-center gap-2">
                              {s.device}
                              {s.current && <span className="text-[10px] font-bold uppercase tracking-wider bg-success/10 text-success px-2 py-0.5 rounded-full">Current</span>}
                            </div>
                            <div className="text-xs text-muted-foreground mt-0.5">{s.location} · {s.last_active}</div>
                          </div>
                        </div>
                        {!s.current && (
                          <button
                            type="button"
                            onClick={() => { void handleRevokeSession(s.id); }}
                            disabled={revokingSessionId === s.id}
                            className="h-8 px-3 rounded-lg text-xs font-medium text-destructive hover:bg-destructive/10 flex items-center gap-1.5 transition-colors disabled:opacity-60"
                          >
                            {revokingSessionId === s.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                            Revoke
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
                <div className="mt-5 pt-5 border-t">
                  <button
                    type="button"
                    onClick={() => { void handleLogoutAllSessions(); }}
                    disabled={loggingOutAll}
                    className="inline-flex items-center gap-2 h-10 px-5 rounded-xl text-destructive bg-destructive/5 hover:bg-destructive/10 text-sm font-semibold transition-all disabled:opacity-60"
                  >
                    {loggingOutAll ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                    Log out of all sessions
                  </button>
                </div>
              </SectionCard>
            </>
          )}

          {/* ── LOCK SCREEN ── */}
          {activeTab === "lockscreen" && (
            <SectionCard title="Lock Screen" description="Configure screen lock behavior">
              {loadingLockPrefs ? (
                <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading preferences...
                </div>
              ) : (
                <>
                  {[
                    { key: "enabled" as const, label: "Enable Lock Screen", desc: "Allow locking the dashboard", checked: lockEnabled, last: false },
                    { key: "require_password" as const, label: "Require Password", desc: "Require password to unlock the screen", checked: lockPassword, last: false },
                    { key: "auto_lock" as const, label: "Auto Lock", desc: "Lock screen after inactivity", checked: autoLock, last: true },
                  ].map((item) => (
                    <SettingRow key={item.key} label={item.label} desc={item.desc} last={item.last}>
                      <Toggle checked={item.checked} onChange={(v) => handleLockToggle(item.key, v)} />
                    </SettingRow>
                  ))}
                  {savingLockPrefs && (
                    <div className="pt-3 text-xs text-muted-foreground flex items-center gap-1.5">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      Saving...
                    </div>
                  )}
                </>
              )}
            </SectionCard>
          )}

          {/* ── PRIVACY ── */}
          {activeTab === "privacy" && (
            <SectionCard title="Privacy" description="Control data visibility">
              {loadingPrivacyPrefs ? (
                <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading preferences...
                </div>
              ) : (
                <>
                  {[
                    { key: "hide_sensitive" as const, label: "Hide Sensitive Data", desc: "Mask personal info in user details", checked: hideSensitive, last: false },
                    { key: "blur_content" as const, label: "Blur Content", desc: "Blur reported or flagged content by default", checked: blurContent, last: true },
                  ].map((item) => (
                    <SettingRow key={item.key} label={item.label} desc={item.desc} last={item.last}>
                      <Toggle checked={item.checked} onChange={(v) => handlePrivacyToggle(item.key, v)} />
                    </SettingRow>
                  ))}
                  {savingPrivacyPrefs && (
                    <div className="pt-3 text-xs text-muted-foreground flex items-center gap-1.5">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      Saving...
                    </div>
                  )}
                </>
              )}
            </SectionCard>
          )}
        </div>
      </div>

      {/* Sticky Save */}
      <div className="sticky bottom-0 bg-background/80 backdrop-blur-xl border-t -mx-8 px-8 py-4 flex items-center justify-between">
        <span className="text-xs text-muted-foreground">Changes are saved per section</span>
        <button
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 h-10 px-6 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 shadow-sm hover:shadow transition-all disabled:opacity-60"
        >
          {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</> : saved ? <><Check className="h-4 w-4" /> All Saved</> : <><Save className="h-4 w-4" /> Save All Changes</>}
        </button>
      </div>
    </div>
  );
}
