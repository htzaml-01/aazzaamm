import React, { useCallback, useEffect, useState } from "react";
import { PROJECTS, type ProjectItem } from "../data/projects";
import { isSupabaseConfigured, supabase } from "../lib/supabase";
import {
  DEFAULT_CATEGORIES,
  ProjectsContext,
  type ServiceCategory,
} from "./useProjects";

export interface DbProjectRow {
  id: string;
  slug: string;
  title: string;
  service_1: string;
  service_2: string;
  cover_image: string;
  role: string;
  client: string;
  project_type: string;
  overview: string;
  project_url?: string | null;
  gallery: string[] | null;
  sort_order: number;
  created_at: string;
}

interface DbServiceRow {
  id: string | number;
  name: string;
  sort_order: number;
  created_at?: string;
}

function mapRowToProject(row: DbProjectRow): ProjectItem {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    services: [row.service_1, row.service_2],
    coverImage: row.cover_image,
    role: row.role,
    client: row.client,
    projectType: row.project_type,
    overview: row.overview,
    projectUrl: row.project_url || "",
    gallery: Array.isArray(row.gallery) ? row.gallery : [],
    sortOrder: row.sort_order,
  };
}

async function fetchCategoriesFromSupabase(): Promise<{
  categories: ServiceCategory[];
  categoriesSource: "supabase" | "fallback";
  categoriesError: string | null;
}> {
  if (!supabase) {
    return {
      categories: DEFAULT_CATEGORIES,
      categoriesSource: "fallback",
      categoriesError: null,
    };
  }

  try {
    const { data, error } = await supabase
      .from("services")
      .select("id, name, sort_order, created_at")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error) {
      return {
        categories: DEFAULT_CATEGORIES,
        categoriesSource: "fallback",
        categoriesError: error.message,
      };
    }

    return {
      categories: (data as DbServiceRow[]).map((row) => ({
        id: String(row.id),
        name: row.name,
        sortOrder: row.sort_order,
      })),
      categoriesSource: "supabase",
      categoriesError: null,
    };
  } catch (err) {
    return {
      categories: DEFAULT_CATEGORIES,
      categoriesSource: "fallback",
      categoriesError: err instanceof Error ? err.message : String(err),
    };
  }
}

async function fetchProjectsFromSupabase(): Promise<{
  items: ProjectItem[];
  source: "supabase" | "fallback";
  errorMessage: string | null;
}> {
  if (!supabase) {
    return { items: PROJECTS, source: "fallback", errorMessage: null };
  }

  try {
    const { data, error } = await supabase
      .from("projects")
      .select(
        "id, slug, title, service_1, service_2, cover_image, role, client, project_type, overview, project_url, gallery, sort_order, created_at"
      )
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) {
      if (error.message.toLowerCase().includes("project_url")) {
        const legacy = await supabase
          .from("projects")
          .select(
            "id, slug, title, service_1, service_2, cover_image, role, client, project_type, overview, gallery, sort_order, created_at"
          )
          .order("sort_order", { ascending: true })
          .order("created_at", { ascending: false });

        if (!legacy.error && legacy.data) {
          return {
            items: (legacy.data as DbProjectRow[]).map(mapRowToProject),
            source: "supabase",
            errorMessage:
              "Kolom project_url belum ada di tabel Supabase. Jalankan ulang supabase/schema.sql di SQL Editor.",
          };
        }
      }

      console.warn("Supabase fetch projects error:", error.message);
      return {
        items: PROJECTS,
        source: "fallback",
        errorMessage: error.message,
      };
    }

    if (data && data.length > 0) {
      return {
        items: (data as DbProjectRow[]).map(mapRowToProject),
        source: "supabase",
        errorMessage: null,
      };
    }

    return { items: [], source: "supabase", errorMessage: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn("Unexpected Supabase error:", msg);
    return { items: PROJECTS, source: "fallback", errorMessage: msg };
  }
}

async function fetchAllFromSupabase() {
  const [projRes, catRes] = await Promise.all([
    fetchProjectsFromSupabase(),
    fetchCategoriesFromSupabase(),
  ]);
  return { ...projRes, ...catRes };
}

const CACHE_KEY_PROJECTS = "az_cached_projects_v1";
const CACHE_KEY_CATEGORIES = "az_cached_categories_v1";

function readCachedProjects(): ProjectItem[] | null {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY_PROJECTS);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ProjectItem[]) : null;
  } catch {
    return null;
  }
}

function writeCachedProjects(items: ProjectItem[]) {
  try {
    window.localStorage.setItem(CACHE_KEY_PROJECTS, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
}

function readCachedCategories(): ServiceCategory[] | null {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY_CATEGORIES);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ServiceCategory[]) : null;
  } catch {
    return null;
  }
}

function writeCachedCategories(items: ServiceCategory[]) {
  try {
    window.localStorage.setItem(CACHE_KEY_CATEGORIES, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
}

export const ProjectsProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [projects, setProjects] = useState<ProjectItem[]>(() => {
    if (!isSupabaseConfigured) return PROJECTS;
    return readCachedProjects() ?? [];
  });
  const [categories, setCategories] = useState<ServiceCategory[]>(() => {
    if (!isSupabaseConfigured) return DEFAULT_CATEGORIES;
    return readCachedCategories() ?? DEFAULT_CATEGORIES;
  });
  const [categoriesSource, setCategoriesSource] = useState<
    "supabase" | "fallback"
  >("fallback");
  const [categoriesError, setCategoriesError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [source, setSource] = useState<"supabase" | "fallback">("fallback");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const refreshProjects = useCallback(async () => {
    setLoading(true);
    const result = await fetchAllFromSupabase();
    setProjects(result.items);
    setSource(result.source);
    setErrorMessage(result.errorMessage);
    setCategories(result.categories);
    setCategoriesSource(result.categoriesSource);
    setCategoriesError(result.categoriesError);
    if (result.source === "supabase") writeCachedProjects(result.items);
    if (result.categoriesSource === "supabase")
      writeCachedCategories(result.categories);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    fetchAllFromSupabase().then((result) => {
      if (!active) return;
      setProjects(result.items);
      setSource(result.source);
      setErrorMessage(result.errorMessage);
      setCategories(result.categories);
      setCategoriesSource(result.categoriesSource);
      setCategoriesError(result.categoriesError);
      if (result.source === "supabase") writeCachedProjects(result.items);
      if (result.categoriesSource === "supabase")
        writeCachedCategories(result.categories);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  // Top 7 projects only for the Hero 3D Carousel
  const heroCarouselProjects = projects.slice(0, 7);

  return (
    <ProjectsContext.Provider
      value={{
        projects,
        heroCarouselProjects,
        categories,
        categoriesSource,
        categoriesError,
        loading,
        source,
        errorMessage,
        refreshProjects,
      }}
    >
      {children}
    </ProjectsContext.Provider>
  );
};
