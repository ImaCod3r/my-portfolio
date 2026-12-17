import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { Loading, PageTitle } from "../_components/ui";

export default function DashboardPage() {
  return (
    <>
      <PageTitle title="Visão geral" />
      <Suspense fallback={<Loading />}>
        <Stats />
      </Suspense>
    </>
  );
}

async function Stats() {
  const { supabase } = await requireUser();

  const [projects, messages, links] = await Promise.all([
    supabase.from("projects").select("*", { count: "exact", head: true }),
    supabase.from("messages").select("*", { count: "exact", head: true }),
    supabase.from("links").select("*", { count: "exact", head: true }),
  ]);

  const stats = [
    { label: "projetos", value: projects.count ?? 0, href: "/admin/projects" },
    { label: "mensagens recebidas", value: messages.count ?? 0, href: "/admin/messages" },
    { label: "links encurtados", value: links.count ?? 0, href: "/admin/links" },
  ];

  return (
    <ul className="grid gap-px overflow-hidden rounded-lg border border-rule bg-rule sm:grid-cols-3">
      {stats.map((s) => (
        <li key={s.label} className="bg-background">
          <Link href={s.href} className="block p-6 transition-colors hover:bg-hover">
            <p className="label">{s.label}</p>
            <p className="mt-3 text-4xl font-medium tracking-tight tabular-nums">{s.value}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
