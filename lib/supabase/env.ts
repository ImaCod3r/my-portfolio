// Variáveis públicas do Supabase (equivalentes a VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY da versão antiga).
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);

export const STORAGE_BUCKET = "portfolio";
export const CV_FILE_NAME = "cv.pdf";
