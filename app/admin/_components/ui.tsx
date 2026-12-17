import type { ReactNode } from "react";

export function PageTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
      <h1 className="text-2xl font-medium tracking-tight">{title}</h1>
      {children}
    </div>
  );
}

export function Loading({ label = "carregando..." }: { label?: string }) {
  return <p className="label animate-pulse">{label}</p>;
}

export function Empty({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-lg border border-dashed border-rule px-6 py-10 text-center text-sm text-muted">
      {children}
    </p>
  );
}

export function Feedback({ result }: { result: { ok: boolean; message?: string; error?: string } | null }) {
  if (!result) return null;
  const text = result.ok ? result.message : result.error;
  if (!text) return null;
  return (
    <p aria-live="polite" className={`label ${result.ok ? "" : "text-danger"}`}>
      {text}
    </p>
  );
}
