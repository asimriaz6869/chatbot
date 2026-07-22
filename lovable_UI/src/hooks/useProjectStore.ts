import { useEffect, useSyncExternalStore } from "react";
import { projectStore } from "@/stores/projectStore";

export function useProjects() {
  const projects = useSyncExternalStore(projectStore.subscribe, projectStore.getAll, projectStore.getAll);
  const loading = useSyncExternalStore(projectStore.subscribe, projectStore.isLoading, projectStore.isLoading);
  const loaded = useSyncExternalStore(projectStore.subscribe, projectStore.isLoaded, projectStore.isLoaded);
  const error = useSyncExternalStore(projectStore.subscribe, projectStore.getError, projectStore.getError);

  useEffect(() => {
    void projectStore.load().catch(() => {
      // Error is stored on the store for UI display.
    });
  }, []);

  return { projects, loading, loaded, error };
}

export function useProject(id: string | undefined) {
  const { projects, loading, loaded, error } = useProjects();
  return {
    project: id ? projects.find((p) => p.id === id) : undefined,
    loading,
    loaded,
    error,
  };
}
