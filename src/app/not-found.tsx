import type { Metadata } from "next";
import { site } from "@/content/site";
import { ButtonLink } from "@/components/ui/ButtonLink";

const { notFound, brand } = site;

// Sem o canonical/robots da home (definidos no layout): o Next já injeta `noindex` na página 404.
export const metadata: Metadata = {
  title: `${notFound.title} | ${brand.name}`,
  robots: null,
  alternates: { canonical: null },
  openGraph: null,
  twitter: null,
};

export default function NotFound() {
  return (
    <section className="theme-dark section-y">
      <div className="container-page max-w-3xl">
        <p className="eyebrow text-accent-text">{notFound.eyebrow}</p>
        <h1 className="font-display mt-4 text-title text-balance">{notFound.title}</h1>
        <p className="mt-6 max-w-xl leading-relaxed text-fg-muted">{notFound.text}</p>
        <ButtonLink cta={{ label: notFound.cta, href: "/", external: false }} className="mt-10" />
      </div>
    </section>
  );
}
