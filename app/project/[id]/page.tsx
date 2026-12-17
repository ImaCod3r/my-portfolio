import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getProject } from "@/lib/data";
import { ProjectImage } from "../../_components/project-image";
import { PageShell } from "../../_components/site-chrome";

export async function generateMetadata({
  params,
}: PageProps<"/project/[id]">): Promise<Metadata> {
  const { id } = await params;
  const project = await getProject(Number(id));
  if (!project) return { title: "Projeto não encontrado" };
  return { title: project.title, description: project.description };
}

export default function ProjectPage({ params }: PageProps<"/project/[id]">) {
  return (
    <PageShell>
      <main className="pt-16 sm:pt-20">
        <Link href="/#projetos" className="label hover:text-foreground transition-colors">
          ← voltar
        </Link>
        {/* params é dado de requisição: fica dentro do Suspense para o resto
            da página entrar no static shell. */}
        <Suspense fallback={<ProjectSkeleton />}>
          <ProjectDetails params={params} />
        </Suspense>
      </main>
    </PageShell>
  );
}

async function ProjectDetails({ params }: Pick<PageProps<"/project/[id]">, "params">) {
  const { id } = await params;
  const project = await getProject(Number(id));
  if (!project) notFound();

  const tags = project.tags?.filter(Boolean) ?? [];

  return (
    <article className="fade-in">
      <header className="mt-8">
        <p className="label">[ projeto ]</p>
        <h1 className="mt-2 text-3xl font-medium tracking-tight">{project.title}</h1>
        <p className="mt-3 text-lg text-muted leading-relaxed">{project.description}</p>
      </header>

      <div className="relative mt-10 aspect-video overflow-hidden rounded-lg border border-rule">
        <ProjectImage
          src={project.image}
          alt={project.title}
          sizes="(min-width: 640px) 592px, 100vw"
          priority
        />
      </div>

      <dl className="mt-10 divide-y divide-rule border-y border-rule text-sm">
        {tags.length > 0 && (
          <div className="flex justify-between gap-6 py-2.5">
            <dt className="text-muted">Stack</dt>
            <dd className="text-right">{tags.join(", ")}</dd>
          </div>
        )}
        {project.live_url && (
          <div className="flex justify-between gap-6 py-2.5">
            <dt className="text-muted">Demo</dt>
            <dd>
              <a href={project.live_url} target="_blank" rel="noopener noreferrer" className="link">
                Ver online ↗
              </a>
            </dd>
          </div>
        )}
        {project.github_url && (
          <div className="flex justify-between gap-6 py-2.5">
            <dt className="text-muted">Código</dt>
            <dd>
              <a href={project.github_url} target="_blank" rel="noopener noreferrer" className="link">
                GitHub ↗
              </a>
            </dd>
          </div>
        )}
      </dl>

      <section className="mt-12">
        <h2 className="label">[ sobre o projeto ]</h2>
        <p className="mt-4 whitespace-pre-line leading-relaxed">{project.full_description}</p>
      </section>
    </article>
  );
}

function ProjectSkeleton() {
  return (
    <div aria-busy className="mt-8 animate-pulse space-y-4">
      <div className="h-3 w-16 rounded bg-hover" />
      <div className="h-8 w-2/3 rounded bg-hover" />
      <div className="h-4 w-full rounded bg-hover" />
      <div className="mt-10 aspect-video rounded-lg bg-hover" />
    </div>
  );
}
