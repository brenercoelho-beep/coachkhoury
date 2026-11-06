import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from "react";
import { projectRoute, routeTimeline, toSvgPath, type LatLng } from "@/lib/route-geometry";

/*
 * Cena da localização: um "mapa" escuro em perspectiva (SVG + CSS 3D, sem biblioteca e sem mapa comercial).
 * Com `lineKind="straight"` (hoje: origem e destino geocodificados), a linha é RETA e tracejada entre os dois
 * pontos reais, com legenda dizendo que não é o trajeto. Com `lineKind="route"` (fornecedor de rotas, futuro),
 * desenha o trajeto real. Sequência: origem → destino → câmera abre → linha se desenha → `onDrawn`.
 * Sem `path`, a mesma sequência acontece sem linha: nenhuma posição ou linha é inventada.
 */

type Stage = "waiting" | "origin" | "destination" | "open" | "draw" | "drawn";

interface RouteSceneProps {
  /** Trajeto real; ausente enquanto o cálculo não volta. */
  path?: LatLng[];
  /** `straight`: reta geográfica entre os pontos (tracejada). `route`: trajeto real. */
  lineKind?: "straight" | "route";
  /** Legenda da linha (obrigatória para a reta: deixa claro que não é o trajeto). */
  lineCaption?: string;
  originLabel: string;
  originName: string;
  destinationLabel: string;
  destinationName: string;
  /** Rota já vista (voltando do resultado): mostra desenhada, sem repetir a sequência. */
  instant?: boolean;
  /** O local está definido e não haverá trajeto: a cena faz a sequência sem desenhar linha. */
  settled?: boolean;
  onDrawn: () => void;
}

const VIEW = {
  horizontal: { width: 1000, height: 520, padding: 90 },
  vertical: { width: 400, height: 560, padding: 70 },
} as const;

// Sem rota para desenhar, a câmera só termina de abrir antes da revelação.
const OPEN_SETTLE_MS = 700;

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export function RouteScene({
  path,
  lineKind = "route",
  lineCaption,
  originLabel,
  originName,
  destinationLabel,
  destinationName,
  instant = false,
  settled = false,
  onDrawn,
}: RouteSceneProps) {
  const gridId = useId();
  const glowId = useId();
  // Montado só no navegador, depois da escolha do local: dá para ler a tela e a preferência de movimento já no estado inicial.
  const [orientation] = useState<"horizontal" | "vertical">(() =>
    window.matchMedia("(min-width: 48rem)").matches ? "horizontal" : "vertical",
  );
  const [reduced] = useState(() => instant || window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [stage, setStage] = useState<Stage>(path ? (reduced ? "drawn" : "origin") : "waiting");
  const routeRef = useRef<SVGPathElement>(null);
  const glowRef = useRef<SVGPathElement>(null);
  const dotRef = useRef<SVGCircleElement>(null);
  const onDrawnRef = useRef(onDrawn);
  const view = VIEW[orientation];

  useEffect(() => {
    onDrawnRef.current = onDrawn;
  }, [onDrawn]);

  const projected = useMemo(() => (path ? projectRoute(path, { ...view, orientation }) : null), [path, view, orientation]);

  // Rota chegou (ou local definido sem rota): agenda as etapas. Tudo é cancelado se o componente sair.
  useEffect(() => {
    if (!path && !settled) return;
    const timeline = routeTimeline(reduced);
    if (reduced) {
      const timer = window.setTimeout(() => {
        setStage("drawn");
        onDrawnRef.current();
      }, 0);
      return () => clearTimeout(timer);
    }
    const timers = [
      window.setTimeout(() => setStage("origin"), 0),
      window.setTimeout(() => setStage("destination"), timeline.destination),
      window.setTimeout(() => setStage("open"), timeline.open),
      window.setTimeout(
        () => {
          if (path) {
            setStage("draw");
          } else {
            setStage("drawn");
            onDrawnRef.current();
          }
        },
        path ? timeline.draw : timeline.open + OPEN_SETTLE_MS,
      ),
    ];
    return () => timers.forEach(clearTimeout);
  }, [path, settled, reduced]);

  // Desenho: a linha nasce na origem e percorre a geometria real; um ponto acompanha a ponta.
  useEffect(() => {
    if (stage !== "draw") return;
    const route = routeRef.current;
    const glow = glowRef.current;
    const dot = dotRef.current;
    if (!route || !glow || !dot) return;
    // O traço usa pathLength=1 (offset de 1 a 0); o ponto usa o comprimento real da geometria.
    const length = route.getTotalLength();
    const { drawDuration } = routeTimeline(false);
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / drawDuration);
      const eased = easeInOut(progress);
      const offset = String(1 - eased);
      route.style.strokeDashoffset = offset;
      glow.style.strokeDashoffset = offset;
      const point = route.getPointAtLength(length * eased);
      dot.setAttribute("cx", String(point.x));
      dot.setAttribute("cy", String(point.y));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        setStage("drawn");
        onDrawnRef.current();
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [stage]);

  const d = projected ? toSvgPath(projected.points) : "";
  // Sem trajeto, a origem (ponto real) fica no centro do mapa.
  const origin = projected?.origin ?? ([view.width / 2, view.height / 2] as const);
  const camera = {
    "--ox": `${(origin[0] / view.width) * 100}%`,
    "--oy": `${(origin[1] / view.height) * 100}%`,
  } as CSSProperties;
  const shownStage = stage;
  const showDestination = shownStage !== "waiting" && shownStage !== "origin";
  // O traço só aparece inteiro depois do desenho; antes (inclusive no primeiro quadro com a rota), fica oculto.
  const routeStyle = { strokeDasharray: 1, strokeDashoffset: shownStage === "drawn" ? 0 : 1 };

  return (
    <div className="pv-scene" data-stage={shownStage} data-orientation={orientation} data-line={lineKind} aria-hidden="true">
      <div className="pv-scene-labels">
        <p className="pv-scene-label pv-scene-label-origin">
          <span className="eyebrow text-fg-muted">{originLabel}</span>
          <span className="pv-scene-name font-display">{originName}</span>
        </p>
        <p className="pv-scene-label pv-scene-label-destination" data-visible={showDestination ? "" : undefined}>
          <span className="eyebrow text-fg-muted">{destinationLabel}</span>
          <span className="pv-scene-name font-display">{destinationName}</span>
        </p>
      </div>

      <div className="pv-scene-viewport" style={{ aspectRatio: `${view.width} / ${view.height}` }}>
        <div className="pv-scene-camera" style={camera}>
          <svg viewBox={`0 0 ${view.width} ${view.height}`} className="pv-scene-map" preserveAspectRatio="xMidYMid meet">
            <defs>
              {/* Malha de pontos (não linhas): referência de escala discreta, sem cara de painel. */}
              <pattern id={gridId} width="28" height="28" patternUnits="userSpaceOnUse">
                <circle cx="14" cy="14" r="1.1" fill="currentColor" />
              </pattern>
              <filter id={glowId} x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="6" />
              </filter>
            </defs>
            <rect width={view.width} height={view.height} fill={`url(#${gridId})`} className="pv-scene-grid" />

            {/* Anéis de referência em torno da origem (decorativos, sem escala). */}
            {stage !== "waiting" && (
              <g className="pv-scene-rings">
                <circle cx={origin[0]} cy={origin[1]} r={view.width * 0.18} />
                <circle cx={origin[0]} cy={origin[1]} r={view.width * 0.36} />
              </g>
            )}
            {!projected && stage !== "waiting" && (
              <circle className="pv-scene-point pv-scene-point-origin" cx={origin[0]} cy={origin[1]} r="7" />
            )}
            {projected && (
              <>
                <path
                  ref={glowRef}
                  d={d}
                  className="pv-scene-route-glow"
                  filter={`url(#${glowId})`}
                  style={routeStyle}
                  pathLength={1}
                />
                <path
                  ref={routeRef}
                  d={d}
                  className="pv-scene-route"
                  style={routeStyle}
                  pathLength={1}
                />
                <circle className="pv-scene-point pv-scene-point-origin" cx={projected.origin[0]} cy={projected.origin[1]} r="7" />
                {showDestination && (
                  <circle
                    className="pv-scene-point pv-scene-point-destination"
                    cx={projected.destination[0]}
                    cy={projected.destination[1]}
                    r="7"
                  />
                )}
                {stage === "draw" && (
                  <circle ref={dotRef} className="pv-scene-runner" cx={projected.origin[0]} cy={projected.origin[1]} r="5" />
                )}
              </>
            )}
          </svg>
        </div>
      </div>
      {projected && lineCaption && <p className="pv-scene-caption">{lineCaption}</p>}
    </div>
  );
}
