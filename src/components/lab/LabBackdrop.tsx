import Image from "next/image";
import type { HeroIntro } from "@/content/types";
import { FrameSequence, type FrameFormat } from "./FrameSequence";
import { GifBackdrop } from "./GifBackdrop";
import { ScrubVideo } from "./ScrubVideo";

/*
 * EXPERIMENTAL (rota /hero-test). Mídia de fundo alternativa para a abertura. Todas partem do mesmo
 * pôster (frame do vídeo), que também é o estado estático com movimento reduzido.
 */
export type LabMode = "mp4" | "mp4-scrub" | "frames" | "gif";

export function LabBackdrop({ mode, format, intro }: { mode: Exclude<LabMode, "mp4">; format: FrameFormat; intro: HeroIntro }) {
  return (
    <>
      <Image
        src={intro.video.poster.src}
        alt={intro.video.poster.alt}
        fill
        sizes="100vw"
        loading="eager"
        fetchPriority="high"
        className="object-cover"
      />
      {mode === "frames" && <FrameSequence format={format} />}
      {mode === "mp4-scrub" && <ScrubVideo src={intro.video.src} />}
      {mode === "gif" && <GifBackdrop />}
    </>
  );
}
