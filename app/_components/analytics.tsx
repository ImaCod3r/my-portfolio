import { GoogleAnalytics } from "@next/third-parties/google";
import { GA_ID, analyticsEnabled } from "@/lib/analytics";

/**
 * Google Analytics 4. Usado só nas páginas públicas (não no /admin), para as
 * visitas do próprio dono ao painel não entrarem nas estatísticas.
 * As navegações entre páginas são medidas automaticamente pelo GA
 * ("Medição otimizada" → "Mudanças de página baseadas em eventos do histórico").
 */
export function Analytics() {
  if (!analyticsEnabled) return null;
  return <GoogleAnalytics gaId={GA_ID} />;
}
