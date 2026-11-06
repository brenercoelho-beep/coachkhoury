import { decodePolyline, limitPath, type LatLng } from "./route-geometry.ts";

/*
 * Contrato entre o configurador (navegador) e as rotas /api/places/* (servidor), mais a leitura das
 * respostas do Google. Funções puras, sem rede: testáveis com `node --test`.
 */

export interface PlaceSuggestion {
  placeId: string;
  name: string;
  address: string;
}

export interface RouteResult {
  distanceKm: number;
  /** Só existe quando o Google devolve a duração. */
  durationMinutes?: number;
  /** Trajeto real (polyline do Google decodificada e simplificada). Ausente ou inválida → sem linha na tela. */
  path?: LatLng[];
}

/** Limite de pontos enviados ao navegador: suficiente para a forma do trajeto, leve para animar. */
export const MAX_PATH_POINTS = 160;

/**
 * Motivos de falha devolvidos pelas rotas. A interface trata todos do mesmo jeito para quem visita
 * (segue sem distância, confirmada no atendimento); o código ajuda a diagnosticar.
 */
export type PlacesErrorCode =
  | "not-configured" // sem GOOGLE_MAPS_API_KEY no servidor
  | "origin-pending" // origem oficial (location.origin) não cadastrada — template ainda sem cliente
  | "invalid-request"
  | "forbidden"
  | "rate-limited"
  | "no-route"
  | "upstream"; // fornecedor (Nominatim ou Google) fora do ar, sem resposta, resposta inválida

/**
 * A busca automática (Google) só existe com a chave no servidor. Lido no build da página (que é estática):
 * ao configurar ou remover a chave, é preciso gerar o build/deploy de novo. Só o booleano sai do servidor.
 */
export function isPlacesEnabled(env: Record<string, string | undefined>): boolean {
  return Boolean(env.GOOGLE_MAPS_API_KEY?.trim());
}

/** Endereço para geocodificar (busca disparada pela pessoa): 5 a 200 caracteres, espaços normalizados. */
export function normalizeAddress(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const address = value.replace(/\s+/g, " ").trim();
  return address.length >= 5 && address.length <= 200 ? address : null;
}

export const QUERY_MIN = 3;
export const QUERY_MAX = 120;

export function normalizeQuery(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const query = value.replace(/\s+/g, " ").trim();
  return query.length >= QUERY_MIN && query.length <= QUERY_MAX ? query : null;
}

/** Ids de lugar do Google: letras, números, "_" e "-". O limite evita payloads abusivos. */
export function isPlaceId(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9_-]{10,512}$/.test(value);
}

/** Token de sessão do Autocomplete: UUID gerado no navegador (`crypto.randomUUID`). */
export function isSessionToken(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

const MAX_SUGGESTIONS = 5;

/** Lê `suggestions[].placePrediction` do Places Autocomplete (New); ignora itens incompletos. */
export function parseAutocompleteResponse(json: unknown): PlaceSuggestion[] {
  const suggestions = (json as { suggestions?: unknown } | null)?.suggestions;
  if (suggestions === undefined) return [];
  if (!Array.isArray(suggestions)) throw new Error("Resposta de autocomplete inválida");

  return suggestions
    .flatMap((item: unknown) => {
      const prediction = (item as { placePrediction?: Record<string, unknown> } | null)?.placePrediction;
      if (!prediction || !isPlaceId(prediction.placeId)) return [];
      const format = prediction.structuredFormat as
        | { mainText?: { text?: unknown }; secondaryText?: { text?: unknown } }
        | undefined;
      const name = format?.mainText?.text ?? (prediction.text as { text?: unknown } | undefined)?.text;
      const address = format?.secondaryText?.text;
      if (typeof name !== "string" || !name.trim()) return [];
      return [{ placeId: prediction.placeId, name: name.trim(), address: typeof address === "string" ? address.trim() : "" }];
    })
    .slice(0, MAX_SUGGESTIONS);
}

/**
 * Lê a primeira rota do Routes API (`distanceMeters`, `duration` como "1520s").
 * Sem rota → `null`. Distância ausente, negativa ou não numérica → erro (nunca uma distância inventada).
 */
export function parseRouteResponse(json: unknown): RouteResult | null {
  const routes = (json as { routes?: unknown } | null)?.routes;
  if (routes === undefined || (Array.isArray(routes) && routes.length === 0)) return null;
  if (!Array.isArray(routes)) throw new Error("Resposta de rota inválida");

  const route = routes[0] as { distanceMeters?: unknown; duration?: unknown; polyline?: { encodedPolyline?: unknown } };
  const meters = route.distanceMeters;
  if (typeof meters !== "number" || !Number.isFinite(meters) || meters < 0) {
    throw new Error("Distância inválida na resposta de rota");
  }

  const result: RouteResult = { distanceKm: Math.round(meters / 100) / 10 };
  const seconds = typeof route.duration === "string" ? Number(route.duration.replace(/s$/, "")) : NaN;
  if (Number.isFinite(seconds) && seconds >= 0) result.durationMinutes = Math.max(1, Math.round(seconds / 60));

  const encoded = route.polyline?.encodedPolyline;
  if (typeof encoded === "string" && encoded.length > 0 && encoded.length <= 100_000) {
    try {
      result.path = limitPath(decodePolyline(encoded), MAX_PATH_POINTS);
    } catch {
      // Polyline inválida: a distância continua valendo, só não há trajeto para desenhar.
    }
  }
  return result;
}

export function formatDistance(km: number): string {
  return `${new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(km)} km`;
}
