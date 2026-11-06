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
