"use client";

import { useState, useTransition } from "react";
import { createClient } from "@/lib/supabase/client";
import { CV_FILE_NAME, STORAGE_BUCKET } from "@/lib/supabase/env";
import type { ActionResult } from "@/lib/types";
import { cvUploaded, deleteCv } from "../../actions";
import { ConfirmButton } from "../../_components/confirm-button";
import { Feedback } from "../../_components/ui";

export function CvManager({ cvUrl }: { cvUrl: string | null }) {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<ActionResult | null>(null);
  const [uploading, startUpload] = useTransition();
  const [deleting, startDelete] = useTransition();

  const handleUpload = () => {
    if (!file) return;
    setResult(null);
    startUpload(async () => {
      // Upload direto do browser (PDFs costumam passar de 1 MB).
      const { error } = await createClient()
        .storage.from(STORAGE_BUCKET)
        .upload(CV_FILE_NAME, file, { upsert: true, contentType: "application/pdf" });

      if (error) {
        setResult({ ok: false, error: `Erro ao fazer upload: ${error.message}` });
        return;
      }
      setFile(null);
      setResult(await cvUploaded());
    });
  };

  const handleDelete = () => {
    setResult(null);
    startDelete(async () => setResult(await deleteCv()));
  };

  return (
    <section className="rounded-lg border border-rule p-6">
      <p className="label">[ currículo ]</p>

      {cvUrl ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-y border-rule py-4">
          <div>
            <p className="font-mono text-sm">{CV_FILE_NAME}</p>
            <p className="label">arquivo publicado no site</p>
          </div>
          <div className="flex gap-2">
            <a href={cvUrl} target="_blank" rel="noopener noreferrer" className="btn">
              visualizar ↗
            </a>
            <ConfirmButton pending={deleting} question="Remover CV?" label="remover" onConfirm={handleDelete} />
          </div>
        </div>
      ) : (
        <p className="mt-4 rounded-lg border border-dashed border-rule px-6 py-6 text-center text-sm text-muted">
          Nenhum currículo enviado.
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <label className="btn">
          {file ? "trocar pdf" : "selecionar pdf"}
          <input
            type="file"
            accept="application/pdf,.pdf"
            className="sr-only"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </label>
        <button
          type="button"
          className="btn btn-solid"
          onClick={handleUpload}
          disabled={!file || uploading}
        >
          {uploading ? "enviando..." : "salvar currículo"}
        </button>
        {file && <span className="label">pronto para upload: {file.name}</span>}
      </div>

      <div className="mt-4">
        <Feedback result={result} />
      </div>
    </section>
  );
}
