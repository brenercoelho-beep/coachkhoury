import type { Metadata } from "next";
import { Suspense } from "react";
import { site } from "@/content/site";
import { Hero } from "@/components/sections/Hero";
import { Objectives } from "@/components/sections/Objectives";
import { LabBackdrop } from "@/components/lab/LabBackdrop";
import type { FrameFormat } from "@/components/lab/FrameSequence";
import { HeroTestSwitch, type HeroTestVariant } from "@/components/lab/HeroTestSwitch";

/*
 * EXPERIMENTAL — comparação de tecnologias para o fundo da abertura (MP4, quadros AVIF/WebP, GIF).
 * Mesma cena, mesmo logo e mesma linha do tempo; muda só a mídia de fundo. Fora do sitemap e noindex.
 * Remover esta rota, src/components/lab/ e public/lab/ depois da decisão.
 */

export const metadata: Metadata = {
  title: "Teste da abertura (experimental)",
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};

const formats: FrameFormat[] = ["auto", "avif", "webp"];

export default function HeroTestPage() {
  const intro = site.hero.intro;
  const backdrop = (mode: "mp4-scrub" | "frames" | "gif", format: FrameFormat = "auto") =>
    intro ? <LabBackdrop mode={mode} format={format} intro={intro} /> : undefined;

  const variants: HeroTestVariant[] = [
    { key: "mp4", mode: "mp4", label: "MP4 (atual)", node: <Hero /> },
    { key: "mp4-scrub", mode: "mp4-scrub", label: "MP4 por scroll", node: <Hero backdrop={backdrop("mp4-scrub")} /> },
    ...formats.map((format) => ({
      key: `frames-${format}`,
      mode: "frames",
      format,
      label: "Quadros",
      node: <Hero backdrop={backdrop("frames", format)} />,
    })),
    { key: "gif", mode: "gif", label: "GIF", node: <Hero backdrop={backdrop("gif")} /> },
  ];

  return (
    <>
      {/* Sem JS a query não é lida: fica o modo padrão (MP4). */}
      <Suspense fallback={<Hero />}>
        <HeroTestSwitch variants={variants} formats={formats} />
      </Suspense>
      <Objectives />
    </>
  );
}
