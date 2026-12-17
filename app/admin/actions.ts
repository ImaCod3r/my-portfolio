"use server";

import { redirect } from "next/navigation";
import { refresh, updateTag } from "next/cache";
import { requireUser } from "@/lib/auth";
import { TAGS } from "@/lib/data";
import { isHttpUrl, normalizeUrl } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { CV_FILE_NAME, STORAGE_BUCKET, isSupabaseConfigured } from "@/lib/supabase/env";
import type { ActionResult, LinkRecord, Project } from "@/lib/types";

/* ---------------- Autenticação ---------------- */

export type LoginState = { error?: string; email?: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!isSupabaseConfigured) {
    return { email, error: "Supabase não configurado: defina as variáveis em .env.local." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return {
      email,
      error:
        error.message === "Invalid login credentials"
          ? "Credenciais inválidas. Verifique seu email e senha."
          : error.message,
    };
  }

  redirect("/admin");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

/* ---------------- Storage ---------------- */

/** Caminho no bucket a partir da URL pública; null se não for do nosso bucket. */
function storagePathFromUrl(url: string) {
  const marker = `/storage/v1/object/public/${STORAGE_BUCKET}/`;
  const index = url.indexOf(marker);
  if (index === -1) return null;
  const path = decodeURIComponent(url.slice(index + marker.length).split("?")[0]);
  // Nunca apagar o CV por esta via.
  return path && path !== CV_FILE_NAME ? path : null;
}

async function removeStorageFile(
  supabase: Awaited<ReturnType<typeof requireUser>>["supabase"],
  url: string | null | undefined,
) {
  const path = url ? storagePathFromUrl(url) : null;
  if (!path) return;
  const { error } = await supabase.storage.from(STORAGE_BUCKET).remove([path]);
  if (error) console.error("Erro ao remover arquivo:", error.message);
}

/* ---------------- Projetos ---------------- */

export type ProjectInput = Omit<Project, "id"> & { id?: number };

export async function saveProject(input: ProjectInput): Promise<ActionResult> {
  const { supabase } = await requireUser();

  const data = {
    title: input.title?.trim() ?? "",
    description: input.description?.trim() ?? "",
    full_description: input.full_description?.trim() ?? "",
    image: input.image?.trim() ?? "",
    github_url: normalizeUrl(input.github_url ?? ""),
    live_url: normalizeUrl(input.live_url ?? ""),
    tags: (input.tags ?? []).map((t) => String(t).trim()).filter(Boolean),
  };

  if (!data.title || !data.description || !data.full_description) {
    return { ok: false, error: "Título e descrições são obrigatórios." };
  }
  for (const [label, url] of [
    ["GitHub URL", data.github_url],
    ["Live URL", data.live_url],
    ["Imagem", data.image],
  ] as const) {
    if (url && !isHttpUrl(url)) return { ok: false, error: `${label} inválida.` };
  }

  // Imagem anterior (lida do banco, não do cliente).
  let previousImage: string | null = null;
  if (input.id) {
    const { data: existing } = await supabase
      .from("projects")
      .select("image")
      .eq("id", input.id)
      .maybeSingle();
    previousImage = existing?.image ?? null;
  }

  const { error } = input.id
    ? await supabase.from("projects").update(data).eq("id", input.id)
    : await supabase.from("projects").insert([data]);

  if (error) {
    // Descarta a imagem recém-enviada que ficou órfã.
    if (data.image && data.image !== previousImage) await removeStorageFile(supabase, data.image);
    return {
      ok: false,
      error: `Erro ao ${input.id ? "atualizar" : "criar"} projeto: ${error.message}`,
    };
  }

  if (previousImage && previousImage !== data.image) {
    await removeStorageFile(supabase, previousImage);
  }

  updateTag(TAGS.projects);
  if (input.id) updateTag(TAGS.project(input.id));
  return { ok: true, message: input.id ? "Projeto atualizado." : "Projeto criado." };
}

export async function deleteProject(id: number): Promise<ActionResult> {
  const { supabase } = await requireUser();

  const { data: existing } = await supabase
    .from("projects")
    .select("image")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) return { ok: false, error: `Erro ao excluir projeto: ${error.message}` };

  await removeStorageFile(supabase, existing?.image);

  updateTag(TAGS.projects);
  updateTag(TAGS.project(id));
  return { ok: true, message: "Projeto excluído." };
}

/* ---------------- Links ---------------- */

export async function createLink(
  rawUrl: string,
): Promise<{ ok: true; link: LinkRecord } | { ok: false; error: string }> {
  const { supabase } = await requireUser();

  const url = normalizeUrl(rawUrl);
  if (!url || !isHttpUrl(url)) {
    return { ok: false, error: "Insira uma URL válida antes de encurtar." };
  }

  const { data, error } = await supabase
    .from("links")
    .insert([{ url }])
    .select("id, url, created_at")
    .single();

  if (error || !data) {
    return {
      ok: false,
      error: `Não foi possível gerar o link: ${error?.message ?? "erro desconhecido"}`,
    };
  }

  refresh();
  return { ok: true, link: data as LinkRecord };
}

export async function deleteLink(id: string): Promise<ActionResult> {
  const { supabase } = await requireUser();

  const { error } = await supabase.from("links").delete().eq("id", id);
  if (error) return { ok: false, error: `Erro ao excluir link: ${error.message}` };

  refresh();
  return { ok: true, message: "Link excluído." };
}

/* ---------------- Mensagens ---------------- */

export async function deleteMessage(id: number): Promise<ActionResult> {
  const { supabase } = await requireUser();

  const { error } = await supabase.from("messages").delete().eq("id", id);
  if (error) return { ok: false, error: `Erro ao excluir mensagem: ${error.message}` };

  refresh();
  return { ok: true };
}

/* ---------------- CV ---------------- */

/** Chamado pelo cliente depois de enviar o PDF direto ao Storage. */
export async function cvUploaded(): Promise<ActionResult> {
  await requireUser();
  updateTag(TAGS.cv);
  return { ok: true, message: "CV atualizado com sucesso." };
}

export async function deleteCv(): Promise<ActionResult> {
  const { supabase } = await requireUser();

  const { error } = await supabase.storage.from(STORAGE_BUCKET).remove([CV_FILE_NAME]);
  if (error) return { ok: false, error: `Erro ao remover: ${error.message}` };

  updateTag(TAGS.cv);
  return { ok: true, message: "CV removido." };
}
