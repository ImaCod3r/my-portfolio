import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "./env";

let browserClient: SupabaseClient | undefined;

/**
 * Cliente do browser. Partilha a sessão (cookies) com o servidor.
 * Usado apenas para uploads ao Storage, que podem passar de 1 MB
 * (limite padrão do corpo de uma Server Action).
 */
export function createClient() {
  browserClient ??= createBrowserClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  return browserClient;
}
