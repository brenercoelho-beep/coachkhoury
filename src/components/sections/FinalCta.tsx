import Image from "next/image";
import { isPending } from "@/content/pending";
import { site } from "@/content/site";
import { siteCta } from "@/lib/site-cta";
import { EditorialPhoto } from "@/components/media/EditorialPhoto";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { PendingBlock } from "@/components/ui/Pending";
import { Reveal } from "@/components/ui/Reveal";

/** O navegador quebra linha depois de hífen ("USE-" / "A"); palavras com hífen ficam inteiras. */
function NoHyphenBreak({ text }: { text: string }) {
  return text.split(/(\S+-\S+)/).map((part, index) =>
    part.includes("-") ? (
      <span key={index} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

/**
 * Única seção em vermelho: retoma o fundo da peça oficial da marca, no fechamento da página.
 * Com foto, ela ocupa a direita do desktop com borda seca (degradê sobre o vermelho viraria filtro)
 * e a arte da hashtag desce para baixo do texto, para não cobrir o Coach.
 */
export function FinalCta() {
  const { finalCta, contact, brand } = site;
  const { photo } = finalCta;
  const titleId = `${finalCta.id}-title`;

  return (
    <section
      id={finalCta.id}
      aria-labelledby={titleId}
      className={`theme-brand relative overflow-hidden ${photo ? "section-pb lg:section-y" : "section-y"}`}
    >
      {photo && <EditorialPhoto photo={photo} side="right" variant="split" />}

      <div
        className={`container-page relative grid gap-12 lg:grid-cols-12 lg:items-center ${photo ? "editorial-after-split" : ""}`}
      >
        <Reveal className={photo ? "lg:col-span-7 lg:pr-10" : "lg:col-span-8"}>
          {/* Três frases longas em caixa alta: tamanho do slogan do hero, para cada uma quebrar no máximo em duas. */}
          <h2 id={titleId} className="font-display text-hero text-balance">
            {finalCta.titleLines.map((line, index) => (
              <span key={index} className="block not-first:mt-3">
                {line.map((segment, segmentIndex) =>
                  typeof segment === "string" ? (
                    <NoHyphenBreak key={segmentIndex} text={segment} />
                  ) : (
                    <em key={segmentIndex} className="pr-[0.08em]">
                      {segment.em}
                    </em>
                  ),
                )}
              </span>
            ))}
          </h2>
          <p className="mt-6 max-w-2xl text-lead font-medium text-pretty">{finalCta.text}</p>
          <div className="mt-10">
            <ButtonLink cta={siteCta(finalCta.cta)} variant="inverse" />
          </div>
          {isPending(contact.whatsapp) && (
            <PendingBlock item={contact.whatsapp} title="WhatsApp não configurado" className="mt-8 max-w-xl" />
          )}
        </Reveal>

        {brand.hashtagArt && (
          <div className={photo ? "lg:col-span-7 lg:pr-10" : "lg:col-span-4"}>
            <Image
              src={brand.hashtagArt.src}
              width={brand.hashtagArt.width}
              height={brand.hashtagArt.height}
              alt={brand.hashtagArt.alt}
              loading="lazy"
              className={`mx-auto h-auto w-full max-w-xs -rotate-3 ${photo ? "lg:mx-0 lg:max-w-60" : "lg:max-w-sm"}`}
            />
          </div>
        )}
      </div>
    </section>
  );
}
