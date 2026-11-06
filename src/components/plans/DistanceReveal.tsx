import { useEffect, useState } from "react";
import { formatDistance } from "@/lib/places";

interface DistanceRevealProps {
  /** Voltando do resultado: o número aparece pronto, sem recontar. */
  instant?: boolean;
  distanceKm: number;
  title: string;
  caption: string;
}

// Curta: é uma revelação, não uma espera. Com movimento reduzido, o número aparece direto.
const COUNT_MS = 1000;
const easeOut = (t: number) => 1 - (1 - t) ** 3;
// Mesmo formato do resumo e do WhatsApp (formatDistance): "12,8" e "12".
const number = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });

/** "Distância estimada" + a distância contando de 0 até o valor final, em tipografia de destaque. */
export function DistanceReveal({
  instant = false,
  distanceKm,
  title,
  caption,
}: DistanceRevealProps) {
  // Só é montado depois do cálculo (no navegador): dá para ler a preferência de movimento já no estado inicial.
  const [reduced] = useState(() => instant || window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [shown, setShown] = useState(reduced ? distanceKm : 0);

  useEffect(() => {
    if (reduced) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / COUNT_MS);
      setShown(distanceKm * easeOut(progress));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [distanceKm, reduced]);

  return (
    <div className="pv-distance">
      <p className="eyebrow text-accent-text">{title}</p>
      {/* O número animado é visual; leitores de tela recebem só o valor final. */}
      <p className={`pv-distance-value font-display ${distanceKm >= 100 ? "pv-distance-value-long" : ""}`} aria-hidden="true">
        {number.format(shown)}
        <span className="pv-distance-unit">km</span>
      </p>
      <p className="sr-only">{formatDistance(distanceKm)}</p>
      <p className="mt-3 text-fg-muted">{caption}</p>
    </div>
  );
}
