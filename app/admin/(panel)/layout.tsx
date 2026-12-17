import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { logout } from "../actions";
import { AdminNav } from "../_components/admin-nav";
import { ThemeToggle } from "../../_components/theme-toggle";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-10">
      <header className="flex flex-wrap items-center justify-between gap-4 label">
        <Link href="/admin" className="text-foreground font-medium">
          [ admin ]
        </Link>
        <div className="flex items-center gap-4">
          {/* Lê a sessão (cookies): fica no Suspense para o resto do layout ser estático. */}
          <Suspense fallback={null}>
            <CurrentUser />
          </Suspense>
          <Link href="/" target="_blank" className="hover:text-foreground transition-colors">
            ver site ↗
          </Link>
          <form action={logout}>
            <button type="submit" className="hover:text-danger transition-colors cursor-pointer">
              sair
            </button>
          </form>
          <ThemeToggle className="-mr-1.5" />
        </div>
      </header>

      <AdminNav />

      <main className="mt-12">{children}</main>
    </div>
  );
}

async function CurrentUser() {
  const { user } = await requireUser();
  return <span className="hidden sm:inline">{user.email}</span>;
}
