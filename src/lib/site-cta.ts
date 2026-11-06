import { site } from "@/content/site";
import type { Cta } from "@/content/types";
import { resolveCta, type ResolvedCta } from "./cta.ts";

/** Resolve um CTA do site atual; sem WhatsApp, o destino é a seção de contato. */
export function siteCta(cta: Cta): ResolvedCta {
  return resolveCta(cta, site.contact, `/#${site.finalCta.id}`);
}
