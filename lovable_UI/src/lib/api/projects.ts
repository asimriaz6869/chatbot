import { apiRequest } from "@/lib/api/client";
import type { Project, ProjectFeature, ProjectPermission } from "@/stores/projectTypes";

export type ApiProject = {
  id: string;
  slug: string;
  name: string;
  platform: string;
  platform_type: string;
  environment: string;
  auth_mode: string;
  app_id: string;
  primary_secret: string;
  secondary_secret?: string | null;
  api_base_url: string;
  socket_url: string;
  token_endpoint: string;
  webhook_url?: string | null;
  allowed_origins: string[];
  modules: string[];
  features: ProjectFeature[];
  permissions: ProjectPermission[];
  archived: boolean;
  status: "active" | "inactive" | "suspended" | string;
  created_at: string | null;
  updated_at: string | null;
};

export type CreateProjectPayload = {
  name: string;
  platform: string;
  environment: string;
  auth_mode: string;
  modules: string[];
};

export type UpdateProjectPayload = {
  name?: string;
  platform?: string;
  platform_type?: string;
  environment?: string;
  auth_mode?: string;
  webhook_url?: string | null;
  allowed_origins?: string[];
  modules?: string[];
  archived?: boolean;
  status?: "active" | "inactive" | "suspended";
};

export function mapApiProject(p: ApiProject): Project {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    platform: p.platform,
    platformType: p.platform_type || "Communication",
    environment: p.environment,
    authMode: p.auth_mode,
    appId: p.app_id,
    primarySecret: p.primary_secret,
    secondarySecret: p.secondary_secret || undefined,
    apiBaseUrl: p.api_base_url,
    socketUrl: p.socket_url,
    tokenEndpoint: p.token_endpoint,
    webhookUrl: p.webhook_url || undefined,
    allowedOrigins: p.allowed_origins || [],
    modules: p.modules || [],
    features: p.features || [],
    permissions: p.permissions || [],
    archived: Boolean(p.archived),
    status: (p.status as Project["status"]) || "active",
    createdAt: p.created_at || new Date().toISOString(),
    updatedAt: p.updated_at || new Date().toISOString(),
  };
}

export const projectsApi = {
  list() {
    return apiRequest<{ items: ApiProject[] }>("/projects", { method: "GET" });
  },

  get(id: string) {
    return apiRequest<{ project: ApiProject }>(`/projects/${id}`, { method: "GET" });
  },

  create(payload: CreateProjectPayload) {
    return apiRequest<{ project: ApiProject }>("/projects", {
      method: "POST",
      body: payload,
    });
  },

  update(id: string, payload: UpdateProjectPayload) {
    return apiRequest<{ project: ApiProject }>(`/projects/${id}`, {
      method: "PUT",
      body: payload,
    });
  },

  remove(id: string) {
    return apiRequest<null>(`/projects/${id}`, { method: "DELETE" });
  },

  toggleFeature(projectId: string, featureId: string) {
    return apiRequest<{ project: ApiProject }>(
      `/projects/${projectId}/features/${featureId}/toggle`,
      { method: "POST" },
    );
  },

  togglePermission(projectId: string, permissionId: string) {
    return apiRequest<{ project: ApiProject }>(
      `/projects/${projectId}/permissions/${permissionId}/toggle`,
      { method: "POST" },
    );
  },

  rotatePrimarySecret(projectId: string) {
    return apiRequest<{ project: ApiProject }>(
      `/projects/${projectId}/rotate-primary-secret`,
      { method: "POST" },
    );
  },

  generateSecondarySecret(projectId: string) {
    return apiRequest<{ project: ApiProject }>(
      `/projects/${projectId}/generate-secondary-secret`,
      { method: "POST" },
    );
  },

  generateTempToken(projectId: string) {
    return apiRequest<{ token: string; token_type: string; expires_at: string }>(
      `/projects/${projectId}/temp-token`,
      { method: "POST" },
    );
  },
};
