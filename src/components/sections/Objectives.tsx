import { site } from "@/content/site";
import { EditorialPhoto } from "@/components/media/EditorialPhoto";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";

export function Objectives() {
  const { objectives } = site;
  const { photo } = objectives;
  const titleId = `${objectives.id}-title`;
  // Com foto, título e lista ficam na metade direita do desktop; a foto ocupa a esquerda.
  const column = photo ? "lg:col-span-7 lg:col-start-6" : undefined;

  return (
    <section
      id={objectives.id}
      aria-labelledby={titleId}
      className={`theme-dark relative overflow-clip border-t border-line ${photo ? "section-pb lg:section-y" : "section-y"}`}
    >
      {photo && <EditorialPhoto photo={photo} side="left" variant="blend" />}

      <div className={`container-page grid gap-14 lg:grid-cols-12 lg:gap-10 ${photo ? "editorial-overlap" : ""}`}>
        <Reveal className={column ?? "lg:col-span-4"}>
          <SectionHeader
            titleId={titleId}
            eyebrow={objectives.eyebrow}
            title={objectives.title}
            intro={objectives.intro}
            quote={objectives.quote}
          />
        </Reveal>

        <ol className={`border-t border-line ${column ?? "lg:col-span-8"}`}>
          {objectives.items.map((item, index) => (
            <li key={item.title} className="border-b border-line">
              <Reveal delay={index * 80}>
                <article className="group grid gap-4 py-8 md:grid-cols-[4rem_1fr_1.1fr] md:items-baseline md:gap-8 md:py-10">
                  <span aria-hidden="true" className="eyebrow text-accent-text">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="font-display text-subtitle transition-transform duration-300 ease-out md:group-hover:translate-x-2">
                    {item.title}
                  </h3>
                  {Array.isArray(item.description) ? (
                    <ul className="max-w-md list-disc space-y-2 pl-5 leading-relaxed text-fg-muted marker:text-accent-text">
                      {item.description.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="max-w-md leading-relaxed text-fg-muted">{item.description}</p>
                  )}
                </article>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
