"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import { THEME_STORAGE_KEY, type ThemeChoice } from "@/lib/theme";

const ORDER: ThemeChoice[] = ["auto", "light", "dark"];
const LABELS: Record<ThemeChoice, string> = {
  auto: "automático (segue o aparelho)",
  light: "claro",
  dark: "escuro",
};

function readChoice(): ThemeChoice {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return value === "light" || value === "dark" ? value : "auto";
  } catch {
    return "auto";
  }
}

function applyChoice(choice: ThemeChoice) {
  const root = document.documentElement;
  if (choice === "auto") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", choice);
}

const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  // Mudança feita noutra aba: aplica aqui também.
  const onStorage = (e: StorageEvent) => {
    if (e.key !== THEME_STORAGE_KEY && e.key !== null) return;
    applyChoice(readChoice());
    callback();
  };
  listeners.add(callback);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function setChoice(choice: ThemeChoice) {
  try {
    if (choice === "auto") localStorage.removeItem(THEME_STORAGE_KEY);
    else localStorage.setItem(THEME_STORAGE_KEY, choice);
  } catch {
    // localStorage indisponível (ex.: modo privado restrito): aplica só nesta visita.
  }
  applyChoice(choice);
  listeners.forEach((listener) => listener());
}

/** Alterna o tema: automático → claro → escuro. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  // No servidor não há localStorage: assume "auto" e corrige ao hidratar.
  const choice = useSyncExternalStore(subscribe, readChoice, () => "auto" as const);

  // Em dev, o Strict Mode remonta o <html> e apaga o data-theme do script inline.
  // Reaplica antes da pintura (em produção não muda nada).
  useLayoutEffect(() => {
    applyChoice(readChoice());
  }, []);

  const next = ORDER[(ORDER.indexOf(choice) + 1) % ORDER.length];

  return (
    <button
      type="button"
      onClick={() => setChoice(next)}
      aria-label={`Tema: ${LABELS[choice]}. Mudar para ${LABELS[next]}.`}
      title={`Tema: ${LABELS[choice]}`}
      className={`inline-flex size-7 items-center justify-center rounded-full text-muted transition-colors hover:bg-hover hover:text-foreground cursor-pointer ${className}`}
    >
      <ThemeIcon choice={choice} />
    </button>
  );
}

function ThemeIcon({ choice }: { choice: ThemeChoice }) {
  const common = {
    width: 16,
    height: 16,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  if (choice === "light") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
      </svg>
    );
  }

  if (choice === "dark") {
    return (
      <svg {...common}>
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </svg>
    );
  }

  // Automático: círculo meio preenchido.
  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" stroke="none" />
    </svg>
  );
}
