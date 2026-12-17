"use client";

import { useState, useTransition } from "react";
import { formatDate } from "@/lib/format";
import type { Message } from "@/lib/types";
import { deleteMessage } from "../../actions";
import { ConfirmButton } from "../../_components/confirm-button";
import { Empty } from "../../_components/ui";

export function MessagesList({ messages }: { messages: Message[] }) {
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  if (messages.length === 0) return <Empty>Nenhuma mensagem encontrada.</Empty>;

  const handleDelete = (id: number) => {
    setDeletingId(id);
    setError(null);
    startTransition(async () => {
      const res = await deleteMessage(id);
      setDeletingId(null);
      if (!res.ok) setError(res.error);
    });
  };

  return (
    <>
      {error && <p className="label mb-4 text-danger">{error}</p>}
      <ul className="divide-y divide-rule border-y border-rule">
        {messages.map((msg) => (
          <li key={msg.id} className="py-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="font-medium">{msg.name}</p>
                <a href={`mailto:${msg.email}`} className="link text-sm text-muted break-all">
                  {msg.email}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <span className="label">{formatDate(msg.created_at)}</span>
                <ConfirmButton
                  pending={deletingId === msg.id}
                  question="Excluir mensagem?"
                  onConfirm={() => handleDelete(msg.id)}
                />
              </div>
            </div>
            <p className="mt-4 whitespace-pre-wrap leading-relaxed">{msg.message}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
