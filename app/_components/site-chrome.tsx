import Image from "next/image";
import Link from "next/link";
import { cacheLife } from "next/cache";
import icon from "../icon.png";
import { site, socials } from "@/lib/site";
import { Analytics } from "./analytics";
import { LocalTime } from "./local-time";
import { ThemeToggle } from "./theme-toggle";

const nav = [
  { label: "sobre", href: "/#sobre" },
  { label: "projetos", href: "/#projetos" },
  { label: "stack", href: "/#stack" },
  { label: "contato", href: "/#contato" },
];

export function SiteHeader() {
  return (
    <header className="flex items-center justify-between gap-6 label">
      <Link href="/" aria-label={`${site.name}, início`} className="transition-opacity hover:opacity-70">
        <Image src={icon} alt="" width={32} height={32} priority className="size-8" />
      </Link>
      <div className="flex items-center gap-3 sm:gap-4">
        <nav aria-label="Principal">
          <ul className="flex gap-3 sm:gap-5">
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-foreground transition-colors">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <ThemeToggle className="-mr-1.5" />
      </div>
    </header>
  );
}

async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

export function SiteFooter() {
  return (
    <footer className="mt-28 border-t border-rule pt-6">
      <a
        href={`mailto:${site.email}`}
        className="text-2xl font-medium tracking-tight hover:opacity-70 transition-opacity"
      >
        [ Vamos conversar ]
      </a>

      <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <ul className="flex gap-4 text-sm">
          {socials.map((s) => (
            <li key={s.name}>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="link">
                {s.name} ↗
              </a>
            </li>
          ))}
        </ul>
        <p className="label">
          Luanda <LocalTime timeZone={site.timeZone} /> · © <CurrentYear /> {site.name}
        </p>
      </div>
    </footer>
  );
}

export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-160 px-6 py-10 sm:py-16">
      <SiteHeader />
      {children}
      <SiteFooter />
      <Analytics />
    </div>
  );
}
