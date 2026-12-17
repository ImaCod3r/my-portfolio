"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/admin", label: "dashboard" },
  { href: "/admin/projects", label: "projetos" },
  { href: "/admin/links", label: "links" },
  { href: "/admin/messages", label: "mensagens" },
  { href: "/admin/settings", label: "configurações" },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Admin" className="mt-8 -mx-1 overflow-x-auto">
      <ul className="flex gap-1">
        {items.map((item) => {
          const active = pathname === item.href;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`block rounded-full px-3 py-1 font-mono text-[13px] transition-colors ${
                  active ? "bg-foreground text-background" : "text-muted hover:text-foreground"
                }`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
