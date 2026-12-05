import { createContext, useContext } from "react";
import { PROJECTS, SERVICES, type ProjectItem } from "../data/projects";

export interface ServiceCategory {
  id: string;
  name: string;
  sortOrder: number;
}

export const DEFAULT_CATEGORIES: ServiceCategory[] = SERVICES.map((name, idx) => ({
  id: `default-svc-${idx + 1}`,
  name,
  sortOrder: idx + 1,
}));

export interface ProjectsContextValue {
  projects: ProjectItem[];
  heroCarouselProjects: ProjectItem[];
  categories: ServiceCategory[];
  categoriesSource: "supabase" | "fallback";
  categoriesError: string | null;
  loading: boolean;
  source: "supabase" | "fallback";
  errorMessage: string | null;
  refreshProjects: () => Promise<void>;
}

export const ProjectsContext = createContext<ProjectsContextValue>({
  projects: PROJECTS,
  heroCarouselProjects: PROJECTS.slice(0, 7),
  categories: DEFAULT_CATEGORIES,
  categoriesSource: "fallback",
  categoriesError: null,
  loading: false,
  source: "fallback",
  errorMessage: null,
  refreshProjects: async () => {},
});

export function useProjects() {
  return useContext(ProjectsContext);
}
