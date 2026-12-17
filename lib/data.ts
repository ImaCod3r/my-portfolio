import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "./supabase/public";
import { CV_FILE_NAME, STORAGE_BUCKET, isSupabaseConfigured } from "./supabase/env";
import type { Project } from "./types";

/** Tags de cache invalidadas pelas Server Actions do admin. */
export const TAGS = {
  projects: "projects",
  project: (id: number) => `project:${id}`,
  cv: "cv",
} as const;

export async function getProjects(): Promise<Project[]> {
  "use cache";
  cacheTag(TAGS.projects);
  cacheLife("hours");

  if (!isSupabaseConfigured) return [];

  const { data, error } = await createPublicClient()
    .from("projects")
    .select("*")
    .order("id", { ascending: false });

  if (error) {
    console.error("Erro ao carregar projetos:", error.message);
    return [];
  }
  return (data ?? []) as Project[];
}

export async function getProject(id: number): Promise<Project | null> {
  "use cache";
  cacheTag(TAGS.projects, TAGS.project(id));
  cacheLife("hours");

  if (!isSupabaseConfigured || !Number.isInteger(id)) return null;

  const { data, error } = await createPublicClient()
    .from("projects")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Erro ao carregar projeto:", error.message);
    return null;
  }
  return data as Project | null;
}

/** URL pública do CV, ou null se não houver cv.pdf no bucket. */
export async function getCvUrl(): Promise<string | null> {
  "use cache";
  cacheTag(TAGS.cv);
  cacheLife("hours");

  if (!isSupabaseConfigured) return null;

  const storage = createPublicClient().storage.from(STORAGE_BUCKET);
  const { data, error } = await storage.list("", { search: CV_FILE_NAME });

  if (error) {
    console.error("Erro ao verificar CV:", error.message);
    return null;
  }

  const file = data?.find((f) => f.name === CV_FILE_NAME);
  if (!file) return null;

  const { data: urlData } = storage.getPublicUrl(CV_FILE_NAME);
  // Versiona pela data de atualização do arquivo, para furar o cache do CDN
  // sempre que um novo CV é enviado.
  const version = encodeURIComponent(file.updated_at ?? file.created_at ?? "");
  return version ? `${urlData.publicUrl}?v=${version}` : urlData.publicUrl;
}
