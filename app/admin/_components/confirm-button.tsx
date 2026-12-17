"use client";

import { useState } from "react";

/** Botão de exclusão com confirmação inline (substitui os modais da versão antiga). */
export function ConfirmButton({
  onConfirm,
  label = "excluir",
  question = "Excluir definitivamente?",
  pending = false,
}: {
  onConfirm: () => void;
  label?: string;
  question?: string;
  pending?: boolean;
}) {
  const [asking, setAsking] = useState(false);

  if (!asking) {
    return (
      <button type="button" className="btn btn-danger" onClick={() => setAsking(true)} disabled={pending}>
        {pending ? "excluindo..." : label}
      </button>
    );
  }

  return (
    <span className="inline-flex items-center gap-2">
      <span className="label text-danger">{question}</span>
      <button
        type="button"
        className="btn btn-danger"
        onClick={() => {
          setAsking(false);
          onConfirm();
        }}
      >
        sim
      </button>
      <button type="button" className="btn" onClick={() => setAsking(false)}>
        não
      </button>
    </span>
  );
}
