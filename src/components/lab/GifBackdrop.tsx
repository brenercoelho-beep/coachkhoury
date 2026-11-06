"use client";

import { useEffect, useRef } from "react";
import { portraitPhoneQuery, prefersReducedMotion } from "./intro-progress";

/*
 * EXPERIMENTAL (rota /hero-test). GIF animado da mesma cena (8 s, 120 quadros). O navegador não
 * expõe controle de quadro de GIF: ele toca sozinho, sem relação com o scroll.
 */
const sources = { desktop: "/lab/hero-test/gif/khoury-d-lite.gif", mobile: "/lab/hero-test/gif/khoury-m-lite.gif" };

export function GifBackdrop() {
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const image = imageRef.current;
    if (!image || prefersReducedMotion()) return;
    const started = performance.now();
    image.onload = () => {
      image.dataset.readyMs = String(Math.round(performance.now() - started));
      image.style.opacity = "1";
    };
    image.src = window.matchMedia(portraitPhoneQuery).matches ? sources.mobile : sources.desktop;
    return () => {
      image.onload = null;
      image.removeAttribute("src");
    };
  }, []);

  return (
    // eslint-disable-next-line @next/next/no-img-element -- GIF animado: o otimizador do Next não serve aqui.
    <img
      ref={imageRef}
      data-lab="gif"
      alt=""
      className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-500"
    />
  );
}
