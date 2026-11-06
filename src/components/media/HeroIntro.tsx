"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { HeroIntro as HeroIntroContent } from "@/content/types";

type VideoState = "off" | "playing" | "paused";

function prefersLightData() {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  return connection?.saveData === true;
}

/**
 * Palco fixo (sticky) com vídeo e logo, seguido de um espaçador que define a duração do scroll;
 * o conteúdo do hero passa por cima do palco. O layout é todo CSS (sem pin do GSAP), então não
 * há salto de layout na hidratação. O GSAP é carregado depois, sob demanda (hero-intro-motion.ts).
 */
interface HeroIntroProps {
  intro: HeroIntroContent;
  children: ReactNode;
  /**
   * Substitui o pôster + vídeo por outra mídia de fundo (usado só pela rota experimental /hero-test).
   * O resto da abertura (logo, linha do tempo, cabeçalho) não muda.
   */
  backdrop?: ReactNode;
}

export function HeroIntro({ intro, children, backdrop }: HeroIntroProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const pausedByUser = useRef(false);
  const [video, setVideo] = useState<VideoState>("off");

  const [, , viewWidth, viewHeight] = intro.logo.viewBox.split(" ").map(Number);

  useEffect(() => {
    const root = rootRef.current;
    const element = videoRef.current;
    if (!root) return;
    const html = document.documentElement;

    // Vídeo com movimento permitido e sem economia de dados (inclusive no celular): no resto fica o pôster.
    const videoAllowed =
      element !== null &&
      window.matchMedia("(prefers-reduced-motion: no-preference)").matches &&
      !prefersLightData() &&
      element.canPlayType(intro.video.type) !== "";

    let cleanup: (() => void) | undefined;
    let cancelled = false;
    let visible = false;
    let firstLoad: number | undefined;

    // Autoplay bloqueado (ex.: Modo de Pouca Energia no iOS): o pôster segue na tela e a reprodução é
    // tentada de novo no próximo toque, que conta como gesto do usuário. Passivo: não segura o scroll.
    const retryOnGesture = () => {
      if (visible && !pausedByUser.current) play();
    };
    const listenForGesture = () => {
      for (const type of ["touchend", "pointerup"]) {
        document.addEventListener(type, retryOnGesture, { once: true, passive: true });
      }
    };

    const play = () => {
      if (!element) return;
      // O iOS só permite autoplay de vídeo mudo, e o React não escreve o atributo `muted` no HTML.
      element.muted = true;
      element.setAttribute("muted", "");
      element.play().catch(listenForGesture);
    };

    import("./hero-intro-motion")
      .then(({ createHeroIntroMotion }) => {
        if (cancelled) return;
        cleanup = createHeroIntroMotion(root, {
          onVisibilityChange: (isVisible) => {
            visible = isVisible;
            if (!element || !videoAllowed || pausedByUser.current) return;
            if (!visible) {
              element.pause();
              return;
            }
            if (element.src) {
              play();
              return;
            }
            // O arquivo (4,5 MB) só é pedido se a abertura continuar na tela: quem chega por âncora
            // passa pelo topo durante a rolagem suave e não deve baixar o vídeo.
            window.clearTimeout(firstLoad);
            firstLoad = window.setTimeout(() => {
              if (!visible || pausedByUser.current || !element) return;
              element.src = intro.video.src;
              play();
            }, 800);
          },
          // O cabeçalho só entra com o logo formado (ver "Abertura do hero" em globals.css).
          onFormedChange: (formed) => {
            html.dataset.introHeader = formed ? "shown" : "hidden";
          },
        });
      })
      .catch(() => {
        // Sem o módulo de animação, a composição final aparece estática (ver globals.css).
        root.dataset.state = "static";
      });

    return () => {
      cancelled = true;
      window.clearTimeout(firstLoad);
      for (const type of ["touchend", "pointerup"]) document.removeEventListener(type, retryOnGesture);
      cleanup?.();
      element?.pause();
      delete html.dataset.introHeader;
    };
  }, [intro.video.src, intro.video.type]);

  // O conteúdo do hero sobe por cima do palco; se o botão receber foco escondido (Shift+Tab a partir
  // dos CTAs), a página recua até o fim do espaçador: logo completo e botão descoberto (WCAG 2.4.11).
  function revealFocusedButton(button: HTMLButtonElement) {
    const content = rootRef.current?.querySelector('[data-intro="content"]');
    if (!content) return;
    const box = button.getBoundingClientRect();
    const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
    if (hit && !button.contains(hit)) {
      window.scrollBy({ top: content.getBoundingClientRect().top - window.innerHeight, behavior: "instant" });
    }
  }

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
    <div ref={rootRef} className="intro relative">
      <div className="intro-stage h-[calc(100svh-var(--header-height))] overflow-hidden">
        <div data-intro="media" aria-hidden="true" className="absolute inset-0">
          {backdrop ?? (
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
              <video
                ref={videoRef}
                className="intro-video absolute inset-0 size-full object-cover"
                data-ready={video !== "off" || undefined}
                muted
                loop
                playsInline
                preload="none"
                onPlaying={() => setVideo("playing")}
                onPause={() => setVideo((state) => (state === "off" ? state : "paused"))}
              />
            </>
          )}
        </div>

        <div data-intro="veil" className="intro-veil absolute inset-0 bg-black" />
        <div className="intro-vignette absolute inset-0" />

        <div data-intro="composition" aria-hidden="true" className="absolute inset-0 grid place-items-center">
          <div
            data-intro="logo"
            className="intro-logo relative"
            style={{ aspectRatio: `${viewWidth} / ${viewHeight}` }}
          >
            <div data-intro="glow" className="intro-glow absolute" />
            {intro.logo.layers.map(({ role, ids }) => (
              <div key={role} data-intro-layer={role} className="absolute inset-0">
                <svg viewBox={intro.logo.viewBox} fillRule={intro.logo.fillRule} clipRule={intro.logo.fillRule} className="size-full" focusable="false">
                  {ids.map((id) => (
                    <use key={id} href={`${intro.logo.src}#${id}`} />
                  ))}
                </svg>
              </div>
            ))}
            {intro.logo.glowId && (
              <div data-intro="plate-glow" className="intro-plate-glow absolute inset-0">
                <svg viewBox={intro.logo.viewBox} fillRule={intro.logo.fillRule} clipRule={intro.logo.fillRule} className="size-full" focusable="false">
                  <use href={`${intro.logo.src}#${intro.logo.glowId}`} />
                </svg>
              </div>
            )}
          </div>
        </div>

        <div data-intro="shade" className="pointer-events-none absolute inset-0 bg-black opacity-0" />

        <p
          data-intro="cue"
          aria-hidden="true"
          className="intro-cue eyebrow absolute inset-x-0 bottom-8 flex-col items-center gap-3 text-fg-muted"
        >
          {intro.labels.scrollCue}
          <span className="intro-cue-line block h-10 w-px bg-current" />
        </p>

        {video !== "off" && (
          <button
            type="button"
            onClick={toggleVideo}
            onFocus={(event) => revealFocusedButton(event.currentTarget)}
            aria-label={video === "playing" ? intro.labels.pauseVideo : intro.labels.playVideo}
            className="absolute bottom-5 right-5 inline-flex size-11 items-center justify-center rounded-full border border-line-strong bg-black/50 text-fg transition-colors duration-200 hover:border-fg md:bottom-8 md:right-8"
          >
            <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true" focusable="false">
              {video === "playing" ? (
                <path fill="currentColor" d="M4 2h3v12H4zM9 2h3v12H9z" />
              ) : (
                <path fill="currentColor" d="M4 2l10 6-10 6z" />
              )}
            </svg>
          </button>
        )}
      </div>

      <div data-intro="spacer" aria-hidden="true" className="intro-spacer" />

      <div data-intro="content" className="intro-content relative z-10">
        {children}
      </div>
    </div>
  );
}
