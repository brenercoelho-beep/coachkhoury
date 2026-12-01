import type { CSSProperties } from "react";
import { site } from "@/content/site";
import { siteCta } from "@/lib/site-cta";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Quote } from "@/components/ui/Quote";
import { HeroIntro } from "@/components/media/HeroIntro";
import { HeroMedia } from "@/components/media/HeroMedia";

export function Hero() {
  const { hero, brand } = site;

  const content = (
    <div className="container-page relative grid gap-12 pb-20 pt-12 md:pt-16 lg:grid-cols-12 lg:items-end lg:gap-10 lg:pb-24 lg:pt-16">
      <div className="lg:col-span-7 lg:self-center">
        <h1 id="hero-title">
          <span className="eyebrow hero-fade flex items-center gap-3 text-accent-text [--fade-delay:0ms]">
            <span aria-hidden="true" className="h-0.5 w-8 bg-current" />
            {hero.eyebrow}
          </span>
          {/* max-w em em: limita a linha à frase mais longa, para a quebra depender só do tamanho da fonte. */}
          {hero.titleLines.map((line, index) => (
            <span
              key={line}
              className="hero-line block max-w-[15em] overflow-hidden pb-[0.06em] text-hero font-bold text-balance first-of-type:mt-6 lg:text-hero-split"
              style={{ "--line-index": index } as CSSProperties}
            >
              <span>{line}</span>
            </span>
          ))}
        </h1>

        <span aria-hidden="true" className="hero-rule mt-8 block h-1 w-24 bg-brand" />

        {/* Com a citação, os respiros encolhem no mobile para os botões não descerem demais. */}
        <p className="hero-fade mt-6 max-w-xl text-lead text-fg-muted text-pretty md:mt-8">{hero.lead}</p>

        {hero.quote && <Quote text={hero.quote} className="hero-fade mt-5 [--fade-delay:250ms] md:mt-6" />}

        <div className="hero-fade mt-8 flex md:mt-10 flex-col gap-3 [--fade-delay:350ms] sm:flex-row">
          <ButtonLink cta={siteCta(hero.primaryCta)} />
          <ButtonLink cta={siteCta(hero.secondaryCta)} variant="secondary" />
        </div>
      </div>

      <div className="hero-fade mx-auto w-full max-w-md [--fade-delay:200ms] lg:col-span-5 lg:max-w-none">
        <HeroMedia media={hero.media} />
      </div>
    </div>
  );

  // `overflow-clip` (e não `hidden`): corta o transbordo sem virar contêiner de scroll, o que quebraria o sticky da abertura.
  return (
    <section
      id="topo"
      aria-labelledby="hero-title"
      className={`theme-dark relative overflow-clip ${hero.intro ? "hero-with-intro" : ""}`}
    >
      {hero.intro ? (
        <HeroIntro intro={hero.intro}>
          {content}
        </HeroIntro>
      ) : (
        <>
          {/* Nome da marca vazado ao fundo: textura tipográfica, sem conteúdo novo. */}
          <p
            aria-hidden="true"
            className="text-outline font-display pointer-events-none absolute -bottom-[0.18em] left-1/2 -translate-x-1/2 select-none whitespace-nowrap text-[28vw] leading-none lg:text-[22vw]"
          >
            {brand.name.split(" ").at(-1)}
          </p>
          {content}
        </>
      )}
    </section>
  );
}
