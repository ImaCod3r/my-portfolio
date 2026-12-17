import { sendGAEvent } from "@next/third-parties/google";

/** ID de medição do GA4 (G-XXXXXXX), definido em NEXT_PUBLIC_GA_ID. */
const RAW_GA_ID = process.env.NEXT_PUBLIC_GA_ID?.trim() ?? "";

// Valida o formato: o ID é injetado num <script> inline pelo componente do GA.
export const GA_ID = /^G-[A-Z0-9]+$/i.test(RAW_GA_ID) ? RAW_GA_ID : "";

/** Só mede em produção, para o `next dev` não contar visitas. */
export const analyticsEnabled = Boolean(GA_ID) && process.env.NODE_ENV === "production";

/**
 * Envia um evento ao GA4. Não faz nada se o GA estiver desligado.
 * Nomes recomendados: https://developers.google.com/analytics/devguides/collection/ga4/reference/events
 */
export function trackEvent(name: string, params?: Record<string, string | number | boolean>) {
  if (!analyticsEnabled || typeof window === "undefined") return;
  sendGAEvent("event", name, params ?? {});
}
