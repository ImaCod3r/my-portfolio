import { site } from "./site";

/** Formatação de datas com fuso fixo, para servidor e cliente darem o mesmo resultado. */
export function formatDate(iso: string, withTime = false) {
  return new Intl.DateTimeFormat("pt-PT", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(withTime && { hour: "2-digit", minute: "2-digit" }),
    timeZone: site.timeZone,
  }).format(new Date(iso));
}

/** Aceita "exemplo.com" e devolve "https://exemplo.com"; "" se vazio. */
export function normalizeUrl(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

/**
 * Versão curta de uma URL para exibição: sem protocolo, "www." ou query,
 * cortada com "…". Ex.: "github.com/imaCod3r/projeto-com-nome…"
 */
export function displayUrl(value: string, max = 40) {
  let text = value;
  try {
    const { hostname, pathname } = new URL(value);
    text = hostname.replace(/^www\./, "") + (pathname === "/" ? "" : pathname);
  } catch {
    // Não é uma URL válida: mostra o texto tal como está.
  }
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

/** true se for uma URL http(s) válida. */
export function isHttpUrl(value: string) {
  try {
    const { protocol } = new URL(value);
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
}
