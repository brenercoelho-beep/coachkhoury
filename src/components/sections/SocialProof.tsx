import { isPending } from "@/content/pending";
import { site } from "@/content/site";
import { PendingBlock } from "@/components/ui/Pending";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { TestimonialShowcase } from "./TestimonialShowcase";

/*
 * Prova social = vitrine de depoimentos em vídeo: cada vídeo já traz o relato e o antes e depois da aluna.
 * Só material real e autorizado (ver `UsageAuthorization` em content/types.ts).
 */
export function SocialProof() {
  const { socialProof: proof } = site;
  if (!proof.enabled) return null;
  if (!isPending(proof.videos) && proof.videos.length === 0) return null;
  const titleId = `${proof.id}-title`;

  return (
    // overflow-clip: o nome em contorno gigante e os slides vizinhos passam da largura da tela.
    <section id={proof.id} aria-labelledby={titleId} className="theme-dark section-y relative overflow-clip">
      <div className="container-page">
        <Reveal>
          <SectionHeader titleId={titleId} eyebrow={proof.eyebrow} title={proof.title} intro={proof.intro} />
        </Reveal>
      </div>

      {isPending(proof.videos) ? (
        <div className="container-page mt-12">
          <PendingBlock item={proof.videos} />
        </div>
      ) : (
        <div id={proof.videosId} className="mt-12 md:mt-16">
          <TestimonialShowcase items={proof.videos} />
        </div>
      )}

      <p className="container-page mt-12 text-sm text-fg-muted">{proof.disclaimer}</p>
    </section>
  );
}
