import type { CSSProperties } from "react";
import { site } from "@/content/site";
import { DecorativeVideo } from "@/components/media/DecorativeVideo";
import { Reveal } from "@/components/ui/Reveal";

/*
 * Respiro visual entre a abertura e o conteúdo: só o vídeo, sem texto. No celular o quadro vertical
 * ocupa a largura toda; do tablet em diante fica centrado sobre fundo escuro, com o nome da marca
 * vazado atrás (mesma textura do hero sem abertura). A proporção vem do arquivo; nada é cortado.
 */
export function Showcase() {
  const { showcase, brand } = site;
  if (!showcase) return null;

  const { video, labels, label } = showcase;
  const ratio = { "--ratio": `${video.width} / ${video.height}` } as CSSProperties;

  return (
    <section aria-label={label} className="theme-dark relative overflow-clip md:section-y">
      <div aria-hidden="true" className="showcase-glow pointer-events-none absolute inset-0 hidden md:block" />
      <p
        aria-hidden="true"
        className="text-outline font-display pointer-events-none absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 select-none whitespace-nowrap text-[22vw] leading-none md:block"
      >
        {brand.name.split(" ").at(-1)}
      </p>

      <Reveal className="relative">
        <div style={ratio} className="video-frame relative mx-auto overflow-hidden bg-surface-raised md:rounded-sm">
          <DecorativeVideo video={video} labels={labels} sizes="(min-width: 48rem) 32rem, 100vw" />
          <div aria-hidden="true" className="video-fade pointer-events-none absolute inset-0" />
        </div>
      </Reveal>
    </section>
  );
}
