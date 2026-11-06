import Image from "next/image";
import type { CSSProperties } from "react";
import { site } from "@/content/site";
import type { SectionPhoto } from "@/content/types";
import { siteCta } from "@/lib/site-cta";
import { CalculatorLauncher } from "@/components/tools/CalculatorLauncher";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";

/** Foto do díptico: decorativa (alt vazio), recorte próprio no celular e do tablet em diante (ver globals.css). */
function ToolsPhoto({ photo, className, sizes, delay }: { photo: SectionPhoto; className: string; sizes: string; delay?: number }) {
  const position = { "--pos-mobile": photo.position.mobile, "--pos-desktop": photo.position.desktop } as CSSProperties;
  return (
    <Reveal delay={delay} className={`tools-photo ${className}`}>
      <Image src={photo.src} alt={photo.alt} fill sizes={sizes} style={position} className="tools-photo-img object-cover" />
    </Reveal>
  );
}

export function Tools() {
  const { tools } = site;
  const titleId = `${tools.id}-title`;

  return (
    <section id={tools.id} aria-labelledby={titleId} className="theme-light section-y">
      <div className="container-page">
        <div className="grid gap-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <SectionHeader titleId={titleId} eyebrow={tools.eyebrow} title={tools.title} intro={tools.intro} />
          </Reveal>
          <Reveal className="lg:col-span-5 lg:self-end">
            <p role="note" className="border-l-2 border-fg pl-5 text-sm leading-relaxed text-fg-muted">
              {tools.disclaimer}
            </p>
          </Reveal>
        </div>

        {/* Díptico alinhado pela base: a foto de detalhe, menor, cria o desnível no topo. */}
        {tools.photos && (
          <div className="mt-14 grid grid-cols-12 items-end gap-3 md:mt-20 md:gap-5">
            <ToolsPhoto
              photo={tools.photos.main}
              className="tools-photo-main col-span-7 md:col-span-8"
              sizes="(min-width: 84rem) 54rem, (min-width: 48rem) 64vw, 56vw"
            />
            <ToolsPhoto
              photo={tools.photos.detail}
              className="tools-photo-detail col-span-5 md:col-span-4"
              sizes="(min-width: 84rem) 26rem, (min-width: 48rem) 31vw, 40vw"
              delay={120}
            />
          </div>
        )}

        <div className="mt-14 md:mt-20">
          <CalculatorLauncher cta={siteCta(tools.cta)} />
        </div>
      </div>
    </section>
  );
}
