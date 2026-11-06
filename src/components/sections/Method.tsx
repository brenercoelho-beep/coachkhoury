import { isPending } from "@/content/pending";
import { site } from "@/content/site";
import { siteCta } from "@/lib/site-cta";
import { EditorialPhoto } from "@/components/media/EditorialPhoto";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { PendingBlock } from "@/components/ui/Pending";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { MethodSteps } from "@/components/sections/MethodSteps";

export function Method() {
  const { method, legal } = site;
  const { photo } = method;
  const titleId = `${method.id}-title`;

  return (
    <section
      id={method.id}
      aria-labelledby={titleId}
      className={`theme-light relative overflow-clip ${photo ? "section-pb lg:section-y" : "section-y"}`}
    >
      {photo && <EditorialPhoto photo={photo} side="right" variant="split" />}

      <div className={`container-page relative ${photo ? "editorial-after-split" : ""}`}>
        {/* Com foto, todo o conteúdo fica à esquerda do desktop; a foto ocupa a direita, de alto a baixo. */}
        <div className={photo ? "lg:w-7/12 lg:pr-10" : undefined}>
          <Reveal>
            <SectionHeader titleId={titleId} eyebrow={method.eyebrow} title={method.title} intro={method.intro} />
          </Reveal>

          <div className="mt-14 md:mt-20">
            {isPending(method.steps) ? (
              <>
                <h3 className="eyebrow text-fg-muted">{method.stepLabels.heading}</h3>
                <PendingBlock item={method.steps} className="mt-5 max-w-3xl" />
              </>
            ) : (
              <MethodSteps steps={method.steps} labels={method.stepLabels} />
            )}
          </div>

          <div className="mt-12 flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-8">
            <ButtonLink cta={siteCta(method.cta)} />
            {!isPending(legal.professionalRegistry) && (
              <p className="text-sm text-fg-muted">
                {site.brand.name} · CREF {legal.professionalRegistry}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
