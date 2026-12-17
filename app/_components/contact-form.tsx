"use client";

import { useActionState } from "react";
import { trackEvent } from "@/lib/analytics";
import { sendMessage, type ContactState } from "../actions";

const initialState: ContactState = { status: "idle" };

async function submit(prev: ContactState, formData: FormData) {
  const result = await sendMessage(prev, formData);
  // Evento recomendado do GA4 para contatos; só conta envios confirmados.
  if (result.status === "success") trackEvent("generate_lead", { form: "contato" });
  return result;
}

export function ContactForm() {
  const [state, action, pending] = useActionState(submit, initialState);

  return (
    <form action={action} className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <label className="block">
          <span className="label">nome</span>
          <input
            name="name"
            required
            maxLength={120}
            autoComplete="name"
            defaultValue={state.fields?.name}
            placeholder="Seu nome"
            className="field"
          />
        </label>
        <label className="block">
          <span className="label">email</span>
          <input
            name="email"
            type="email"
            required
            maxLength={200}
            autoComplete="email"
            defaultValue={state.fields?.email}
            placeholder="seu@email.com"
            className="field"
          />
        </label>
      </div>
      <label className="block">
        <span className="label">mensagem</span>
        <textarea
          name="message"
          required
          rows={4}
          maxLength={5000}
          defaultValue={state.fields?.message}
          placeholder="Conte-me sobre seu projeto..."
          className="field resize-none"
        />
      </label>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className="btn btn-solid">
          {pending ? "Enviando..." : "Enviar mensagem"} <span aria-hidden>→</span>
        </button>
        <p aria-live="polite" className="label">
          {state.status === "success" && "Mensagem enviada com sucesso."}
          {state.status === "error" && <span className="text-danger">{state.error}</span>}
        </p>
      </div>
    </form>
  );
}
