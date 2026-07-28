import { mapApiProject, projectsApi, type CreateProjectPayload, type UpdateProjectPayload } from "@/lib/api/projects";
import type { Project, ProjectFeature } from "@/stores/projectTypes";

export type { Project, ProjectFeature, ProjectPermission } from "@/stores/projectTypes";

let projects: Project[] = [];
let listeners: (() => void)[] = [];
let loading = false;
let loaded = false;
let loadError: string | null = null;
let loadPromise: Promise<void> | null = null;

function emit() {
  listeners.forEach((fn) => fn());
}

function replaceProject(updated: Project) {
  const idx = projects.findIndex((p) => p.id === updated.id);
  if (idx === -1) {
    projects = [updated, ...projects];
  } else {
    projects = projects.map((p) => (p.id === updated.id ? updated : p));
  }
  emit();
}

export const projectStore = {
  subscribe(fn: () => void) {
    listeners.push(fn);
    return () => {
      listeners = listeners.filter((l) => l !== fn);
    };
  },

  getAll: () => projects,
  getById: (id: string) => projects.find((p) => p.id === id),
  isLoading: () => loading,
  isLoaded: () => loaded,
  getError: () => loadError,

  async load(force = false): Promise<void> {
    if (loading && loadPromise) return loadPromise;
    if (loaded && !force) return;

    loading = true;
    loadError = null;
    emit();

    loadPromise = (async () => {
      try {
        const { items } = await projectsApi.list();
        projects = items.map(mapApiProject);
        loaded = true;
      } catch (error) {
        loadError = error instanceof Error ? error.message : "Unable to load projects.";
        throw error;
      } finally {
        loading = false;
        loadPromise = null;
        emit();
      }
    })();

    return loadPromise;
  },

  async create(data: {
    name: string;
    platform: string;
    environment: string;
    authMode: string;
    modules: string[];
  }): Promise<Project> {
    const payload: CreateProjectPayload = {
      name: data.name,
      platform: data.platform,
      environment: data.environment,
      auth_mode: data.authMode,
      modules: data.modules,
    };
    const { project } = await projectsApi.create(payload);
    const mapped = mapApiProject(project);
    projects = [mapped, ...projects];
    emit();
    return mapped;
  },

  async update(id: string, patch: Partial<Project>): Promise<Project> {
    const payload: UpdateProjectPayload = {};
    if (patch.name !== undefined) payload.name = patch.name;
    if (patch.platform !== undefined) payload.platform = patch.platform;
    if (patch.platformType !== undefined) payload.platform_type = patch.platformType;
    if (patch.environment !== undefined) payload.environment = patch.environment;
    if (patch.authMode !== undefined) payload.auth_mode = patch.authMode;
    if (patch.webhookUrl !== undefined) payload.webhook_url = patch.webhookUrl ?? null;
    if (patch.allowedOrigins !== undefined) payload.allowed_origins = patch.allowedOrigins;
    if (patch.modules !== undefined) payload.modules = patch.modules;
    if (patch.archived !== undefined) payload.archived = patch.archived;
    if (patch.status !== undefined) payload.status = patch.status;

    const { project } = await projectsApi.update(id, payload);
    const mapped = mapApiProject(project);
    replaceProject(mapped);
    return mapped;
  },

  async toggleFeature(projectId: string, featureId: string): Promise<Project> {
    const { project } = await projectsApi.toggleFeature(projectId, featureId);
    const mapped = mapApiProject(project);
    replaceProject(mapped);
    return mapped;
  },

  async togglePermission(projectId: string, permissionId: string): Promise<Project> {
    const { project } = await projectsApi.togglePermission(projectId, permissionId);
    const mapped = mapApiProject(project);
    replaceProject(mapped);
    return mapped;
  },

  async rotatePrimarySecret(projectId: string): Promise<Project> {
    const { project } = await projectsApi.rotatePrimarySecret(projectId);
    const mapped = mapApiProject(project);
    replaceProject(mapped);
    return mapped;
  },

  async generateSecondarySecret(projectId: string): Promise<Project> {
    const { project } = await projectsApi.generateSecondarySecret(projectId);
    const mapped = mapApiProject(project);
    replaceProject(mapped);
    return mapped;
  },

  async generateTempToken(projectId: string): Promise<{ token: string; expiresAt: string }> {
    const data = await projectsApi.generateTempToken(projectId);
    return { token: data.token, expiresAt: data.expires_at };
  },

  async updateAllowedOrigins(projectId: string, origins: string[]): Promise<Project> {
    return this.update(projectId, { allowedOrigins: origins });
  },

  async delete(id: string): Promise<void> {
    await projectsApi.remove(id);
    projects = projects.filter((p) => p.id !== id);
    emit();
  },

  reset() {
    projects = [];
    loaded = false;
    loading = false;
    loadError = null;
    loadPromise = null;
    emit();
  },
};
