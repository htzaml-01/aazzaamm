import { createContext, useContext } from "react";
import { PROJECTS, type ProjectItem } from "../data/projects";

export interface ProjectsContextValue {
  projects: ProjectItem[];
  heroCarouselProjects: ProjectItem[];
  loading: boolean;
  source: "supabase" | "fallback";
  errorMessage: string | null;
  refreshProjects: () => Promise<void>;
}

export const ProjectsContext = createContext<ProjectsContextValue>({
  projects: PROJECTS,
  heroCarouselProjects: PROJECTS.slice(0, 7),
  loading: false,
  source: "fallback",
  errorMessage: null,
  refreshProjects: async () => {},
});

export function useProjects() {
  return useContext(ProjectsContext);
}
