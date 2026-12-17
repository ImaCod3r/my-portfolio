import "server-only";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "./supabase/env";
import { createClient } from "./supabase/server";

/**
 * Verifica a sessão no servidor e devolve o cliente autenticado.
 * Chame em TODA Server Action e leitura do admin: o proxy é só uma
 * verificação otimista, não uma proteção de dados.
 */
export async function requireUser() {
  if (!isSupabaseConfigured) redirect("/admin/login");

  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/admin/login");
  }

  return { supabase, user };
}
