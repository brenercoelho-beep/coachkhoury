const MIN_DIGITS = 10;
const MAX_DIGITS = 15; // limite do padrão E.164

/** Monta um link `https://wa.me/<número>?text=<mensagem>` a partir de um número com DDI e DDD. */
export function buildWhatsAppUrl(phone: string, message?: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < MIN_DIGITS || digits.length > MAX_DIGITS) {
    throw new Error(`Número de WhatsApp inválido ("${phone}"): use DDI + DDD + número.`);
  }
  const base = `https://wa.me/${digits}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/**
 * Abre o link do WhatsApp numa aba nova, sem dar à aba acesso a esta página; se o navegador bloquear a aba, abre na
 * mesma (no celular, o app do WhatsApp assume). Não usar `window.open(..., "noopener")`: com essa opção ele sempre
 * devolve `null`, e o fallback levaria a página para o WhatsApp além da aba nova.
 */
export function openWhatsApp(url: string): void {
  const tab = window.open(url, "_blank");
  if (tab) tab.opener = null;
  else window.location.href = url;
}
