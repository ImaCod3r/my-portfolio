"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { createClient } from "@/lib/supabase/client";
import { STORAGE_BUCKET } from "@/lib/supabase/env";
import type { ActionResult, Project } from "@/lib/types";
import { deleteProject, saveProject, type ProjectInput } from "../../actions";
import { ConfirmButton } from "../../_components/confirm-button";
import { Empty, Feedback, PageTitle } from "../../_components/ui";

const emptyProject: ProjectInput = {
  title: "",
  description: "",
  full_description: "",
  image: "",
  tags: [],
  github_url: "",
  live_url: "",
};

/** Converte a linha do banco (que pode ter nulls) em valores de formulário. */
function toInput(project: Project): ProjectInput {
  return {
    id: project.id,
    title: project.title ?? "",
    description: project.description ?? "",
    full_description: project.full_description ?? "",
    image: project.image ?? "",
    tags: project.tags ?? [],
    github_url: project.github_url ?? "",
    live_url: project.live_url ?? "",
  };
}

export function ProjectsManager({
  projects,
  loadError,
}: {
  projects: Project[];
  loadError?: string;
}) {
  const [editing, setEditing] = useState<ProjectInput | null>(null);
  const [result, setResult] = useState<ActionResult | null>(
    loadError ? { ok: false, error: `Erro ao carregar: ${loadError}` } : null,
  );
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [, startTransition] = useTransition();

  const handleDelete = (project: Project) => {
    setDeletingId(project.id);
    startTransition(async () => {
      const res = await deleteProject(project.id);
      setResult(res);
      setDeletingId(null);
      if (res.ok && editing?.id === project.id) setEditing(null);
    });
  };

  return (
    <>
      <PageTitle title="Projetos">
        {!editing && (
          <button
            type="button"
            className="btn btn-solid"
            onClick={() => {
              setResult(null);
              setEditing(emptyProject);
            }}
          >
            + novo projeto
          </button>
        )}
      </PageTitle>

      <div className="mb-6">
        <Feedback result={result} />
      </div>

      {editing && (
        <ProjectForm
          key={editing.id ?? "new"}
          initial={editing}
          onCancel={() => setEditing(null)}
          onSaved={(res) => {
            setResult(res);
            setEditing(null);
          }}
        />
      )}

      {projects.length === 0 ? (
        <Empty>Nenhum projeto encontrado. Adicione seu primeiro projeto!</Empty>
      ) : (
        <ul className="divide-y divide-rule border-y border-rule">
          {projects.map((project) => (
            <li key={project.id} className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center">
              <div className="flex min-w-0 flex-1 items-center gap-4">
                {project.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={project.image}
                    alt=""
                    className="size-12 shrink-0 rounded-md object-cover"
                  />
                ) : (
                  <div className="size-12 shrink-0 rounded-md bg-hover" />
                )}
                <div className="min-w-0">
                  <p className="truncate font-medium">{project.title}</p>
                  <p className="truncate text-sm text-muted">{project.description}</p>
                </div>
              </div>
              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    setResult(null);
                    setEditing(toInput(project));
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                >
                  editar
                </button>
                <ConfirmButton
                  pending={deletingId === project.id}
                  question="Excluir projeto e imagem?"
                  onConfirm={() => handleDelete(project)}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function ProjectForm({
  initial,
  onCancel,
  onSaved,
}: {
  initial: ProjectInput;
  onCancel: () => void;
  onSaved: (result: ActionResult) => void;
}) {
  const [project, setProject] = useState<ProjectInput>(initial);
  const [tagsText, setTagsText] = useState(initial.tags?.join(", ") ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const set = (key: keyof ProjectInput) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => setProject((p) => ({ ...p, [key]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      let image = project.image;

      // Upload direto do browser para o Storage (arquivos podem passar de 1 MB).
      if (file) {
        const ext = file.name.split(".").pop() || "jpg";
        const fileName = `${crypto.randomUUID()}.${ext}`;
        const storage = createClient().storage.from(STORAGE_BUCKET);
        const { error: uploadError } = await storage.upload(fileName, file, {
          contentType: file.type || undefined,
        });
        if (uploadError) {
          setError(`Erro ao fazer upload da imagem: ${uploadError.message}`);
          return;
        }
        image = storage.getPublicUrl(fileName).data.publicUrl;
      }

      const res = await saveProject({
        ...project,
        image,
        tags: tagsText.split(",").map((t) => t.trim()).filter(Boolean),
      });

      if (res.ok) onSaved(res);
      else setError(res.error);
    });
  };

  const imageSrc = previewUrl ?? project.image;

  return (
    <form onSubmit={handleSubmit} className="mb-12 rounded-lg border border-rule p-6 space-y-6">
      <p className="label">[ {initial.id ? "editar" : "novo"} projeto ]</p>

      <label className="block">
        <span className="label">título</span>
        <input className="field" value={project.title} onChange={set("title")} required />
      </label>

      <label className="block">
        <span className="label">descrição curta</span>
        <input className="field" value={project.description} onChange={set("description")} required />
      </label>

      <div>
        <span className="label">imagem</span>
        <div className="mt-2 flex items-center gap-4">
          {imageSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imageSrc} alt="Preview" className="h-20 w-32 rounded-md object-cover border border-rule" />
          ) : (
            <div className="h-20 w-32 rounded-md bg-hover" />
          )}
          <label className="btn">
            {file ? "trocar imagem" : "selecionar imagem"}
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </label>
        </div>
        {file && <p className="label mt-2">nova imagem: {file.name}</p>}
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <label className="block">
          <span className="label">github url</span>
          <input className="field" value={project.github_url} onChange={set("github_url")} />
        </label>
        <label className="block">
          <span className="label">live url</span>
          <input className="field" value={project.live_url} onChange={set("live_url")} />
        </label>
      </div>

      <label className="block">
        <span className="label">tags (separadas por vírgula)</span>
        <input className="field" value={tagsText} onChange={(e) => setTagsText(e.target.value)} />
      </label>

      <label className="block">
        <span className="label">descrição detalhada</span>
        <textarea
          rows={6}
          className="field resize-y"
          value={project.full_description}
          onChange={set("full_description")}
          required
        />
      </label>

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      <div className="flex gap-2">
        <button type="submit" className="btn btn-solid" disabled={pending}>
          {pending ? "salvando..." : "salvar"}
        </button>
        <button type="button" className="btn" onClick={onCancel} disabled={pending}>
          cancelar
        </button>
      </div>
    </form>
  );
}
