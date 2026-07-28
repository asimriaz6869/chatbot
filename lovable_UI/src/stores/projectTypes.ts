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
  webhookUrl?: string | null;
  allowedOrigins: string[];
  modules: string[];
  features: ProjectFeature[];
  permissions: ProjectPermission[];
  createdAt: string;
  updatedAt: string;
  archived: boolean;
  status: "active" | "inactive" | "suspended";
}
