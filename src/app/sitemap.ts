import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";

// Export estático: gerado uma vez no build.
export const dynamic = "force-static";

// Só a página inicial: a política de privacidade é noindex (página legal, acessível pelo rodapé).
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${siteUrl}/`, changeFrequency: "monthly", priority: 1 }];
}
