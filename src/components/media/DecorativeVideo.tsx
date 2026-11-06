"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { DecorativeVideoAsset, VideoControlLabels } from "@/content/types";

type VideoState = "off" | "playing" | "paused";

function prefersLightData() {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  return connection?.saveData === true;
}

interface DecorativeVideoProps {
  video: DecorativeVideoAsset;
  labels: VideoControlLabels;
  sizes: string;
}

/**
 * Vídeo decorativo com pôster, para dentro de um quadro posicionado. O arquivo só é pedido quando o
 * quadro se aproxima da tela, para não disputar banda com a abertura; fora da tela ele pausa. Com
 * movimento reduzido, economia de dados ou autoplay bloqueado, fica o pôster.
 */
export function DecorativeVideo({ video, labels, sizes }: DecorativeVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const pausedByUser = useRef(false);
  const [state, setState] = useState<VideoState>("off");

  useEffect(() => {
    const element = videoRef.current;
    if (
      !element ||
      !("IntersectionObserver" in window) ||
      !window.matchMedia("(prefers-reduced-motion: no-preference)").matches ||
      prefersLightData() ||
      element.canPlayType(video.type) === ""
    ) {
      return;
    }

    const play = () => {
      // O iOS só permite autoplay de vídeo mudo, e o React não escreve o atributo `muted` no HTML.
      element.muted = true;
      element.setAttribute("muted", "");
      element.play().catch(() => {});
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) {
          element.pause();
          return;
        }
        if (pausedByUser.current) return;
        if (!element.getAttribute("src")) element.src = video.src;
        play();
      },
      // Margem curta: começa a baixar pouco antes de a seção entrar na tela, não durante a abertura.
      { rootMargin: "25% 0px" },
    );
    observer.observe(element);

    return () => {
      observer.disconnect();
      element.pause();
    };
  }, [video.src, video.type]);

  function toggleVideo() {
    const element = videoRef.current;
    if (!element) return;
    if (element.paused) {
      pausedByUser.current = false;
      element.play().catch(() => {});
    } else {
      pausedByUser.current = true;
      element.pause();
    }
  }

  return (
    <>
      <div aria-hidden="true" className="absolute inset-0">
        <Image
          src={video.poster.src}
          alt={video.poster.alt}
          width={video.poster.width}
          height={video.poster.height}
          sizes={sizes}
          className="absolute inset-0 size-full object-cover"
        />
        <video
          ref={videoRef}
          className="decorative-video absolute inset-0 size-full object-cover"
          data-ready={state !== "off" || undefined}
          width={video.width}
          height={video.height}
          muted
          loop
          playsInline
          preload="none"
          onPlaying={() => setState("playing")}
          onPause={() => setState((current) => (current === "off" ? current : "paused"))}
        />
      </div>

      {/* Movimento em loop por mais de 5 s precisa poder ser pausado (WCAG 2.2.2). */}
      {state !== "off" && (
        <button
          type="button"
          onClick={toggleVideo}
          aria-label={state === "playing" ? labels.pauseVideo : labels.playVideo}
          className="absolute bottom-4 right-4 z-10 inline-flex size-11 items-center justify-center rounded-full border border-line-strong bg-black/50 text-fg transition-colors duration-200 hover:border-fg md:bottom-5 md:right-5"
        >
          <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true" focusable="false">
            {state === "playing" ? (
              <path fill="currentColor" d="M4 2h3v12H4zM9 2h3v12H9z" />
            ) : (
              <path fill="currentColor" d="M4 2l10 6-10 6z" />
            )}
          </svg>
        </button>
      )}
    </>
  );
}
