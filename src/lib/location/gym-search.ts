import Fuse from "fuse.js";

/*
 * Busca de academias 100% local (no navegador), sobre a base gerada por `npm run academias` (src/data/academias.json).
 * Ignora acento, maiúsculas e pequenos erros de digitação ("blufit", "goiania"). Nada sai do aparelho.
 */

export interface Gym {
  id: string;
  nome: string;
  bairro: string;
  cidade: string;
  lat: number;
  lng: number;
  fonte: string;
  /** Distância de carro da origem (km, 1 casa decimal); `null` = ainda não calculada. */
  distanciaKm: number | null;
}

export const MAX_GYM_RESULTS = 5;

// 0 = só exato, 1 = qualquer coisa. 0,35 aceita 1–2 letras trocadas num nome curto sem trazer nomes sem relação.
const THRESHOLD = 0.35;

export function createGymSearch(gyms: Gym[]) {
  const fuse = new Fuse(gyms, {
    keys: [
      { name: "nome", weight: 3 },
      { name: "bairro", weight: 1 },
      { name: "cidade", weight: 0.5 },
    ],
    threshold: THRESHOLD,
    ignoreDiacritics: true,
    // O termo pode estar em qualquer parte do nome ("fit" em "Academia Thor Fitness").
    ignoreLocation: true,
    minMatchCharLength: 2,
  });

  return (query: string, max = MAX_GYM_RESULTS): Gym[] => {
    const term = query.replace(/\s+/g, " ").trim();
    if (term.length < 2) return [];
    return fuse.search(term, { limit: max }).map((result) => result.item);
  };
}

/** "Setor Marista · Goiânia" (só as partes conhecidas). */
export function gymAddress(gym: Pick<Gym, "bairro" | "cidade">): string {
  return [gym.bairro, gym.cidade].filter(Boolean).join(" · ");
}

/** Lê a base (JSON gerado pelo script), descartando itens incompletos em vez de quebrar a busca. */
export function parseGymBase(json: unknown): Gym[] {
  const list = (json as { academias?: unknown } | null)?.academias;
  if (!Array.isArray(list)) return [];
  return list.filter((item): item is Gym => {
    const gym = item as Partial<Gym> | null;
    return (
      typeof gym?.id === "string" &&
      typeof gym.nome === "string" &&
      typeof gym.cidade === "string" &&
      typeof gym.lat === "number" &&
      typeof gym.lng === "number" &&
      (gym.distanciaKm === null || (typeof gym.distanciaKm === "number" && Number.isFinite(gym.distanciaKm) && gym.distanciaKm >= 0))
    );
  });
}
