import Image from "next/image";
import type { CSSProperties } from "react";
import type { SectionPhoto } from "@/content/types";
import { Reveal } from "@/components/ui/Reveal";

interface EditorialPhotoProps {
  photo: SectionPhoto;
  /** Lado que a foto ocupa do desktop (lg) em diante; no celular ela é uma faixa no topo da seção. */
  side: "left" | "right";
  /**
   * `blend`: a foto se dissolve no fundo escuro e o texto entra sobre a parte dissolvida.
   * `split`: borda seca, sem sobreposição (seções clara e vermelha, onde um degradê viraria névoa).
   */
  variant: "blend" | "split";
}

/**
 * Foto de fundo editorial: grande, sem filtro, com o degradê só onde o texto encosta nela.
 * Decorativa (alt vazio): o conteúdo da seção está no texto. Ver "Fotos editoriais" em globals.css.
 */
export function EditorialPhoto({ photo, side, variant }: EditorialPhotoProps) {
  const position = { "--pos-mobile": photo.position.mobile, "--pos-desktop": photo.position.desktop } as CSSProperties;

  return (
    <Reveal className={`editorial-photo editorial-photo-${side} editorial-photo-${variant}`}>
      <Image
        src={photo.src}
        alt={photo.alt}
        fill
        sizes="(min-width: 64rem) 42vw, 100vw"
        style={position}
        className="editorial-photo-img object-cover"
      />
    </Reveal>
  );
}
