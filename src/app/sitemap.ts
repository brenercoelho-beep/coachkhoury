import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";

// Export estático: gerado uma vez no build.
export const dynamic = "force-static";

// A política de privacidade entra no sitemap quando for revisada e deixar de ser noindex.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${siteUrl}/`, changeFrequency: "monthly", priority: 1 }];
}
