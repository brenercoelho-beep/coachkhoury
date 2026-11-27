/*
 * Lista "Quero receber primeiro" da planilha gratuita: nada vai para o servidor. Nome e WhatsApp só entram na
 * mensagem pré-preenchida que a própria pessoa decide enviar ao Coach pelo WhatsApp. Funções puras, testáveis.
 */

export const WAITLIST_NAME_MAX = 80;

export type WaitlistField = "name" | "whatsapp";

export interface WaitlistData {
  name: string;
  /** Só dígitos, com DDD e sem o 55 (ex.: "62999998888"). */
  whatsapp: string;
}

export type WaitlistResult =
  | { ok: true; data: WaitlistData }
  | { ok: false; errors: Partial<Record<WaitlistField, string>> };

const NAME_ERROR = "Informe seu nome (pelo menos 2 letras).";
const WHATSAPP_ERROR = "Informe seu WhatsApp com DDD, ex.: (62) 99999-8888.";

/** Celular ou fixo brasileiro com DDD (10 ou 11 dígitos); aceita +55 na frente e qualquer pontuação. */
export function normalizeBrazilianPhone(value: string): string | null {
  let digits = value.replace(/\D/g, "");
  if ((digits.length === 12 || digits.length === 13) && digits.startsWith("55")) digits = digits.slice(2);
  if (digits.length !== 10 && digits.length !== 11) return null;
  // DDD não começa com 0; celular (11 dígitos) começa com 9 depois do DDD.
  if (digits[0] === "0" || (digits.length === 11 && digits[2] !== "9")) return null;
  return digits;
}

/** "62999998888" → "(62) 99999-8888"; "6233334444" → "(62) 3333-4444". */
export function formatBrazilianPhone(digits: string): string {
  const split = digits.length === 11 ? 7 : 6;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, split)}-${digits.slice(split)}`;
}

export function validateWaitlist(input: { name: string; whatsapp: string }): WaitlistResult {
  const name = input.name.replace(/\s+/g, " ").trim();
  const whatsapp = normalizeBrazilianPhone(input.whatsapp);
  const errors: Partial<Record<WaitlistField, string>> = {};
  if (name.length < 2 || name.length > WAITLIST_NAME_MAX || !/\p{L}/u.test(name)) errors.name = NAME_ERROR;
  if (!whatsapp) errors.whatsapp = WHATSAPP_ERROR;
  return whatsapp && !errors.name ? { ok: true, data: { name, whatsapp } } : { ok: false, errors };
}

/**
 * Texto do cliente com "{nome}" trocado pelo nome. O WhatsApp informado segue numa linha própria: quem envia de
 * outro aparelho (ex.: WhatsApp Web de outro número) continua identificável.
 */
export function buildWaitlistMessage(template: string, phoneLine: string, data: WaitlistData): string {
  return `${template.replace("{nome}", () => data.name)}\n${phoneLine.replace("{whatsapp}", () => formatBrazilianPhone(data.whatsapp))}`;
}
