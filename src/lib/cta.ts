import { isPending } from "../content/pending.ts";
import type { ContactContent, Cta } from "../content/types.ts";
import { buildWhatsAppUrl } from "./whatsapp.ts";

export interface ResolvedCta {
  label: string;
  href: string;
  external: boolean;
}

/**
 * CTAs de intenção abrem o WhatsApp com a mensagem da intenção. Enquanto o número não é
 * fornecido, levam à seção de contato, que mostra o estado pendente — nunca a um link quebrado.
 */
export function resolveCta(cta: Cta, contact: ContactContent, fallbackHref: string): ResolvedCta {
  if ("href" in cta) {
    return { label: cta.label, href: cta.href, external: /^https?:\/\//.test(cta.href) };
  }
  if (isPending(contact.whatsapp)) {
    return { label: cta.label, href: fallbackHref, external: false };
  }
  return {
    label: cta.label,
    href: buildWhatsAppUrl(contact.whatsapp, contact.messages[cta.intent]),
    external: true,
  };
}
