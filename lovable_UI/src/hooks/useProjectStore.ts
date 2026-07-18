import { useSyncExternalStore } from "react";
import { projectStore } from "@/stores/projectStore";

export function useProjects() {
  return useSyncExternalStore(projectStore.subscribe, projectStore.getAll, projectStore.getAll);
}

export function useProject(id: string | undefined) {
  const all = useProjects();
  return id ? all.find(p => p.id === id) : undefined;
}
