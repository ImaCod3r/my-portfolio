import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-6 py-24">
      <p className="label">[ admin ]</p>
      <h1 className="mt-2 text-2xl font-medium tracking-tight">Entrar</h1>
      <div className="mt-10">
        <LoginForm />
      </div>
      <Link href="/" className="label mt-16 hover:text-foreground transition-colors">
        ← voltar ao site
      </Link>
    </main>
  );
}
