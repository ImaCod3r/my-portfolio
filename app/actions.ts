"use server";

import { createPublicClient } from "@/lib/supabase/public";

export type ContactState = {
  status: "idle" | "success" | "error";
  error?: string;
  fields?: { name: string; email: string; message: string };
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Formulário de contato: grava na tabela `messages` (como na versão antiga). */
export async function sendMessage(
  _prev: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const fields = {
    name: String(formData.get("name") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    message: String(formData.get("message") ?? "").trim(),
  };

  if (!fields.name || !fields.email || !fields.message) {
    return { status: "error", error: "Preencha todos os campos.", fields };
  }
  if (!EMAIL_RE.test(fields.email)) {
    return { status: "error", error: "Email inválido.", fields };
  }
  if (fields.name.length > 120 || fields.email.length > 200 || fields.message.length > 5000) {
    return { status: "error", error: "Mensagem demasiado longa.", fields };
  }

  const { error } = await createPublicClient().from("messages").insert([fields]);

  if (error) {
    console.error("Erro ao enviar mensagem:", error.message);
    return { status: "error", error: "Erro ao enviar. Tente novamente.", fields };
  }

  return { status: "success" };
}
