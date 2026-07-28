import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useProject } from "@/hooks/useProjectStore";
import { projectStore } from "@/stores/projectStore";
import {
  ArrowLeft, Copy, Edit2, Plus, Key, Shield, ShieldCheck, Lock, Info,
  Users, MessageSquare, FileImage, AlertTriangle, ShieldBan, BarChart3,
  Link2, RefreshCw, Eye, EyeOff, Radio, Check, X,
  Zap, Server, CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const featureIcons: Record<string, string> = {
  "chat": "💬", "conversational-ai": "🤖", "signaling": "📡", "whiteboard": "🖊️",
  "cloud-recording": "☁️", "media-push": "📤", "notifications": "🔔", "media-pull": "📥",
  "media-gateway": "🌐", "flexible-classroom": "🎓", "cloud-proxy": "🛡️",
  "co-host-auth": "👥", "speech-to-text": "🗣️", "video-screenshot": "📸",
};

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    enabled: "bg-success/10 text-success",
    disabled: "bg-muted text-muted-foreground",
    coming_soon: "bg-secondary text-secondary-foreground",
    beta: "bg-primary/10 text-primary",
    active: "bg-success/10 text-success",
    inactive: "bg-muted text-muted-foreground",
    suspended: "bg-destructive/10 text-destructive",
  };
  const labels: Record<string, string> = {
    enabled: "Active", disabled: "Inactive", coming_soon: "Coming Soon", beta: "Beta",
    active: "Active", inactive: "Inactive", suspended: "Suspended",
  };
  return (
    <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider", map[status] || map.disabled)}>
      {labels[status] || status}
    </span>
  );
}

function CopyButton({ text, label }: { text: string; label: string }) {
  return (
    <button
      onClick={() => { navigator.clipboard.writeText(text); toast.success(`${label} copied`); }}
      className="h-6 w-6 rounded flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors shrink-0"
      title={`Copy ${label}`}
    >
      <Copy className="h-3 w-3" />
    </button>
  );
}

function FieldRow({ label, value, mono, copyLabel, masked: initialMasked, action }: {
  label: string;
  value?: string;
  mono?: boolean;
  copyLabel?: string;
  masked?: boolean;
  action?: React.ReactNode;
}) {
  const [masked, setMasked] = useState(initialMasked ?? false);
  const displayValue = value
    ? masked ? value.slice(0, 6) + "••••••••••••••••••••" : value
    : undefined;

  return (
    <div className="flex items-start justify-between gap-3 py-2.5">
      <div className="min-w-0 flex-1">
        <span className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">{label}</span>
        {value ? (
          <div className="flex items-center gap-1.5 mt-0.5">
            <code className={cn("text-[13px] break-all", mono ? "font-mono bg-secondary/60 px-1.5 py-0.5 rounded" : "font-medium")}>
              {displayValue}
            </code>
          </div>
        ) : (
          <div className="text-xs text-muted-foreground/60 italic mt-0.5">Not configured</div>
        )}
      </div>
      <div className="flex items-center gap-1 shrink-0 mt-1">
        {initialMasked && value && (
          <button
            onClick={() => setMasked(!masked)}
            className="h-6 w-6 rounded flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
          >
            {masked ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
          </button>
        )}
        {value && copyLabel && <CopyButton text={value} label={copyLabel} />}
        {action}
      </div>
    </div>
  );
}

function EditableField({
  label,
  value,
  placeholder,
  mono,
  onSave,
}: {
  label: string;
  value: string;
  placeholder?: string;
  mono?: boolean;
  onSave: (next: string) => Promise<void>;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!editing) setDraft(value);
  }, [value, editing]);

  const cancel = () => {
    setDraft(value);
    setEditing(false);
  };

  const save = async () => {
    const next = draft.trim();
    if (next === value.trim()) {
      setEditing(false);
      return;
    }
    setSaving(true);
    try {
      await onSave(draft);
      setEditing(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to save.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="py-2.5">
      <span className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">{label}</span>
      {editing ? (
        <div className="flex items-center gap-1.5 mt-1">
          <Input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={placeholder}
            className={cn("h-8 text-[13px]", mono && "font-mono")}
            autoFocus
            disabled={saving}
            onKeyDown={(e) => {
              if (e.key === "Enter") void save();
              if (e.key === "Escape") cancel();
            }}
          />
          <button
            onClick={() => void save()}
            disabled={saving}
            className="h-7 w-7 rounded flex items-center justify-center text-success hover:bg-success/10 transition-colors shrink-0"
            title="Save"
          >
            <Check className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={cancel}
            disabled={saving}
            className="h-7 w-7 rounded flex items-center justify-center text-muted-foreground hover:bg-secondary transition-colors shrink-0"
            title="Cancel"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <div className="flex items-start justify-between gap-3 mt-0.5">
          <div className="min-w-0 flex-1">
            {value ? (
              <code className={cn("text-[13px] break-all", mono ? "font-mono bg-secondary/60 px-1.5 py-0.5 rounded" : "font-medium")}>
                {value}
              </code>
            ) : (
              <div className="text-xs text-muted-foreground/60 italic">Not configured</div>
            )}
          </div>
          <button
            onClick={() => setEditing(true)}
            className="h-6 w-6 rounded flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors shrink-0 mt-0.5"
            title={`Edit ${label}`}
          >
            <Edit2 className="h-3 w-3" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function ProjectManagementPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { project, loading } = useProject(projectId);
  const [selectedFeature, setSelectedFeature] = useState<string>("chat");
  const [activeTab, setActiveTab] = useState<"features" | "permissions">("features");

  if (loading && !project) {
    return (
      <div className="animate-fade-in flex flex-col items-center justify-center py-24 gap-4">
        <p className="text-muted-foreground">Loading project...</p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="animate-fade-in flex flex-col items-center justify-center py-24 gap-4">
        <p className="text-muted-foreground">Project not found.</p>
        <Button variant="outline" onClick={() => navigate("/projects")}>Back to Projects</Button>
      </div>
    );
  }

  const feature = project.features.find(f => f.id === selectedFeature);
  const enabledCount = project.features.filter(f => f.status === "enabled").length;
  const envBadgeColor = project.environment === "Live" ? "bg-success/10 text-success" : project.environment === "Dev" ? "bg-warning/10 text-warning" : "bg-primary/10 text-primary";

  return (
    <div className="animate-fade-in space-y-6">
      {/* ── Project Header ── */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => navigate("/projects")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
            <Radio className="h-5 w-5 text-primary" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold">{project.name}</h1>
              <StatusBadge status={project.status || "active"} />
              <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider", envBadgeColor)}>
                {project.environment}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              {project.platformType || project.platform} · Created {new Date(project.createdAt).toLocaleDateString()} · Updated {new Date(project.updatedAt).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>

      {/* ── Quick nav ── */}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
        {[
          { to: `/projects/${projectId}/users`, icon: Users, label: "Users", color: "text-primary" },
          { to: `/projects/${projectId}/conversations`, icon: MessageSquare, label: "Conversations", color: "text-primary" },
          { to: `/projects/${projectId}/media`, icon: FileImage, label: "Media", color: "text-warning" },
          { to: `/projects/${projectId}/reports`, icon: AlertTriangle, label: "Reports", color: "text-warning" },
          { to: `/projects/${projectId}/blocked-users`, icon: ShieldBan, label: "Blocked", color: "text-destructive" },
          { to: `/projects/${projectId}/analytics`, icon: BarChart3, label: "Analytics", color: "text-success" },
        ].map(item => (
          <Link
            key={item.to}
            to={item.to}
            className="rounded-xl border bg-card p-3 flex flex-col items-center gap-1.5 hover:border-primary/30 hover:shadow-md transition-all group"
          >
            <item.icon className={cn("h-4 w-4 group-hover:scale-110 transition-transform", item.color)} />
            <span className="text-[11px] font-medium text-muted-foreground group-hover:text-foreground transition-colors">{item.label}</span>
          </Link>
        ))}
      </div>

      {/* ── Top Cards: Settings + Security + Integration ── */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Basic Settings */}
        <div className="rounded-xl border bg-card p-5 space-y-1">
          <h3 className="text-sm font-semibold flex items-center gap-2 mb-3">
            <Edit2 className="h-3.5 w-3.5 text-primary" /> Basic Settings
          </h3>
          <EditableField
            label="Project Name"
            value={project.name}
            placeholder="Project name"
            onSave={async (next) => {
              const name = next.trim();
              if (!name) throw new Error("Project name is required.");
              await projectStore.update(project.id, { name });
              toast.success("Project name updated");
            }}
          />
          <FieldRow label="App ID" value={project.appId} mono copyLabel="App ID" />
          <div className="flex items-start justify-between gap-3 py-2.5">
            <div>
              <span className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">Auth Mode</span>
              <div className="flex items-center gap-1.5 mt-0.5">
                {project.authMode === "Secure Mode"
                  ? <ShieldCheck className="h-3.5 w-3.5 text-success" />
                  : <Shield className="h-3.5 w-3.5 text-warning" />
                }
                <span className="text-[13px] font-medium">{project.authMode}</span>
              </div>
            </div>
            <button
              onClick={() => {
                const next = project.authMode === "Secure Mode" ? "Testing Mode" : "Secure Mode";
                void projectStore.update(project.id, { authMode: next })
                  .then(() => toast.success(`Auth mode set to ${next}`))
                  .catch((err) => toast.error(err instanceof Error ? err.message : "Unable to update auth mode."));
              }}
              className="h-6 w-6 rounded flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors mt-1"
              title="Toggle auth mode"
            >
              <Edit2 className="h-3 w-3" />
            </button>
          </div>
          <div className="flex items-start justify-between gap-3 py-2.5">
            <div>
              <span className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">Environment</span>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className={cn("h-2 w-2 rounded-full", project.environment === "Live" ? "bg-success" : project.environment === "Dev" ? "bg-warning" : "bg-primary")} />
                <span className="text-[13px] font-medium">{project.environment}</span>
              </div>
            </div>
            <button
              onClick={() => {
                const cycle = ["Live", "Dev", "Staging"] as const;
                const idx = cycle.indexOf(project.environment as typeof cycle[number]);
                const next = cycle[(idx + 1) % cycle.length];
                void projectStore.update(project.id, { environment: next })
                  .then(() => toast.success(`Environment set to ${next}`))
                  .catch((err) => toast.error(err instanceof Error ? err.message : "Unable to update environment."));
              }}
              className="h-6 w-6 rounded flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors mt-1"
              title="Cycle environment"
            >
              <Edit2 className="h-3 w-3" />
            </button>
          </div>
          <div className="flex items-start justify-between gap-3 py-2.5">
            <div>
              <span className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">Active Modules</span>
              <div className="text-[13px] font-medium mt-0.5">{enabledCount} of {project.features.length}</div>
            </div>
          </div>
        </div>

        {/* Security */}
        <div className="rounded-xl border bg-card p-5 space-y-1">
          <h3 className="text-sm font-semibold flex items-center gap-2 mb-3">
            <Lock className="h-3.5 w-3.5 text-primary" /> Security
          </h3>
          <FieldRow label="Primary Certificate" value={project.primarySecret} mono masked copyLabel="Primary Secret" action={
            <button
              onClick={() => {
                void projectStore.rotatePrimarySecret(project.id)
                  .then(() => toast.success("Primary certificate rotated"))
                  .catch((err) => toast.error(err instanceof Error ? err.message : "Unable to rotate secret."));
              }}
              className="h-6 w-6 rounded flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
              title="Rotate"
            >
              <RefreshCw className="h-3 w-3" />
            </button>
          } />
          <FieldRow label="Secondary Certificate" value={project.secondarySecret} mono masked copyLabel="Secondary Secret" />
          <EditableField
            label="Allowed Origins"
            value={project.allowedOrigins?.join(", ") || ""}
            placeholder="https://app.example.com, https://admin.example.com"
            mono
            onSave={async (next) => {
              const origins = next.split(",").map((s) => s.trim()).filter(Boolean);
              await projectStore.updateAllowedOrigins(project.id, origins);
              toast.success("Allowed origins updated");
            }}
          />
          <div className="flex gap-2 pt-2">
            <Button variant="outline" size="sm" className="gap-1.5 text-xs h-7" onClick={() => {
              void projectStore.generateTempToken(project.id)
                .then(({ token, expiresAt }) => {
                  void navigator.clipboard.writeText(token);
                  toast.success(`Token copied (expires ${new Date(expiresAt).toLocaleString()})`);
                })
                .catch((err) => toast.error(err instanceof Error ? err.message : "Unable to generate token."));
            }}>
              <Key className="h-3 w-3" /> Generate Token
            </Button>
            {!project.secondarySecret && (
              <Button variant="outline" size="sm" className="gap-1.5 text-xs h-7" onClick={() => {
                void projectStore.generateSecondarySecret(project.id)
                  .then(() => toast.success("Secondary certificate generated"))
                  .catch((err) => toast.error(err instanceof Error ? err.message : "Unable to generate secret."));
              }}>
                <Plus className="h-3 w-3" /> Add Certificate
              </Button>
            )}
          </div>
        </div>

        {/* Integration */}
        <div className="rounded-xl border bg-card p-5 space-y-1">
          <h3 className="text-sm font-semibold flex items-center gap-2 mb-3">
            <Link2 className="h-3.5 w-3.5 text-primary" /> Integration
          </h3>
          <FieldRow label="REST API Base URL" value={project.apiBaseUrl} mono copyLabel="API URL" />
          <FieldRow label="Socket.io / Realtime Endpoint" value={project.socketUrl} mono copyLabel="Socket URL" />
          <FieldRow label="Token Endpoint" value={project.tokenEndpoint} mono copyLabel="Token Endpoint" />
          <EditableField
            label="Webhook URL"
            value={project.webhookUrl || ""}
            placeholder="https://your-app.com/webhooks/loconet"
            mono
            onSave={async (next) => {
              const url = next.trim();
              await projectStore.update(project.id, { webhookUrl: url || null });
              toast.success(url ? "Webhook URL updated" : "Webhook URL cleared");
            }}
          />
          <div className="flex items-start justify-between gap-3 py-2.5">
            <div>
              <span className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">Auth Method</span>
              <div className="text-[13px] font-medium mt-0.5">APP ID + Token</div>
            </div>
          </div>
          <div className="flex items-start justify-between gap-3 py-2.5">
            <div>
              <span className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">Project Slug</span>
              <div className="flex items-center gap-1.5 mt-0.5">
                <code className="text-[13px] font-mono bg-secondary/60 px-1.5 py-0.5 rounded">{project.slug}</code>
                <CopyButton text={project.slug || ""} label="Slug" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="flex items-center gap-1 border-b">
        <button onClick={() => setActiveTab("features")} className={cn("flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors", activeTab === "features" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground")}>
          <Zap className="h-3.5 w-3.5" /> Features & Modules
        </button>
        <button onClick={() => setActiveTab("permissions")} className={cn("flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors", activeTab === "permissions" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground")}>
          <Shield className="h-3.5 w-3.5" /> Permissions
        </button>
      </div>

      {activeTab === "features" ? (
        <div className="grid md:grid-cols-[260px_1fr] gap-4 min-h-[420px]">
          {/* Feature sidebar */}
          <div className="rounded-xl border bg-card overflow-hidden">
            <div className="px-4 py-3 border-b bg-secondary/30">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">All Features</span>
            </div>
            <div className="p-1.5 space-y-0.5 max-h-[500px] overflow-y-auto">
              {project.features.map(f => (
                <button
                  key={f.id}
                  onClick={() => setSelectedFeature(f.id)}
                  className={cn(
                    "w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-[13px] transition-all",
                    selectedFeature === f.id ? "bg-primary/10 text-primary font-medium" : "hover:bg-secondary text-foreground"
                  )}
                >
                  <span className="text-sm">{featureIcons[f.id] || "⚙️"}</span>
                  <span className="flex-1 truncate">{f.name}</span>
                  <StatusBadge status={f.status} />
                </button>
              ))}
            </div>
          </div>

          {/* Feature detail */}
          {feature && (
            <div className="rounded-xl border bg-card p-6 space-y-5">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{featureIcons[feature.id] || "⚙️"}</span>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-lg font-bold">{feature.name}</h2>
                        <StatusBadge status={feature.status} />
                      </div>
                      <p className="text-sm text-muted-foreground mt-0.5">{feature.description}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Config card */}
              <div className="rounded-lg border p-4 space-y-3">
                <h3 className="text-sm font-semibold flex items-center gap-2">
                  <Server className="h-3.5 w-3.5 text-muted-foreground" /> Configuration
                </h3>
                <div className="flex items-center justify-between py-2">
                  <div>
                    <span className="text-sm font-medium">
                      {feature.status === "coming_soon" ? "Not available yet" : feature.status === "enabled" ? "Feature is active" : feature.status === "beta" ? "Feature is in beta" : "Feature is disabled"}
                    </span>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {feature.status === "coming_soon"
                        ? "This feature is currently under development and will be available in a future release."
                        : "Toggle to enable or disable this feature for this project. Changes take effect immediately."
                      }
                    </p>
                  </div>
                  <Switch
                    checked={feature.status === "enabled" || feature.status === "beta"}
                    disabled={feature.status === "coming_soon"}
                    onCheckedChange={() => {
                      void projectStore.toggleFeature(project.id, feature.id)
                        .catch((err) => toast.error(err instanceof Error ? err.message : "Unable to update feature."));
                    }}
                  />
                </div>
              </div>

              {/* Feature-specific info */}
              {feature.status === "enabled" && (
                <div className="rounded-lg border p-4 space-y-2">
                  <h3 className="text-sm font-semibold">Endpoint</h3>
                  <div className="flex items-center gap-2">
                    <code className="text-xs font-mono bg-secondary/60 px-2 py-1 rounded flex-1 break-all">
                      {project.apiBaseUrl}/{feature.id}
                    </code>
                    <CopyButton text={`${project.apiBaseUrl}/${feature.id}`} label="Endpoint" />
                  </div>
                </div>
              )}

              {/* Help box */}
              <div className="rounded-lg bg-primary/5 border border-primary/10 p-4 flex gap-3">
                <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-primary">About {feature.name}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {feature.description}. This module is configured specifically for the <strong>{project.name}</strong> project.
                    {feature.status === "beta" && " This feature is currently in beta — some functionality may change."}
                    {feature.status === "coming_soon" && " Stay tuned for updates on availability."}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Permissions tab */
        <div className="rounded-xl border bg-card p-6 space-y-4">
          <div>
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <Shield className="h-3.5 w-3.5 text-primary" /> Project Permissions
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              Control what actions are allowed within <strong>{project.name}</strong>. Permissions are separate from feature modules — a module can be enabled but specific permissions can still restrict behavior.
            </p>
          </div>
          <div className="divide-y">
            {project.permissions.map(perm => (
              <div key={perm.id} className="flex items-center justify-between py-3">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className={cn("h-4 w-4", perm.enabled ? "text-success" : "text-muted-foreground/30")} />
                  <span className="text-sm font-medium">{perm.label}</span>
                </div>
                <Switch
                  checked={perm.enabled}
                  onCheckedChange={() => {
                    void projectStore.togglePermission(project.id, perm.id)
                      .catch((err) => toast.error(err instanceof Error ? err.message : "Unable to update permission."));
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
