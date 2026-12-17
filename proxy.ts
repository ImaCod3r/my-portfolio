import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { updateSession } from "@/lib/supabase/proxy";

const LOGIN_PATH = "/admin/login";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Sem variáveis do Supabase: manda para o login, que mostra o aviso.
  if (!isSupabaseConfigured) {
    return pathname === LOGIN_PATH
      ? NextResponse.next()
      : NextResponse.redirect(new URL(LOGIN_PATH, request.url));
  }

  const { response, user } = await updateSession(request);

  const redirectTo = (path: string) => {
    const redirect = NextResponse.redirect(new URL(path, request.url));
    // Mantém os cookies de sessão renovados no redirect.
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  };

  // Verificação otimista: as Server Actions e leituras revalidam a sessão.
  if (!user && pathname !== LOGIN_PATH) return redirectTo(LOGIN_PATH);
  if (user && pathname === LOGIN_PATH) return redirectTo("/admin");

  return response;
}

export const config = {
  // Só o painel precisa de sessão; as páginas públicas ficam estáticas.
  matcher: ["/admin", "/admin/:path*"],
};