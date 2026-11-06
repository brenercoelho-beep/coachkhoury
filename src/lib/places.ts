/*
 * Utilitários de texto do configurador (busca de academia e distância). Funções puras, testáveis com `node --test`.
 * A antiga integração com o Google (rotas /api/places/*) foi retirada em 2026-11-06: o site é estático.
 */

export const QUERY_MIN = 3;
export const QUERY_MAX = 120;

/** Nome buscado: 3 a 120 caracteres, espaços normalizados; inválido → `null`. */
export function normalizeQuery(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const query = value.replace(/\s+/g, " ").trim();
  return query.length >= QUERY_MIN && query.length <= QUERY_MAX ? query : null;
}

export function formatDistance(km: number): string {
  return `${new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(km)} km`;
}
