import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { decodePolyline, limitPath, projectRoute, routeTimeline, simplifyPath, toSvgPath, type LatLng } from "./route-geometry.ts";

// Exemplo oficial da documentação do Google ("Encoded Polyline Algorithm Format").
const GOOGLE_EXAMPLE = "_p~iF~ps|U_ulLnnqC_mqNvxq`@";

describe("polyline", () => {
  it("decodifica o exemplo oficial do Google", () => {
    assert.deepEqual(decodePolyline(GOOGLE_EXAMPLE), [
      [38.5, -120.2],
      [40.7, -120.95],
      [43.252, -126.453],
    ]);
  });

  it("polyline inválida, truncada ou com um ponto só → erro (nunca um trajeto inventado)", () => {
    assert.throws(() => decodePolyline("_p~iF~ps|U_ulLnnqC_mqNvxq"));
    assert.throws(() => decodePolyline("abc def"));
    assert.throws(() => decodePolyline("_p~iF~ps|U"));
    assert.throws(() => decodePolyline(""));
  });
});

describe("simplificação", () => {
  // Linha reta em Goiânia com pontos intermediários colineares + um desvio real.
  const straight: LatLng[] = Array.from({ length: 50 }, (_, i) => [-16.75 + i * 0.0002, -49.32]);
  const withDetour: LatLng[] = [...straight.slice(0, 25), [-16.745, -49.31], ...straight.slice(25)];

  it("remove pontos que não mudam a forma e mantém as pontas", () => {
    const result = simplifyPath(straight, 5);
    assert.equal(result.length, 2);
    assert.deepEqual(result[0], straight[0]);
    assert.deepEqual(result.at(-1), straight.at(-1));
  });

  it("preserva desvios reais acima da tolerância", () => {
    assert.ok(simplifyPath(withDetour, 5).some(([lat, lng]) => lat === -16.745 && lng === -49.31));
  });

  it("garante o teto de pontos mesmo em trajetos patológicos (amostragem mantendo as pontas)", () => {
    const pathological: LatLng[] = Array.from({ length: 2000 }, (_, i) => [i % 2 ? 10 : -10, -50 + i * 0.05]);
    const limited = limitPath(pathological, 160);
    assert.equal(limited.length, 160);
    assert.deepEqual(limited[0], pathological[0]);
    assert.deepEqual(limited.at(-1), pathological.at(-1));
  });

  it("limita a quantidade de pontos aumentando a tolerância", () => {
    const zigzag: LatLng[] = Array.from({ length: 1000 }, (_, i) => [-16.75 + i * 0.0001, -49.32 + (i % 2) * 0.002]);
    const limited = limitPath(zigzag, 160);
    assert.ok(limited.length <= 160 && limited.length >= 2);
    assert.deepEqual(limited[0], zigzag[0]);
  });
});

describe("projeção na cena", () => {
  const path: LatLng[] = [
    [-16.7481242, -49.3194995],
    [-16.73, -49.30],
    [-16.70, -49.27],
  ];

  it("desktop: origem à esquerda, destino à direita, dentro do viewBox", () => {
    const { origin, destination, points } = projectRoute(path, { width: 1000, height: 520, padding: 90, orientation: "horizontal" });
    assert.ok(origin[0] < destination[0]);
    assert.ok(Math.abs(origin[1] - destination[1]) < 1);
    for (const [x, y] of points) assert.ok(x >= 89 && x <= 911 && y >= 89 && y <= 431);
  });

  it("celular: origem em cima, destino embaixo", () => {
    const { origin, destination } = projectRoute(path, { width: 400, height: 560, padding: 70, orientation: "vertical" });
    assert.ok(origin[1] < destination[1]);
    assert.ok(Math.abs(origin[0] - destination[0]) < 1);
  });

  it("gera o caminho SVG a partir dos pontos projetados", () => {
    assert.equal(toSvgPath([[0, 0], [10, 5]]), "M0 0 L10 5");
  });
});

describe("roteiro da animação", () => {
  it("destino → abertura → desenho, em ordem e curto", () => {
    const t = routeTimeline(false);
    assert.ok(t.destination < t.open && t.open < t.draw);
    assert.ok(t.draw + t.drawDuration <= 3500);
  });

  it("movimento reduzido: tudo imediato, sem desenho progressivo", () => {
    assert.deepEqual(routeTimeline(true), { destination: 0, open: 0, draw: 0, drawDuration: 0 });
  });
});
