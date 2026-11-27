import { formatBrazilianPhone, validateWaitlist, type WaitlistData } from "./waitlist.ts";

/*
 * Planilhas gratuitas: nome e WhatsApp liberam os downloads e ficam só no navegador (sessionStorage, para não pedir de
 * novo na mesma visita). Nada vai para o servidor; o nome só sai do aparelho se a pessoa enviar a mensagem no WhatsApp.
 */

const STORAGE_KEY = "coach-khoury:material-gratuito";

/**
 * "{nome}" e "{planilha}" trocados na mensagem do WhatsApp. O WhatsApp informado segue numa linha própria: quem envia
 * de outro aparelho continua identificável (mesmo formato da lista de espera).
 */
export function buildDownloadMessage(template: string, phoneLine: string, data: WaitlistData, planilhaTitle: string): string {
  // Replacer em função: um nome com "$&" não vira padrão especial do replace.
  const message = template.replace("{nome}", () => data.name).replace("{planilha}", () => planilhaTitle);
  return `${message}\n${phoneLine.replace("{whatsapp}", () => formatBrazilianPhone(data.whatsapp))}`;
}

export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? "";
}

/** Dado guardado → nome e WhatsApp válidos, ou null (ausente, corrompido ou editado à mão). */
export function parseStoredLead(raw: string | null): WaitlistData | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null) return null;
    const { name, whatsapp } = value as Record<string, unknown>;
    if (typeof name !== "string" || typeof whatsapp !== "string") return null;
    const result = validateWaitlist({ name, whatsapp });
    return result.ok ? result.data : null;
  } catch {
    return null;
  }
}

/*
 * Leitura reativa (useSyncExternalStore). Cópia em memória: com o sessionStorage bloqueado (aba anônima, cookies
 * desativados), a liberação ainda vale até recarregar a página.
 */
let memoryRaw: string | null = null;
const listeners = new Set<() => void>();

export function subscribeStoredLead(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function readStoredLead(): string | null {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) ?? memoryRaw;
  } catch {
    return memoryRaw;
  }
}

export function saveStoredLead(data: WaitlistData | null): void {
  memoryRaw = data ? JSON.stringify(data) : null;
  try {
    if (memoryRaw) window.sessionStorage.setItem(STORAGE_KEY, memoryRaw);
    else window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Armazenamento indisponível: segue só com a cópia em memória.
  }
  listeners.forEach((listener) => listener());
}
