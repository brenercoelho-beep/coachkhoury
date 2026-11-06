import Image from "next/image";
import type { CSSProperties } from "react";
import { isPending, type MaybePending } from "@/content/pending";
import type { HeroMedia as HeroMediaContent } from "@/content/types";
import { DecorativeVideo } from "./DecorativeVideo";

/*
 * Ponto de extensão da mídia do hero. Novas técnicas (MP4 controlado por scroll, sequência
 * de frames) entram como novos `kind` em `HeroMedia` (content/types.ts) e um novo ramo aqui.
 * Ver docs/arquitetura.md.
 */

const frame = "relative aspect-[4/5] w-full overflow-hidden rounded-sm bg-surface-raised";
const sizes = "(min-width: 64rem) 40vw, 100vw";

export function HeroMedia({ media }: { media: MaybePending<HeroMediaContent> }) {
  if (isPending(media)) {
    return (
      <div role="note" className={`${frame} pending-surface flex items-end border border-dashed border-line-strong`}>
        <div className="p-6">
          <p className="eyebrow text-fg-muted">Mídia pendente</p>
          <p className="mt-2 max-w-xs text-sm font-semibold leading-relaxed text-fg">{media.label}</p>
        </div>
      </div>
    );
  }

  if (media.kind === "image") {
    return (
      <div className={frame}>
        <div className="hero-drift absolute inset-0">
          <Image src={media.src} alt={media.alt} fill priority sizes={sizes} className="object-cover" />
        </div>
      </div>
    );
  }

  // O quadro segue a proporção do arquivo (nada é cortado nem esticado) e não usa o `hero-drift`: com a
  // abertura, o hero só aparece depois do fim do drift, que deixaria o topo do vídeo (a cabeça) fora do quadro.
  const ratio = { "--ratio": `${media.width} / ${media.height}` } as CSSProperties;

  return (
    <div style={ratio} className="video-frame relative mx-auto overflow-hidden rounded-sm bg-surface-raised">
      <DecorativeVideo video={media} labels={media.labels} sizes="(min-width: 64rem) 30rem, (min-width: 28rem) 28rem, 100vw" />
      <div aria-hidden="true" className="video-fade video-fade-soft pointer-events-none absolute inset-0" />
    </div>
  );
}
