import { PLANILHAS, PLANILHAS_DISPONIVEIS } from "@/config/planilha";
import { isPending } from "@/content/pending";
import { site } from "@/content/site";
import { publicFileSize } from "@/lib/public-file";
import { WaitlistForm } from "@/components/forms/WaitlistForm";
import { FreeDownloads, type AvailablePlanilha } from "@/components/sections/FreeDownloads";
import { PendingInline } from "@/components/ui/Pending";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";

const PRIVACY_HREF = "/politica-de-privacidade";

/** Planilhas cujo arquivo existe em public/ no build; avisa no build a que faltar (nunca publica link quebrado). */
async function availablePlanilhas(): Promise<AvailablePlanilha[]> {
  if (!PLANILHAS_DISPONIVEIS) return [];
  const found = await Promise.all(
    PLANILHAS.map(async (planilha) => {
      const size = await publicFileSize(planilha.href);
      if (size === null) {
        console.warn(`[material-gratuito] public${planilha.href} não existe: "${planilha.title}" fica fora da seção.`);
        return null;
      }
      const extension = planilha.href.split(".").pop()?.toUpperCase() ?? "";
      return { ...planilha, fileLabel: `${extension} · ${Math.max(1, Math.round(size / 1024))} KB` };
    }),
  );
  return found.filter((planilha) => planilha !== null);
}

/**
 * Material gratuito. Disponível = flag PLANILHAS_DISPONIVEIS (src/config/planilha.ts) E pelo menos um arquivo presente
 * em public/, conferidos no build (a página é estática): nome + WhatsApp liberam os downloads. Senão: "Em breve" com
 * lista de espera pelo WhatsApp. Ver docs/COMO-INSERIR-PLANILHA.md.
 */
export async function LeadMagnet() {
  const { leadMagnet: lead } = site;
  if (!lead.enabled) return null;
  const titleId = `${lead.id}-title`;
  const planilhas = await availablePlanilhas();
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
            {isPending(whatsapp) ? (
              <PendingInline item={whatsapp} />
            ) : planilhas.length > 0 ? (
              <FreeDownloads
                content={lead.downloads}
                offerName={lead.offerName}
                planilhas={planilhas}
                whatsapp={whatsapp}
                privacyHref={PRIVACY_HREF}
              />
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
                  <WaitlistForm content={lead.comingSoon} whatsapp={whatsapp} privacyHref={PRIVACY_HREF} />
                </div>
              </>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
