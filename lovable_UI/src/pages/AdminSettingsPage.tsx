import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  User, Shield, Palette, Activity, Camera, Save, Check, Eye, EyeOff,
  Monitor, Clock, MapPin, Bell, Lock, EyeOff as EyeOffIcon, Sun, Trash2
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
const loginHistory = [
  { date: "Today, 9:12 AM", ip: "192.168.1.42", device: "Chrome · macOS", status: "success" },
  { date: "Yesterday, 6:30 PM", ip: "192.168.1.42", device: "Chrome · macOS", status: "success" },
  { date: "Apr 2, 2:15 PM", ip: "10.0.0.15", device: "Safari · iOS", status: "success" },
  { date: "Apr 1, 11:00 AM", ip: "203.0.113.5", device: "Firefox · Windows", status: "failed" },
];

const recentActions = [
  { action: "Blocked user @spambot22", time: "2 hours ago", type: "moderation" },
  { action: "Resolved report #1482", time: "3 hours ago", type: "report" },
  { action: "Updated chat rate limits", time: "5 hours ago", type: "settings" },
  { action: "Reviewed conversation #8821", time: "Yesterday", type: "review" },
  { action: "Muted user @toxicuser", time: "Yesterday", type: "moderation" },
];

const sessions = [
  { device: "Chrome · macOS", location: "San Francisco, US", lastActive: "Now", current: true },
  { device: "Safari · iOS", location: "San Francisco, US", lastActive: "2h ago", current: false },
  { device: "Firefox · Windows", location: "New York, US", lastActive: "1d ago", current: false },
];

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
  const { admin, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("profile");
  const [saved, setSaved] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    name: admin?.name || "Admin",
    email: admin?.email || "admin@chatadmin.io",
    status: "online",
  });

  const [notifs, setNotifs] = useState({ enabled: true, sound: true, inApp: true, reports: true, system: true });
  const [autoLogout, setAutoLogout] = useState("30");
  const [lockEnabled, setLockEnabled] = useState(true);
  const [lockPassword, setLockPassword] = useState(true);
  const [autoLock, setAutoLock] = useState(true);
  const [hideSensitive, setHideSensitive] = useState(false);
  const [blurContent, setBlurContent] = useState(false);

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab) {
      const allIds = sidebarSections.flatMap(s => s.items.map(i => i.id));
      if (allIds.includes(tab)) setActiveTab(tab);
    }
  }, [searchParams]);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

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
              <div className="h-11 w-11 rounded-full bg-gradient-to-br from-primary/25 to-primary/5 flex items-center justify-center text-sm font-bold text-primary border border-primary/10">
                {form.name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold truncate">{form.name}</div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-success" />
                  <span className="text-[11px] text-muted-foreground">Online</span>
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
                      <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-primary/25 to-primary/5 flex items-center justify-center text-2xl font-bold text-primary border-[3px] border-card shadow-lg">
                        {form.name.charAt(0).toUpperCase()}
                      </div>
                      <button className="absolute inset-0 rounded-2xl bg-foreground/0 group-hover:bg-foreground/30 flex items-center justify-center transition-all duration-200">
                        <Camera className="h-5 w-5 text-primary-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                      </button>
                    </div>
                    <div className="pb-1">
                      <h2 className="text-lg font-bold">{form.name}</h2>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-success bg-success/10 px-2.5 py-0.5 rounded-full">
                          <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
                          Online
                        </span>
                        <span className="text-[11px] font-medium text-muted-foreground bg-secondary px-2.5 py-0.5 rounded-full">Administrator</span>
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
                    <input value="Administrator" disabled className={`${inputClass} bg-muted text-muted-foreground cursor-not-allowed`} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</label>
                    <PremiumSelect options={["Online", "Away", "Busy"]} value={form.status === "online" ? "Online" : form.status === "away" ? "Away" : "Busy"} onChange={(v) => setForm({ ...form, status: v.toLowerCase() })} />
                  </div>
                </div>
                <div className="flex justify-end mt-6">
                  <button onClick={handleSave} className="inline-flex items-center gap-2 h-10 px-6 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 shadow-sm hover:shadow transition-all">
                    {saved ? <><Check className="h-4 w-4" /> Saved</> : <><Save className="h-4 w-4" /> Save Changes</>}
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
                      <input type={showPassword ? "text" : "password"} placeholder="••••••••" className={`${inputClass} pr-11`} />
                      <button onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">New Password</label>
                    <input type="password" placeholder="••••••••" className={inputClass} />
                  </div>
                </div>
                <div className="flex justify-end mt-6">
                  <button onClick={handleSave} className="inline-flex items-center gap-2 h-10 px-6 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 shadow-sm hover:shadow transition-all">
                    Update Password
                  </button>
                </div>
              </SectionCard>

              <SectionCard title="Login History" description="Recent sign-in activity on your account">
                <div className="space-y-2">
                  {loginHistory.map((entry, i) => (
                    <div key={i} className="flex items-center justify-between p-3.5 rounded-xl border hover:border-primary/20 hover:shadow-sm transition-all duration-150">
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
                  ))}
                </div>
              </SectionCard>
            </>
          )}

          {/* ── ACTIVITY ── */}
          {activeTab === "activity" && (
            <SectionCard title="Recent Activity" description="Your latest actions in the dashboard">
              <div className="space-y-2">
                {recentActions.map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-3.5 rounded-xl border hover:border-primary/20 hover:shadow-sm transition-all duration-150">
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
                ))}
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
              {([
                { key: "enabled" as const, label: "Enable Notifications", desc: "Receive dashboard notifications", last: false },
                { key: "sound" as const, label: "Notification Sound", desc: "Play sound for new alerts", last: false },
                { key: "inApp" as const, label: "In-App Alerts", desc: "Show pop-up alerts inside dashboard", last: false },
                { key: "reports" as const, label: "Report Alerts", desc: "Get notified for new user reports", last: false },
                { key: "system" as const, label: "System Alerts", desc: "Get notified for system status changes", last: true },
              ]).map((item) => (
                <SettingRow key={item.key} label={item.label} desc={item.desc} last={item.last}>
                  <Toggle checked={notifs[item.key]} onChange={(v) => setNotifs({ ...notifs, [item.key]: v })} />
                </SettingRow>
              ))}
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
                  <PremiumSelect options={["5 minutes", "15 minutes", "30 minutes", "1 hour", "Never"]} value={`${autoLogout} minutes`} onChange={(v) => setAutoLogout(v.split(" ")[0])} />
                </SettingRow>
              </SectionCard>

              <SectionCard title="Active Sessions" description="Devices currently signed into your account">
                <div className="space-y-2">
                  {sessions.map((s, i) => (
                    <div key={i} className="flex items-center justify-between p-3.5 rounded-xl border hover:border-primary/20 hover:shadow-sm transition-all duration-150">
                      <div className="flex items-center gap-3.5">
                        <div className="h-10 w-10 rounded-xl bg-secondary flex items-center justify-center">
                          <Monitor className="h-4.5 w-4.5 text-muted-foreground" />
                        </div>
                        <div>
                          <div className="text-sm font-medium flex items-center gap-2">
                            {s.device}
                            {s.current && <span className="text-[10px] font-bold uppercase tracking-wider bg-success/10 text-success px-2 py-0.5 rounded-full">Current</span>}
                          </div>
                          <div className="text-xs text-muted-foreground mt-0.5">{s.location} · {s.lastActive}</div>
                        </div>
                      </div>
                      {!s.current && (
                        <button className="h-8 px-3 rounded-lg text-xs font-medium text-destructive hover:bg-destructive/10 flex items-center gap-1.5 transition-colors">
                          <Trash2 className="h-3.5 w-3.5" /> Revoke
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <div className="mt-5 pt-5 border-t">
                  <button onClick={logout} className="inline-flex items-center gap-2 h-10 px-5 rounded-xl text-destructive bg-destructive/5 hover:bg-destructive/10 text-sm font-semibold transition-all">
                    Log out of all sessions
                  </button>
                </div>
              </SectionCard>
            </>
          )}

          {/* ── LOCK SCREEN ── */}
          {activeTab === "lockscreen" && (
            <SectionCard title="Lock Screen" description="Configure screen lock behavior">
              {[
                { label: "Enable Lock Screen", desc: "Allow locking the dashboard", checked: lockEnabled, onChange: setLockEnabled, last: false },
                { label: "Require Password", desc: "Require password to unlock the screen", checked: lockPassword, onChange: setLockPassword, last: false },
                { label: "Auto Lock", desc: "Lock screen after 5 minutes of inactivity", checked: autoLock, onChange: setAutoLock, last: true },
              ].map((item) => (
                <SettingRow key={item.label} label={item.label} desc={item.desc} last={item.last}>
                  <Toggle checked={item.checked} onChange={item.onChange} />
                </SettingRow>
              ))}
            </SectionCard>
          )}

          {/* ── PRIVACY ── */}
          {activeTab === "privacy" && (
            <SectionCard title="Privacy" description="Control data visibility">
              {[
                { label: "Hide Sensitive Data", desc: "Mask personal info in user details", checked: hideSensitive, onChange: setHideSensitive, last: false },
                { label: "Blur Content", desc: "Blur reported or flagged content by default", checked: blurContent, onChange: setBlurContent, last: true },
              ].map((item) => (
                <SettingRow key={item.label} label={item.label} desc={item.desc} last={item.last}>
                  <Toggle checked={item.checked} onChange={item.onChange} />
                </SettingRow>
              ))}
            </SectionCard>
          )}
        </div>
      </div>

      {/* Sticky Save */}
      <div className="sticky bottom-0 bg-background/80 backdrop-blur-xl border-t -mx-8 px-8 py-4 flex items-center justify-between">
        <span className="text-xs text-muted-foreground">Changes are saved per section</span>
        <button onClick={handleSave} className="inline-flex items-center gap-2 h-10 px-6 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 shadow-sm hover:shadow transition-all">
          {saved ? <><Check className="h-4 w-4" /> All Saved</> : <><Save className="h-4 w-4" /> Save All Changes</>}
        </button>
      </div>
    </div>
  );
}
