"use client";

import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";
import { AnimatePresence, MotionConfig, motion, useInView } from "framer-motion";
import {
  Fragment,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import type { StudentVideo } from "@/content/types";

const EASE = [0.16, 1, 0.3, 1] as const;
const SLIDE_TRANSITION = { duration: 0.6, ease: EASE };

const pad = (value: number) => String(value).padStart(2, "0");

/**
 * Vitrine coverflow dos depoimentos. Embla cuida de posição, arraste e snap; framer-motion, do visual de cada
 * slide (escala, rotação, filtro) e da troca do nome. Só o slide ativo tem `<video>`: os outros mostram a capa
 * e não baixam nada. Sem prévia automática: o vídeo (preload="none") só baixa e toca quando a pessoa toca em
 * "Assistir com som", com controles. Ao trocar de slide, o vídeo anterior é desmontado (para e volta à capa).
 */
export function TestimonialShowcase({ items }: { items: StudentVideo[] }) {
  const [viewportRef, embla] = useEmblaCarousel({ align: "center", containScroll: false, duration: 30 });
  const rootRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const inView = useInView(rootRef, { amount: 0.35 });
  const [selected, setSelected] = useState(0);
  const [withSound, setWithSound] = useState(false);

  useEffect(() => {
    if (!embla) return;
    const onSelect = () => {
      setSelected(embla.selectedScrollSnap());
      setWithSound(false);
    };
    embla.on("select", onSelect);
    return () => {
      embla.off("select", onSelect);
    };
  }, [embla]);

  // Fora da tela, a reprodução pausa.
  useEffect(() => {
    if (!inView) videoRef.current?.pause();
  }, [inView]);

  const scrollTo = useCallback((index: number) => embla?.scrollTo(index), [embla]);

  function playWithSound() {
    const video = videoRef.current;
    if (!video) return;
    setWithSound(true);
    video.play().catch(() => {});
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      embla?.scrollPrev();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      embla?.scrollNext();
    }
  }

  const current = items[selected];
  if (!current) return null;
  const name = current.authorization.displayName;

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={rootRef}
        role="region"
        aria-roledescription="carrossel"
        aria-label="Depoimentos em vídeo"
        onKeyDown={handleKeyDown}
        className="proof-showcase"
      >
        <div className="proof-stage">
          {/* Nome em contorno gigante, atrás do vídeo (mesmo recurso do fundo do hero). */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={name}
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="proof-outline text-outline font-display"
            >
              {name}
            </motion.span>
          </AnimatePresence>

          <div ref={viewportRef} className="proof-viewport">
            <ul className="proof-track">
              {items.map((item, index) => {
                const offset = index - selected;
                const isActive = offset === 0;
                return (
                  <li
                    key={item.src}
                    role="group"
                    aria-roledescription="slide"
                    aria-label={`${index + 1} de ${items.length}: ${item.authorization.displayName}`}
                    style={{ "--video-ratio": item.width / item.height } as CSSProperties}
                    className="proof-slide"
                  >
                    <motion.div
                      initial={false}
                      animate={{
                        scale: isActive ? 1 : 0.8,
                        rotateY: Math.max(-1, Math.min(1, -offset)) * 14,
                        filter: isActive ? "brightness(1)" : "brightness(0.55)",
                      }}
                      transition={SLIDE_TRANSITION}
                      // Vizinhos encolhem na direção do centro: a pontinha deles continua visível no celular.
                      style={{ transformOrigin: offset < 0 ? "right center" : offset > 0 ? "left center" : "center" }}
                      className={`proof-frame ${isActive ? "is-active" : ""}`}
                    >
                      <Image
                        src={item.poster.src}
                        width={item.poster.width}
                        height={item.poster.height}
                        alt={item.poster.alt}
                        sizes="(min-width: 48rem) 28rem, 80vw"
                        className="proof-media"
                      />
                      {isActive ? (
                        <>
                          <video
                            ref={videoRef}
                            src={item.src}
                            poster={item.poster.src}
                            controls={withSound}
                            playsInline
                            preload="none"
                            // Os vídeos abrem com ~0,5 s de preto: a capa continua visível até ele passar.
                            onTimeUpdate={(event) => {
                              if (event.currentTarget.currentTime > 0.6) event.currentTarget.dataset.ready = "true";
                            }}
                            className="proof-media proof-video"
                          >
                            {"src" in item.captions && (
                              <track kind="captions" src={item.captions.src} srcLang="pt-BR" label="Português" default />
                            )}
                          </video>
                          {!withSound && (
                            <button type="button" onClick={playWithSound} className="proof-sound">
                              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" stroke="none" />
                                <path d="M15.5 9a4.5 4.5 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" strokeLinecap="round" />
                              </svg>
                              Assistir com som
                              <span className="sr-only">: depoimento de {item.authorization.displayName}</span>
                            </button>
                          )}
                        </>
                      ) : (
                        // Vizinho: o card todo traz o slide para o centro (o Embla descarta o clique que encerra um arraste).
                        <button
                          type="button"
                          onClick={() => scrollTo(index)}
                          className="proof-neighbor"
                        >
                          <span className="sr-only">Ver depoimento de {item.authorization.displayName}</span>
                        </button>
                      )}
                    </motion.div>
                  </li>
                );
              })}
            </ul>
          </div>

          <button
            type="button"
            onClick={() => embla?.scrollPrev()}
            disabled={selected === 0}
            className="proof-arrow proof-arrow-prev"
          >
            <span className="sr-only">Depoimento anterior</span>
            <svg aria-hidden="true" viewBox="0 0 20 20" className="size-6" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 10H4M9 4.5 3.5 10 9 15.5" strokeLinecap="square" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => embla?.scrollNext()}
            disabled={selected === items.length - 1}
            className="proof-arrow proof-arrow-next"
          >
            <span className="sr-only">Próximo depoimento</span>
            <svg aria-hidden="true" viewBox="0 0 20 20" className="size-6" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 10h13M11 4.5 16.5 10 11 15.5" strokeLinecap="square" />
            </svg>
          </button>
        </div>

        <div className="container-page proof-caption" aria-live="polite">
          <p className="eyebrow text-accent-text">
            {pad(selected + 1)} / {pad(items.length)}
          </p>
          <AnimatePresence mode="wait" initial={false}>
            <motion.p key={name} className="proof-name" exit={{ opacity: 0, y: "-0.3em", transition: { duration: 0.2 } }}>
              {name.split(" ").map((word, index) => (
                <Fragment key={`${word}-${index}`}>
                  {index > 0 && " "}
                  <span className="proof-name-word">
                    <motion.span
                      initial={{ y: "105%", opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ duration: 0.6, ease: EASE, delay: index * 0.08 }}
                      className="inline-block"
                    >
                      {word}
                    </motion.span>
                  </span>
                </Fragment>
              ))}
            </motion.p>
          </AnimatePresence>
        </div>

        <div className="proof-dots">
          {items.map((item, index) => (
            <button
              key={item.src}
              type="button"
              onClick={() => scrollTo(index)}
              aria-current={index === selected ? "true" : undefined}
              className="proof-dot"
            >
              <span className="sr-only">
                Depoimento {index + 1}: {item.authorization.displayName}
              </span>
            </button>
          ))}
        </div>
      </div>
    </MotionConfig>
  );
}
