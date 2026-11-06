/*
 * EXPERIMENTAL (rota /hero-test). Progresso 0 → 1 da abertura, no mesmo intervalo de scroll e com o
 * mesmo `scrub` da linha do tempo do logo (hero-intro-motion.ts), para o fundo andar junto com ele.
 */
export async function observeIntroProgress(element: Element, onProgress: (progress: number) => void) {
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
  gsap.registerPlugin(ScrollTrigger);

  const spacer = element.closest(".intro")?.querySelector('[data-intro="spacer"]');
  if (!spacer) return () => {};

  const desktop = window.matchMedia("(min-width: 48rem)").matches;
  const state = { progress: 0 };
  const tween = gsap.to(state, {
    progress: 1,
    ease: "none",
    scrollTrigger: { trigger: spacer, start: "top bottom", end: "bottom bottom", scrub: desktop ? 0.9 : 0.5 },
    onUpdate: () => onProgress(state.progress),
  });

  return () => {
    tween.scrollTrigger?.kill();
    tween.kill();
  };
}

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Celular em retrato usa o recorte vertical; o resto usa o quadro inteiro. */
export const portraitPhoneQuery = "(max-width: 47.99rem) and (orientation: portrait)";
