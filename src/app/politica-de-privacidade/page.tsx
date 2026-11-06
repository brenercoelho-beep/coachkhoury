import type { Metadata } from "next";
import Link from "next/link";
import { isPending } from "@/content/pending";
import { EMAIL_TOKEN, privacy } from "@/content/privacy";
import { site } from "@/content/site";
import { PendingBlock } from "@/components/ui/Pending";

export const metadata: Metadata = {
  title: `${privacy.title} | ${site.brand.name}`,
  description: `Como ${site.brand.name} trata os dados pessoais coletados neste site.`,
  alternates: { canonical: "/politica-de-privacidade" },
  // Página legal: acessível pelo rodapé, sem necessidade de aparecer em buscas.
  robots: { index: false, follow: true },
};

/** Texto do parágrafo com o marcador do e-mail trocado por um link `mailto:`. */
function Paragraph({ text }: { text: string }) {
  const email = site.legal.privacyEmail;
  if (isPending(email) || !text.includes(EMAIL_TOKEN)) return <p>{text}</p>;
  const [before, after] = text.split(EMAIL_TOKEN);
  return (
    <p>
      {before}
      <a href={`mailto:${email}`} className="break-all font-semibold text-fg underline underline-offset-4 hover:text-brand">
        {email}
      </a>
      {after}
    </p>
  );
}

export default function PrivacyPolicyPage() {
  return (
    <article className="theme-dark section-y">
      <div className="container-page max-w-3xl">
        <h1 className="font-display text-title">{privacy.title}</h1>
        <p role="note" className="mt-6 border-l-2 border-brand pl-5 text-fg-muted">
          {privacy.reviewNotice}
        </p>

        <div className="mt-14 space-y-12">
          {privacy.sections.map((section) => (
            <section key={section.title}>
              <h2 className="text-2xl font-bold">{section.title}</h2>
              <div className="mt-4 space-y-4 leading-relaxed text-fg-muted">
                {section.paragraphs.map((paragraph, index) =>
                  isPending(paragraph) ? (
                    <PendingBlock key={paragraph.label} item={paragraph} />
                  ) : (
                    <Paragraph key={index} text={paragraph} />
                  ),
                )}
              </div>
            </section>
          ))}
        </div>

        <Link href="/" className="mt-16 inline-flex min-h-11 items-center font-semibold underline underline-offset-4 hover:text-brand">
          Voltar para a página inicial
        </Link>
      </div>
    </article>
  );
}
