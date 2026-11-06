"use client";

import { useEffect, useRef } from "react";
import { observeIntroProgress, portraitPhoneQuery, prefersReducedMotion } from "./intro-progress";

/*
 * EXPERIMENTAL (rota /hero-test). Sequência de quadros AVIF/WebP desenhada num <canvas> conforme o
 * progresso do scroll. Carga progressiva (do grosso para o fino) e só uma janela de quadros
 * decodificados em memória; o resto fica como arquivo comprimido (Blob).
 */

const COUNT = 120;
const CONCURRENCY = 6;
const sets = {
  desktop: { dir: "/lab/hero-test/frames/d", maxBitmaps: 24 },
  mobile: { dir: "/lab/hero-test/frames/m", maxBitmaps: 40 },
} as const;

export type FrameFormat = "auto" | "avif" | "webp";

/** 0, 16, 32… depois 8, 24… até cobrir todos: qualquer ponto do scroll ganha um quadro próximo cedo. */
function loadOrder() {
  const order: number[] = [];
  const seen = new Set<number>();
  for (const step of [16, 8, 4, 2, 1]) {
    for (let i = 0; i < COUNT; i += step) {
      if (!seen.has(i)) {
        seen.add(i);
        order.push(i);
      }
    }
  }
  if (!seen.has(COUNT - 1)) order.push(COUNT - 1);
  return order;
}

const name = (index: number, format: "avif" | "webp") => `f${String(index).padStart(3, "0")}.${format}`;

export function FrameSequence({ format }: { format: FrameFormat }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context || prefersReducedMotion()) return;

    const started = performance.now();
    const set = window.matchMedia(portraitPhoneQuery).matches ? sets.mobile : sets.desktop;
    const blobs: (Blob | undefined)[] = Array(COUNT);
    const bitmaps = new Map<number, ImageBitmap>();
    const decoding = new Map<number, Promise<ImageBitmap | undefined>>();
    const controller = new AbortController();
    let active: "avif" | "webp" = format === "webp" ? "webp" : "avif";
    let target = 0;
    let shown = -1;
    let loaded = 0;
    let stopped = false;
    let stopProgress: (() => void) | undefined;

    canvas.dataset.set = set === sets.mobile ? "mobile" : "desktop";

    const nearestLoaded = (index: number) => {
      for (let distance = 0; distance < COUNT; distance++) {
        if (blobs[index - distance]) return index - distance;
        if (blobs[index + distance]) return index + distance;
      }
      return -1;
    };

    const evict = () => {
      while (bitmaps.size > set.maxBitmaps) {
        let farthest = -1;
        for (const key of bitmaps.keys()) {
          if (farthest === -1 || Math.abs(key - target) > Math.abs(farthest - target)) farthest = key;
        }
        bitmaps.get(farthest)?.close();
        bitmaps.delete(farthest);
      }
    };

    const decode = (index: number) => {
      const cached = bitmaps.get(index);
      if (cached) return Promise.resolve(cached);
      const pending = decoding.get(index);
      if (pending) return pending;
      const blob = blobs[index];
      if (!blob) return Promise.resolve(undefined);
      const promise = createImageBitmap(blob)
        .then((bitmap) => {
          if (stopped) {
            bitmap.close();
            return undefined;
          }
          bitmaps.set(index, bitmap);
          evict();
          return bitmap;
        })
        .catch(() => undefined)
        .finally(() => decoding.delete(index));
      decoding.set(index, promise);
      return promise;
    };

    const paint = (bitmap: ImageBitmap, index: number) => {
      const scale = Math.max(canvas.width / bitmap.width, canvas.height / bitmap.height);
      const width = bitmap.width * scale;
      const height = bitmap.height * scale;
      context.drawImage(bitmap, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
      shown = index;
      canvas.dataset.frame = String(index);
      if (!canvas.dataset.firstMs) {
        canvas.dataset.firstMs = String(Math.round(performance.now() - started));
        canvas.style.opacity = "1";
      }
    };

    const render = () => {
      const index = nearestLoaded(target);
      if (index === -1) return;
      const bitmap = bitmaps.get(index);
      if (bitmap) {
        if (index !== shown) paint(bitmap, index);
      } else {
        void decode(index).then((decoded) => {
          if (decoded && nearestLoaded(target) === index) paint(decoded, index);
        });
      }
      // Pré-decodifica os vizinhos para o próximo passo do scroll não esperar a decodificação.
      for (const offset of [1, -1, 2, -2, 3]) {
        const neighbour = index + offset;
        if (neighbour >= 0 && neighbour < COUNT && blobs[neighbour]) void decode(neighbour);
      }
    };

    const resize = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      shown = -1;
      render();
    });
    resize.observe(canvas);

    const fetchFrame = async (index: number) => {
      const response = await fetch(`${set.dir}/${active}/${name(index, active)}`, { signal: controller.signal });
      if (!response.ok) throw new Error(String(response.status));
      blobs[index] = await response.blob();
      loaded++;
      canvas.dataset.loaded = String(loaded);
    };

    const load = async () => {
      const order = loadOrder();
      // O primeiro quadro decide o formato: sem suporte a AVIF, a sequência toda vai em WebP.
      const first = order.shift() ?? 0;
      await fetchFrame(first);
      if (format === "auto" && !(await decode(first))) {
        blobs[first] = undefined;
        loaded = 0;
        active = "webp";
        await fetchFrame(first);
      }
      canvas.dataset.format = active;
      render();
      const queue = [...order];
      await Promise.all(
        Array.from({ length: CONCURRENCY }, async () => {
          while (queue.length && !stopped) {
            const index = queue.shift();
            if (index === undefined) break;
            await fetchFrame(index);
            if (Math.abs(index - target) < Math.abs(shown - target)) render();
          }
        }),
      );
      canvas.dataset.readyMs = String(Math.round(performance.now() - started));
      render();
    };

    load().catch(() => {
      // Falha de rede ou abort: o pôster embaixo do canvas continua visível.
    });

    void observeIntroProgress(canvas, (progress) => {
      target = Math.round(progress * (COUNT - 1));
      canvas.dataset.target = String(target);
      render();
    }).then((stop) => {
      if (stopped) stop();
      else stopProgress = stop;
    });

    return () => {
      stopped = true;
      controller.abort();
      resize.disconnect();
      stopProgress?.();
      for (const bitmap of bitmaps.values()) bitmap.close();
      bitmaps.clear();
      // Métricas e visibilidade da rodada anterior não podem contaminar a próxima.
      for (const key of Object.keys(canvas.dataset)) delete canvas.dataset[key];
      canvas.style.opacity = "";
    };
  }, [format]);

  return (
    <canvas
      ref={canvasRef}
      data-lab="frames"
      className="absolute inset-0 size-full opacity-0 transition-opacity duration-500"
    />
  );
}
