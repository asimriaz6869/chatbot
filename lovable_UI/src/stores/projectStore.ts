export interface ProjectFeature {
  id: string;
  name: string;
  status: "enabled" | "disabled" | "coming_soon" | "beta";
  description?: string;
}

export interface ProjectPermission {
  id: string;
  label: string;
  enabled: boolean;
}

export interface Project {
  id: string;
  slug: string;
  name: string;
  platform: string;
  platformType: string;
  environment: string;
  authMode: string;
  appId: string;
  primarySecret: string;
  secondarySecret?: string;
  apiBaseUrl: string;
  socketUrl: string;
  tokenEndpoint: string;
  webhookUrl?: string;
  allowedOrigins: string[];
  modules: string[];
  features: ProjectFeature[];
  permissions: ProjectPermission[];
  createdAt: string;
  updatedAt: string;
  archived: boolean;
  status: "active" | "inactive" | "suspended";
}

const DEFAULT_FEATURES: ProjectFeature[] = [
  { id: "chat", name: "Chat", status: "enabled", description: "Real-time messaging between users" },
  { id: "conversational-ai", name: "Conversational AI Engine", status: "beta", description: "AI-powered conversation management" },
  { id: "signaling", name: "Signaling", status: "enabled", description: "Real-time signaling for calls and presence" },
  { id: "whiteboard", name: "Whiteboard", status: "coming_soon", description: "Collaborative whiteboard sessions" },
  { id: "cloud-recording", name: "Cloud Recording", status: "disabled", description: "Record and store sessions in the cloud" },
  { id: "media-push", name: "Media Push", status: "disabled", description: "Push media streams to CDN" },
  { id: "notifications", name: "Notifications", status: "enabled", description: "Push notification delivery" },
  { id: "media-pull", name: "Media Pull", status: "coming_soon", description: "Pull media streams from external sources" },
  { id: "media-gateway", name: "Media Gateway", status: "coming_soon", description: "Gateway for media processing" },
  { id: "flexible-classroom", name: "Flexible Classroom", status: "coming_soon", description: "Virtual classroom solution" },
  { id: "cloud-proxy", name: "Cloud Proxy", status: "disabled", description: "Proxy for firewall traversal" },
  { id: "co-host-auth", name: "Co-Host Authentication", status: "disabled", description: "Multi-host authentication system" },
  { id: "speech-to-text", name: "Real-Time Speech-to-Text", status: "beta", description: "Live transcription of audio streams" },
  { id: "video-screenshot", name: "Video Screenshot Upload", status: "disabled", description: "Capture and upload video screenshots" },
];

const DEFAULT_PERMISSIONS: ProjectPermission[] = [
  { id: "u2u-chat", label: "Allow User to User Chat", enabled: true },
  { id: "u2b-chat", label: "Allow User to Business Chat", enabled: true },
  { id: "support-chat", label: "Allow Support Chat", enabled: false },
  { id: "internal-chat", label: "Allow Internal Chat", enabled: false },
  { id: "file-upload", label: "Allow File Upload", enabled: true },
  { id: "voice-messages", label: "Allow Voice Messages", enabled: true },
  { id: "notifications", label: "Allow Notifications", enabled: true },
  { id: "signaling", label: "Allow Signaling", enabled: false },
  { id: "future-calls", label: "Allow Future Calls", enabled: false },
  { id: "future-livestreams", label: "Allow Future Live Streams", enabled: false },
];

function generateAppId(): string {
  const chars = "abcdef0123456789";
  let id = "";
  for (let i = 0; i < 32; i++) id += chars[Math.floor(Math.random() * chars.length)];
  return id;
}

function generateSecret(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let s = "";
  for (let i = 0; i < 40; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

function slugify(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

const STORAGE_KEY = "loconet_projects";

// ── Per-project unique data ──
interface ProjectSeed {
  name: string;
  platform: string;
  platformType: string;
  environment: string;
  authMode: string;
  modules: string[];
  secondarySecret?: string;
  allowedOrigins: string[];
  status: "active" | "inactive" | "suspended";
  featureOverrides?: Record<string, "enabled" | "disabled" | "beta" | "coming_soon">;
  permissionOverrides?: Record<string, boolean>;
  webhookUrl?: string;
  createdAt: string;
}

const PROJECT_SEEDS: ProjectSeed[] = [
  {
    name: "YekBun_Live",
    platform: "YekBun",
    platformType: "Social & Live Streaming",
    environment: "Live",
    authMode: "Secure Mode",
    modules: ["Chat", "Notifications", "Signaling"],
    secondarySecret: undefined,
    allowedOrigins: ["https://yekbun.com", "https://app.yekbun.com", "https://admin.yekbun.com"],
    status: "active",
    featureOverrides: { "chat": "enabled", "signaling": "enabled", "notifications": "enabled", "conversational-ai": "beta", "cloud-recording": "enabled", "speech-to-text": "beta" },
    permissionOverrides: { "u2u-chat": true, "u2b-chat": true, "support-chat": true, "file-upload": true, "voice-messages": true, "notifications": true, "signaling": true, "future-calls": false, "future-livestreams": false },
    webhookUrl: "https://hooks.yekbun.com/loconet/events",
    createdAt: "2025-12-01T10:00:00Z",
  },
  {
    name: "Yahala_Live",
    platform: "Yahala",
    platformType: "Communication & Messaging",
    environment: "Live",
    authMode: "Secure Mode",
    modules: ["Chat", "Notifications"],
    secondarySecret: undefined,
    allowedOrigins: ["https://yahala.io", "https://app.yahala.io"],
    status: "active",
    featureOverrides: { "chat": "enabled", "notifications": "enabled", "signaling": "disabled", "conversational-ai": "disabled", "media-push": "enabled" },
    permissionOverrides: { "u2u-chat": true, "u2b-chat": false, "support-chat": false, "internal-chat": true, "file-upload": true, "voice-messages": true, "notifications": true, "signaling": false },
    createdAt: "2025-11-15T08:00:00Z",
  },
  {
    name: "LogiTeam_Chat",
    platform: "LogiTeam",
    platformType: "Team Collaboration",
    environment: "Dev",
    authMode: "Testing Mode",
    modules: ["Chat"],
    allowedOrigins: ["http://localhost:3000", "https://dev.logiteam.dev"],
    status: "active",
    featureOverrides: { "chat": "enabled", "notifications": "disabled", "signaling": "disabled" },
    permissionOverrides: { "u2u-chat": true, "u2b-chat": true, "support-chat": false, "internal-chat": true, "file-upload": false, "voice-messages": false, "notifications": false, "signaling": false, "future-calls": true },
    webhookUrl: "https://dev.logiteam.dev/api/webhooks/loconet",
    createdAt: "2026-01-20T14:00:00Z",
  },
];

function createProjectFromSeed(seed: ProjectSeed): Project {
  const now = new Date().toISOString();
  const slug = slugify(seed.name);
  const appId = generateAppId();
  return {
    id: crypto.randomUUID(),
    slug,
    name: seed.name,
    platform: seed.platform,
    platformType: seed.platformType,
    environment: seed.environment,
    authMode: seed.authMode,
    appId,
    primarySecret: generateSecret(),
    secondarySecret: seed.secondarySecret,
    apiBaseUrl: `https://api.loconet.com/v1/projects/${slug}`,
    socketUrl: `wss://realtime.loconet.com/socket/${slug}`,
    tokenEndpoint: `https://api.loconet.com/v1/projects/${slug}/auth/token`,
    webhookUrl: seed.webhookUrl,
    allowedOrigins: seed.allowedOrigins,
    modules: seed.modules,
    features: DEFAULT_FEATURES.map(f => ({
      ...f,
      status: seed.featureOverrides?.[f.id] ?? (seed.modules.some(m => m.toLowerCase() === f.id) ? "enabled" as const : f.status),
    })),
    permissions: DEFAULT_PERMISSIONS.map(p => ({
      ...p,
      enabled: seed.permissionOverrides?.[p.id] ?? p.enabled,
    })),
    createdAt: seed.createdAt,
    updatedAt: now,
    archived: false,
    status: seed.status,
  };
}

function loadProjects(): Project[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      // Migrate old projects that lack new fields
      return parsed.map((p: any) => ({
        slug: p.slug || slugify(p.name),
        platformType: p.platformType || "Communication",
        apiBaseUrl: p.apiBaseUrl || `https://api.loconet.com/v1/projects/${slugify(p.name)}`,
        socketUrl: p.socketUrl || `wss://realtime.loconet.com/socket/${slugify(p.name)}`,
        tokenEndpoint: p.tokenEndpoint || `https://api.loconet.com/v1/projects/${slugify(p.name)}/auth/token`,
        allowedOrigins: p.allowedOrigins || [],
        status: p.status || "active",
        ...p,
      }));
    }
  } catch {}
  return PROJECT_SEEDS.map(createProjectFromSeed);
}

let projects = loadProjects();
let listeners: (() => void)[] = [];

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  listeners.forEach(fn => fn());
}

export const projectStore = {
  subscribe(fn: () => void) {
    listeners.push(fn);
    return () => { listeners = listeners.filter(l => l !== fn); };
  },
  getAll: () => projects,
  getById: (id: string) => projects.find(p => p.id === id),

  create(data: { name: string; platform: string; environment: string; authMode: string; modules: string[] }): Project {
    const now = new Date().toISOString();
    const slug = slugify(data.name);
    const project: Project = {
      id: crypto.randomUUID(),
      slug,
      name: data.name,
      platform: data.platform,
      platformType: "Communication",
      environment: data.environment,
      authMode: data.authMode,
      appId: generateAppId(),
      primarySecret: generateSecret(),
      apiBaseUrl: `https://api.loconet.com/v1/projects/${slug}`,
      socketUrl: `wss://realtime.loconet.com/socket/${slug}`,
      tokenEndpoint: `https://api.loconet.com/v1/projects/${slug}/auth/token`,
      allowedOrigins: [],
      modules: data.modules,
      features: DEFAULT_FEATURES.map(f => ({
        ...f,
        status: data.modules.some(m => m.toLowerCase() === f.id) ? "enabled" as const : f.status,
      })),
      permissions: DEFAULT_PERMISSIONS.map(p => ({ ...p })),
      createdAt: now,
      updatedAt: now,
      archived: false,
      status: "active",
    };
    projects = [...projects, project];
    save();
    return project;
  },

  update(id: string, patch: Partial<Project>) {
    projects = projects.map(p => p.id === id ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p);
    save();
  },

  toggleFeature(projectId: string, featureId: string) {
    projects = projects.map(p => {
      if (p.id !== projectId) return p;
      return {
        ...p,
        updatedAt: new Date().toISOString(),
        features: p.features.map(f => {
          if (f.id !== featureId) return f;
          if (f.status === "coming_soon") return f;
          return { ...f, status: f.status === "enabled" ? "disabled" as const : "enabled" as const };
        }),
      };
    });
    save();
  },

  togglePermission(projectId: string, permissionId: string) {
    projects = projects.map(p => {
      if (p.id !== projectId) return p;
      return {
        ...p,
        updatedAt: new Date().toISOString(),
        permissions: p.permissions.map(pm =>
          pm.id === permissionId ? { ...pm, enabled: !pm.enabled } : pm
        ),
      };
    });
    save();
  },

  rotatePrimarySecret(projectId: string) {
    projects = projects.map(p => {
      if (p.id !== projectId) return p;
      return { ...p, primarySecret: generateSecret(), updatedAt: new Date().toISOString() };
    });
    save();
  },

  generateSecondarySecret(projectId: string) {
    projects = projects.map(p => {
      if (p.id !== projectId) return p;
      return { ...p, secondarySecret: generateSecret(), updatedAt: new Date().toISOString() };
    });
    save();
  },

  updateAllowedOrigins(projectId: string, origins: string[]) {
    projects = projects.map(p => {
      if (p.id !== projectId) return p;
      return { ...p, allowedOrigins: origins, updatedAt: new Date().toISOString() };
    });
    save();
  },

  delete(id: string) {
    projects = projects.filter(p => p.id !== id);
    save();
  },
};
