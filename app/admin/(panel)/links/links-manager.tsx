"use client";

import { useState, useTransition } from "react";
import { displayUrl, formatDate } from "@/lib/format";
import { SHORT_DOMAIN } from "@/lib/site";
import type { LinkRecord } from "@/lib/types";
import { createLink, deleteLink } from "../../actions";
import { ConfirmButton } from "../../_components/confirm-button";
import { Empty, PageTitle } from "../../_components/ui";

const shortUrl = (id: string) => `https://${SHORT_DOMAIN}/${id}`;
const shortLabel = (id: string) => `${SHORT_DOMAIN}/${id}`;

export function LinksManager({ links, loadError }: { links: LinkRecord[]; loadError?: string }) {
  const [sourceUrl, setSourceUrl] = useState("");
  const [created, setCreated] = useState<LinkRecord | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; error?: boolean } | null>(
    loadError ? { text: `Erro ao carregar links: ${loadError}`, error: true } : null,
  );
  const [saving, startSaving] = useTransition();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [, startDeleting] = useTransition();

  const handleShorten = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    startSaving(async () => {
      const res = await createLink(sourceUrl);
      if (!res.ok) {
        setFeedback({ text: res.error, error: true });
        return;
      }
      setCreated(res.link);
      setSourceUrl("");
      setFeedback({ text: `Link criado: ${shortLabel(res.link.id)}` });
    });
  };

  const handleCopy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setFeedback({ text: "Link copiado para a área de transferência." });
    } catch {
      setFeedback({ text: "Não foi possível copiar o link automaticamente.", error: true });
    }
  };

  const handleShare = async (value: string) => {
    if (!navigator.share) return handleCopy(value);
    try {
      await navigator.share({ title: "Link encurtado", url: value });
    } catch {
      // Compartilhamento cancelado pelo usuário.
    }
  };

  const handleDelete = (link: LinkRecord) => {
    setDeletingId(link.id);
    startDeleting(async () => {
      const res = await deleteLink(link.id);
      setDeletingId(null);
      if (!res.ok) return setFeedback({ text: res.error, error: true });
      if (created?.id === link.id) setCreated(null);
      setFeedback({ text: "Link excluído." });
    });
  };

  return (
    <>
      <PageTitle title="Links" />
      <p className="-mt-6 mb-10 text-sm text-muted">
        Crie URLs curtas no formato {SHORT_DOMAIN}/&lt;id&gt; e compartilhe com um clique.
      </p>

      <form onSubmit={handleShorten} className="flex flex-col gap-4 sm:flex-row sm:items-end">
        <label className="block flex-1">
          <span className="label">url original</span>
          <input
            value={sourceUrl}
            onChange={(e) => setSourceUrl(e.target.value)}
            placeholder="https://exemplo.com/minha-pagina"
            className="field"
            required
          />
        </label>
        <button type="submit" className="btn btn-solid self-start sm:self-auto" disabled={saving}>
          {saving ? "encurtando..." : "encurtar"}
        </button>
      </form>

      {feedback && (
        <p aria-live="polite" className={`label mt-4 ${feedback.error ? "text-danger" : ""}`}>
          {feedback.text}
        </p>
      )}

      {created && (
        <div className="mt-6 rounded-lg border border-rule p-5">
          <p className="label">[ url final ]</p>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <a
              href={shortUrl(created.id)}
              target="_blank"
              rel="noreferrer"
              className="link break-all font-mono"
            >
              {shortLabel(created.id)}
            </a>
            <div className="flex gap-2">
              <button type="button" className="btn" onClick={() => handleCopy(shortUrl(created.id))}>
                copiar
              </button>
              <button
                type="button"
                className="btn btn-solid"
                onClick={() => handleShare(shortUrl(created.id))}
              >
                compartilhar
              </button>
            </div>
          </div>
          <p title={created.url} className="mt-3 truncate text-sm text-muted">
            → {displayUrl(created.url)}
          </p>
        </div>
      )}

      <div className="mt-14 mb-4 flex items-baseline justify-between">
        <h2 className="label">[ últimos 10 links ]</h2>
      </div>

      {links.length === 0 ? (
        <Empty>Nenhum link encontrado ainda.</Empty>
      ) : (
        <ul className="divide-y divide-rule border-y border-rule">
          {links.map((link) => (
            <li key={link.id} className="py-4">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <a
                    href={shortUrl(link.id)}
                    target="_blank"
                    rel="noreferrer"
                    className="link break-all font-mono text-sm"
                  >
                    {shortLabel(link.id)}
                  </a>
                  <p title={link.url} className="mt-1 truncate text-sm text-muted">
                    {displayUrl(link.url)}
                  </p>
                </div>
                <span className="label shrink-0">{formatDate(link.created_at, true)}</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className="btn" onClick={() => handleCopy(shortUrl(link.id))}>
                  copiar
                </button>
                <button type="button" className="btn" onClick={() => handleShare(shortUrl(link.id))}>
                  compartilhar
                </button>
                <a href={link.url} target="_blank" rel="noreferrer" className="btn">
                  abrir origem ↗
                </a>
                <ConfirmButton
                  pending={deletingId === link.id}
                  question="Excluir este link?"
                  onConfirm={() => handleDelete(link)}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
