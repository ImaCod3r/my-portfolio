import Image from "next/image";
import Link from "next/link";
import { getCvUrl, getProjects } from "@/lib/data";
import { about, site, socials, stack } from "@/lib/site";
import { ContactForm } from "./_components/contact-form";
import { ExpandableList } from "./_components/expandable-list";
import { ProjectImage } from "./_components/project-image";
import { Section } from "./_components/section";
import { PageShell } from "./_components/site-chrome";
import photo from "@/public/edson.jpg";

export default function Home() {
  return (
    <PageShell>
      <main>
        <Intro />
        <About />
        <Projects />
        <Stack />
        <Contact />
      </main>
    </PageShell>
  );
}

/* ---------- Início ---------- */

async function Intro() {
  const cvUrl = await getCvUrl();

  return (
    <section id="inicio" className="pt-20 sm:pt-28 fade-in">
      <Image
        src={photo}
        alt={site.name}
        width={128}
        height={128}
        priority
        placeholder="blur"
        className="size-32 rounded-2xl object-cover"
      />
      <h1 className="mt-6 text-3xl font-medium tracking-tight">{site.name}</h1>
      <p className="label mt-2">[ full stack developer @ luanda ]</p>

      <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">{site.tagline}</p>

      <ul className="mt-6 flex gap-4 text-sm">
        {socials.map((s) => (
          <li key={s.name}>
            <a href={s.url} target="_blank" rel="noopener noreferrer" className="link">
              {s.name} ↗
            </a>
          </li>
        ))}
      </ul>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="#projetos" className="btn btn-solid">
          Ver projetos <span aria-hidden>↓</span>
        </Link>
        {cvUrl && (
          <a href={cvUrl} target="_blank" rel="noopener noreferrer" className="btn">
            Baixar CV <span aria-hidden>↗</span>
          </a>
        )}
      </div>
    </section>
  );
}

/* ---------- Sobre ---------- */

function About() {
  const rows = [
    ["Função", site.role],
    ["Idade", `${about.age} anos`],
    ["Local", about.city],
    ["Experiência", `${about.years} anos`],
    ["Foco", about.focus.join(", ")],
  ];

  return (
    <Section id="sobre" label="sobre">
      <p className="max-w-lg leading-relaxed">
        Sou {site.name}, desenvolvedor full stack em {about.city}. Há {about.years} anos
        construo produtos web de ponta a ponta, da interface ao servidor, com foco em
        código limpo e experiências simples de usar.
      </p>

      <dl className="mt-8 divide-y divide-rule border-y border-rule text-sm">
        {rows.map(([term, value]) => (
          <div key={term} className="flex justify-between gap-6 py-2.5">
            <dt className="text-muted">{term}</dt>
            <dd className="text-right">{value}</dd>
          </div>
        ))}
      </dl>

      <p className="label mt-6">&gt; &quot;{about.passion}&quot;</p>
    </Section>
  );
}

/* ---------- Projetos ---------- */

async function Projects() {
  const projects = await getProjects();

  return (
    <Section
      id="projetos"
      label="projetos"
      aside={projects.length > 0 ? String(projects.length).padStart(2, "0") : undefined}
    >
      {projects.length === 0 ? (
        <p className="text-muted">Nenhum projeto encontrado no momento.</p>
      ) : (
        <ExpandableList
          initial={3}
          moreLabel="ver todos os projetos"
          eventName="ver_todos_projetos"
          className="space-y-1"
        >
          {projects.map((project) => (
            <Link
              key={project.id}
              href={`/project/${project.id}`}
              className="row group flex items-start gap-4"
            >
              <div className="relative size-14 shrink-0 overflow-hidden rounded-md">
                <ProjectImage
                  src={project.image}
                  alt=""
                  sizes="56px"
                  className="grayscale transition duration-300 group-hover:grayscale-0"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-medium">{project.title}</h3>
                  <span className="label hidden shrink-0 sm:inline">
                    {project.tags?.filter(Boolean).slice(0, 3).join(" · ")}
                  </span>
                </div>
                <p className="mt-0.5 line-clamp-2 text-sm text-muted">{project.description}</p>
              </div>
              <span
                aria-hidden
                className="self-center text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
              >
                →
              </span>
            </Link>
          ))}
        </ExpandableList>
      )}
    </Section>
  );
}

/* ---------- Stack ---------- */

function Stack() {
  return (
    <Section id="stack" label="stack">
      <ul className="grid grid-cols-2 gap-y-3 sm:grid-cols-3">
        {stack.map((tech, i) => (
          <li key={tech} className="flex items-baseline gap-3">
            <span className="label">{String(i + 1).padStart(2, "0")}</span>
            {tech}
          </li>
        ))}
      </ul>
    </Section>
  );
}

/* ---------- Contato ---------- */

function Contact() {
  return (
    <Section id="contato" label="contato">
      <h3 className="text-2xl font-medium tracking-tight">Vamos criar algo juntos?</h3>
      <p className="mt-3 max-w-lg text-muted leading-relaxed">
        Se você tem um projeto em mente, uma ideia de negócio ou apenas quer conversar
        sobre tecnologia, fique à vontade para entrar em contato.
      </p>

      <dl className="mt-8 grid gap-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="label">email</dt>
          <dd>
            <a href={`mailto:${site.email}`} className="link">
              {site.email}
            </a>
          </dd>
        </div>
        <div>
          <dt className="label">localização</dt>
          <dd>{site.location}</dd>
        </div>
      </dl>

      <div className="mt-12">
        <ContactForm />
      </div>
    </Section>
  );
}
