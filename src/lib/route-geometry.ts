/*
 * Geometria da rota real devolvida pelo Google (Routes API, encoded polyline): decodificação,
 * simplificação e projeção para a cena do configurador. Funções puras, testáveis com `node --test`.
 * Nada aqui inventa trajeto: sem polyline válida, não há linha.
 */

/** [latitude, longitude] */
export type LatLng = [number, number];
/** [x, y] em unidades do viewBox SVG */
export type Point = [number, number];

/**
 * Decodifica o "Encoded Polyline Algorithm Format" do Google (precisão 1e-5).
 * Lança erro se a string for inválida, truncada ou gerar coordenadas fora do globo.
 */
export function decodePolyline(encoded: string): LatLng[] {
  const points: LatLng[] = [];
  let index = 0;
  let lat = 0;
  let lng = 0;

  const next = (): number => {
    let result = 0;
    let shift = 0;
    let byte: number;
    do {
      if (index >= encoded.length) throw new Error("Polyline truncada");
      byte = encoded.charCodeAt(index++) - 63;
      if (byte < 0 || byte > 63) throw new Error("Caractere inválido na polyline");
      result |= (byte & 0x1f) << shift;
      shift += 5;
      if (shift > 30) throw new Error("Valor inválido na polyline");
    } while (byte >= 0x20);
    return result & 1 ? ~(result >> 1) : result >> 1;
  };

  while (index < encoded.length) {
    lat += next();
    lng += next();
    const point: LatLng = [lat / 1e5, lng / 1e5];
    if (Math.abs(point[0]) > 90 || Math.abs(point[1]) > 180) throw new Error("Coordenada fora do globo");
    points.push(point);
  }
  if (points.length < 2) throw new Error("Polyline com menos de 2 pontos");
  return points;
}

const METERS_PER_DEGREE_LAT = 110_540;
const METERS_PER_DEGREE_LNG = 111_320;

/** Plano local em metros (equiretangular em torno do primeiro ponto): suficiente para rotas urbanas. */
function toMeters(points: LatLng[]): Point[] {
  const [lat0, lng0] = points[0] ?? [0, 0];
  const cos = Math.cos((lat0 * Math.PI) / 180);
  return points.map(([lat, lng]) => [(lng - lng0) * METERS_PER_DEGREE_LNG * cos, (lat - lat0) * METERS_PER_DEGREE_LAT]);
}

function distanceToSegment([px, py]: Point, [ax, ay]: Point, [bx, by]: Point): number {
  const dx = bx - ax;
  const dy = by - ay;
  const lengthSq = dx * dx + dy * dy;
  const t = lengthSq === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lengthSq));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

/** Douglas–Peucker (iterativo): remove pontos que desviam menos que `toleranceMeters` da linha. Mantém as pontas. */
export function simplifyPath(points: LatLng[], toleranceMeters: number): LatLng[] {
  if (points.length <= 2) return points;
  const xy = toMeters(points);
  const keep = new Uint8Array(points.length);
  keep[0] = 1;
  keep[points.length - 1] = 1;
  const stack: [number, number][] = [[0, points.length - 1]];

  while (stack.length > 0) {
    const [start, end] = stack.pop() as [number, number];
    let farthest = -1;
    let maxDistance = toleranceMeters;
    for (let i = start + 1; i < end; i++) {
      const distance = distanceToSegment(xy[i] as Point, xy[start] as Point, xy[end] as Point);
      if (distance > maxDistance) {
        maxDistance = distance;
        farthest = i;
      }
    }
    if (farthest !== -1) {
      keep[farthest] = 1;
      stack.push([start, farthest], [farthest, end]);
    }
  }
  return points.filter((_, i) => keep[i] === 1);
}

/**
 * Simplifica até caber em `maxPoints`, aumentando a tolerância aos poucos (preserva a forma geral).
 * Se nem assim couber (trajetos patológicos), amostra uniformemente mantendo as pontas: o teto é garantido.
 */
export function limitPath(points: LatLng[], maxPoints: number, initialToleranceMeters = 10): LatLng[] {
  let tolerance = initialToleranceMeters;
  let result = simplifyPath(points, tolerance);
  while (result.length > maxPoints && tolerance < 100_000) {
    tolerance *= 2;
    result = simplifyPath(points, tolerance);
  }
  if (result.length > maxPoints) {
    const step = (result.length - 1) / (maxPoints - 1);
    result = Array.from({ length: maxPoints }, (_, i) => result[Math.round(i * step)] as LatLng);
  }
  return result.map(([lat, lng]) => [Math.round(lat * 1e5) / 1e5, Math.round(lng * 1e5) / 1e5]);
}

export interface ProjectedRoute {
  points: Point[];
  origin: Point;
  destination: Point;
}

/**
 * Projeta a rota no viewBox, girando o mapa (rotação rígida, sem deformar o trajeto) para que a origem fique
 * à esquerda e o destino à direita (`horizontal`) ou origem em cima e destino embaixo (`vertical`), e
 * escalando para caber com `padding`.
 */
export function projectRoute(
  path: LatLng[],
  box: { width: number; height: number; padding: number; orientation: "horizontal" | "vertical" },
): ProjectedRoute {
  // y do mapa cresce para o norte; na tela, para baixo.
  const xy = toMeters(path).map(([x, y]): Point => [x, -y]);
  const first = xy[0] as Point;
  const last = xy[xy.length - 1] as Point;
  const current = Math.atan2(last[1] - first[1], last[0] - first[0]);
  const target = box.orientation === "horizontal" ? 0 : Math.PI / 2;
  const angle = target - current;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const rotated = xy.map(([x, y]): Point => [x * cos - y * sin, x * sin + y * cos]);

  const xs = rotated.map((p) => p[0]);
  const ys = rotated.map((p) => p[1]);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const spanX = Math.max(...xs) - minX;
  const spanY = Math.max(...ys) - minY;
  const innerW = box.width - box.padding * 2;
  const innerH = box.height - box.padding * 2;
  const scale = Math.min(spanX > 0 ? innerW / spanX : Infinity, spanY > 0 ? innerH / spanY : Infinity);
  const safeScale = Number.isFinite(scale) ? scale : 1;
  const offsetX = box.padding + (innerW - spanX * safeScale) / 2;
  const offsetY = box.padding + (innerH - spanY * safeScale) / 2;

  const points = rotated.map(([x, y]): Point => [
    Math.round((offsetX + (x - minX) * safeScale) * 10) / 10,
    Math.round((offsetY + (y - minY) * safeScale) * 10) / 10,
  ]);
  return { points, origin: points[0] as Point, destination: points[points.length - 1] as Point };
}

export function toSvgPath(points: Point[]): string {
  return points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x} ${y}`).join(" ");
}

/**
 * Roteiro da revelação, em ms a partir da rota disponível: destino aparece → câmera abre → rota se desenha
 * (com um ponto percorrendo). Com movimento reduzido, tudo de uma vez.
 */
export function routeTimeline(reducedMotion: boolean) {
  return reducedMotion
    ? { destination: 0, open: 0, draw: 0, drawDuration: 0 }
    : { destination: 450, open: 850, draw: 1350, drawDuration: 1700 };
}
