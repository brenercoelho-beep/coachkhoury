import { site } from "@/content/site";

/**
 * URL pública do site, usada em canonical, Open Graph, sitemap e robots: o domínio de `site.seo.url`.
 * NEXT_PUBLIC_SITE_URL (não é segredo) substitui, por exemplo, para gerar uma prévia em outro endereço.
 */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || site.seo.url).replace(/\/$/, "");
