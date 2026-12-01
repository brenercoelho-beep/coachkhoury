import { site } from "@/content/site";
import { EditorialPhoto } from "@/components/media/EditorialPhoto";
import { PlanBuilder } from "@/components/plans/PlanBuilder";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";

/** Planos e experiências: título e foto editorial (servidor) + configurador em etapas (cliente). */
export function Plans() {
  const { plans, contact, finalCta } = site;
  const { photo } = plans;
  const titleId = `${plans.id}-title`;

  return (
    <section
      id={plans.id}
      aria-labelledby={titleId}
      className={`theme-dark relative overflow-clip border-t border-line ${photo ? "section-pb lg:section-y" : "section-y"}`}
    >
      {/* No desktop a foto fica à direita do título; o configurador sobe por cima da parte dissolvida. */}
      {photo && <EditorialPhoto photo={photo} side="right" variant="blend" />}

      <div className={`container-page relative ${photo ? "editorial-overlap" : ""}`}>
        <Reveal className="pv-enter pv-intro">
          <SectionHeader
            titleId={titleId}
            eyebrow={plans.eyebrow}
            title={plans.title}
            intro={plans.intro}
            eyebrowPlacement={plans.eyebrowPlacement}
            className={photo ? "lg:max-w-xl" : ""}
          />
        </Reveal>

        <PlanBuilder
          content={plans}
          contact={contact}
          fallbackHref={`/#${finalCta.id}`}
        />
      </div>
    </section>
  );
}
