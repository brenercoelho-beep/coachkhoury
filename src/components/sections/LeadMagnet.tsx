import { PLANILHA_DISPONIVEL } from "@/config/planilha";
import { isPending } from "@/content/pending";
import { site } from "@/content/site";
import { publicFileExists } from "@/lib/public-file";
import { WaitlistForm } from "@/components/forms/WaitlistForm";
import { PendingInline } from "@/components/ui/Pending";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";

/**
 * Material gratuito. Disponível = flag PLANILHA_DISPONIVEL (src/config/planilha.ts) E arquivo presente em public/,
 * conferidos no build (a página é estática). Disponível: botão de download. Senão: "Em breve" com lista de espera
 * pelo WhatsApp. Ver docs/COMO-INSERIR-PLANILHA.md.
 */
export async function LeadMagnet() {
  const { leadMagnet: lead } = site;
  if (!lead.enabled) return null;
  const titleId = `${lead.id}-title`;
  const fileFound = await publicFileExists(lead.file.href);
  const available = PLANILHA_DISPONIVEL && fileFound;
  if (PLANILHA_DISPONIVEL && !fileFound) {
    // Aviso no build: flag ligada sem o arquivo. A seção segue em "Em breve" para não publicar um link quebrado.
    console.warn(`[material-gratuito] PLANILHA_DISPONIVEL = true, mas public${lead.file.href} não existe. Seção mantida em "Em breve".`);
  }
  const whatsapp = site.contact.whatsapp;

  return (
    <section id={lead.id} aria-labelledby={titleId} className="theme-dark section-y">
      <div className="container-page grid gap-14 lg:grid-cols-12 lg:gap-10">
        <Reveal className="lg:col-span-5">
          <SectionHeader titleId={titleId} eyebrow={lead.eyebrow} title={lead.title} intro={lead.intro} />
          {/* Sem o conteúdo da planilha informado, o bloco não aparece (nada de placeholder publicado). */}
          {!isPending(lead.bullets) && (
            <div className="mt-10">
              <h3 className="eyebrow text-fg-muted">O que você recebe</h3>
              <ul className="mt-3 space-y-2">
                {lead.bullets.map((item) => (
                  <li key={item} className="flex gap-3 leading-relaxed">
                    <span aria-hidden="true" className="mt-[0.6em] h-0.5 w-3 shrink-0 bg-brand" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <p role="note" className="mt-8 border-l-2 border-line-strong pl-5 text-sm leading-relaxed text-fg-muted">
            {site.legal.healthNotice}
          </p>
        </Reveal>

        <Reveal delay={100} className="lg:col-span-6 lg:col-start-7">
          <div className="relative rounded-sm border border-line bg-surface-raised p-6 md:p-10">
            {available ? (
              <>
                <h3 className="font-display text-subtitle">{lead.offerName}</h3>
                <a
                  href={lead.file.href}
                  download={lead.file.downloadName}
                  className="mt-8 inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-sm bg-brand px-6 py-3 font-bold text-on-brand transition-colors duration-200 hover:bg-white hover:text-black sm:w-auto"
                >
                  <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M10 3v10M5.5 8.5 10 13l4.5-4.5M4 16.5h12" strokeLinecap="square" />
                  </svg>
                  {lead.downloadLabel}
                </a>
              </>
            ) : (
              <>
                {/* Texto claro: o vermelho sobre o cartão (#171717) dá 4,48:1, abaixo do AA; o ponto vermelho mantém a cor. */}
                <p className="eyebrow flex items-center gap-3 text-fg">
                  <span aria-hidden="true" className="lead-preparing-dot" />
                  {lead.comingSoon.eyebrow}
                </p>
                <h3 className="font-display mt-4 text-subtitle">{lead.offerName}</h3>
                <p className="mt-3 leading-relaxed text-fg-muted">{lead.comingSoon.text}</p>
                <div className="mt-8">
                  {isPending(whatsapp) ? (
                    <PendingInline item={whatsapp} />
                  ) : (
                    <WaitlistForm content={lead.comingSoon} whatsapp={whatsapp} privacyHref="/politica-de-privacidade" />
                  )}
                </div>
              </>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
