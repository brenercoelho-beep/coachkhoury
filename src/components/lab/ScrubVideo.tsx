"use client";

import { useEffect, useRef } from "react";
import { observeIntroProgress, prefersReducedMotion } from "./intro-progress";

/*
 * EXPERIMENTAL (rota /hero-test). O MP4 atual com o tempo controlado pelo scroll (currentTime),
 * para comparar com a sequência de quadros no mesmo intervalo. Também carrega no celular.
 */
export function ScrubVideo({ src }: { src: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || prefersReducedMotion()) return;

    const started = performance.now();
    let pending: number | undefined;
    let stopped = false;
    let stopProgress: (() => void) | undefined;

    const seek = (time: number) => {
      video.dataset.target = time.toFixed(3);
      if (video.seeking) {
        pending = time;
        return;
      }
      video.currentTime = time;
    };

    const onSeeked = () => {
      video.dataset.current = video.currentTime.toFixed(3);
      video.dataset.seeks = String(Number(video.dataset.seeks ?? 0) + 1);
      if (pending !== undefined) {
        const next = pending;
        pending = undefined;
        video.currentTime = next;
      }
    };

    const onReady = () => {
      video.dataset.readyMs = String(Math.round(performance.now() - started));
      video.style.opacity = "1";
    };

    video.addEventListener("seeked", onSeeked);
    video.addEventListener("canplaythrough", onReady, { once: true });
    video.src = src;

    void observeIntroProgress(video, (progress) => {
      if (Number.isFinite(video.duration)) seek(progress * (video.duration - 0.05));
    }).then((stop) => {
      if (stopped) stop();
      else stopProgress = stop;
    });

    return () => {
      stopped = true;
      stopProgress?.();
      video.removeEventListener("seeked", onSeeked);
      video.removeAttribute("src");
      video.load();
    };
  }, [src]);

  return (
    <video
      ref={videoRef}
      data-lab="mp4-scrub"
      className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-500"
      muted
      playsInline
      preload="auto"
    />
  );
}
