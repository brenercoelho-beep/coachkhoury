import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  formatDistance,
  isPlaceId,
  isPlacesEnabled,
  isSessionToken,
  normalizeAddress,
  normalizeQuery,
  parseAutocompleteResponse,
  parseRouteResponse,
} from "./places.ts";

describe("busca automática disponível", () => {
  it("só com a chave no servidor; vazia ou ausente = modo sem Google (nenhuma chamada)", () => {
    assert.equal(isPlacesEnabled({}), false);
    assert.equal(isPlacesEnabled({ GOOGLE_MAPS_API_KEY: "" }), false);
    assert.equal(isPlacesEnabled({ GOOGLE_MAPS_API_KEY: "   " }), false);
    assert.equal(isPlacesEnabled({ GOOGLE_MAPS_API_KEY: "chave-de-teste" }), true);
    // Variável pública não conta: a chave nunca pode ir para o navegador.
    assert.equal(isPlacesEnabled({ NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: "chave-de-teste" }), false);
  });
});

describe("validação de entrada", () => {
  it("endereço: 5 a 200 caracteres, espaços normalizados, só texto", () => {
    assert.equal(normalizeAddress("  Rua 10,   100  Goiânia "), "Rua 10, 100 Goiânia");
    assert.equal(normalizeAddress("Rua"), null);
    assert.equal(normalizeAddress("a".repeat(201)), null);
    assert.equal(normalizeAddress(42), null);
    assert.equal(normalizeAddress(undefined), null);
  });

  it("busca: 3 a 120 caracteres, espaços normalizados", () => {
    assert.equal(normalizeQuery("  Smart   Fit Bueno "), "Smart Fit Bueno");
    assert.equal(normalizeQuery("ab"), null);
    assert.equal(normalizeQuery("a".repeat(121)), null);
    assert.equal(normalizeQuery(42), null);
  });

  it("placeId e token de sessão", () => {
    assert.ok(isPlaceId("ChIJN1t_tDeuEmsRUsoyG83frY4"));
    assert.ok(!isPlaceId("ChIJ<script>"));
    assert.ok(!isPlaceId("curto"));
    assert.ok(isSessionToken("3f2b8c1e-9d4a-4c6b-8e2f-1a2b3c4d5e6f"));
    assert.ok(!isSessionToken("token-qualquer"));
  });
});

describe("respostas do Google", () => {
  it("autocomplete: nome principal + endereço secundário; ignora itens incompletos", () => {
    const json = {
      suggestions: [
        {
          placePrediction: {
            placeId: "ChIJ_academia_0001",
            text: { text: "Academia X, Rua Exemplo, 100" },
            structuredFormat: { mainText: { text: "Academia X" }, secondaryText: { text: "Rua Exemplo, 100" } },
          },
        },
        { placePrediction: { placeId: "ChIJ_sem_nome_002" } },
        { queryPrediction: { text: { text: "academia" } } },
      ],
    };
    assert.deepEqual(parseAutocompleteResponse(json), [
      { placeId: "ChIJ_academia_0001", name: "Academia X", address: "Rua Exemplo, 100" },
    ]);
    assert.deepEqual(parseAutocompleteResponse({}), []);
    assert.throws(() => parseAutocompleteResponse({ suggestions: "x" }));
  });

  it("rota válida: metros → km com uma casa; duração em minutos", () => {
    assert.deepEqual(parseRouteResponse({ routes: [{ distanceMeters: 12_843, duration: "1520s" }] }), {
      distanceKm: 12.8,
      durationMinutes: 25,
    });
    assert.deepEqual(parseRouteResponse({ routes: [{ distanceMeters: 900 }] }), { distanceKm: 0.9 });
  });

  it("rota com polyline real → trajeto decodificado; ausente ou inválida → sem trajeto, distância mantida", () => {
    const withLine = parseRouteResponse({
      routes: [{ distanceMeters: 1000, duration: "120s", polyline: { encodedPolyline: "_p~iF~ps|U_ulLnnqC_mqNvxq`@" } }],
    });
    assert.deepEqual(withLine?.path, [[38.5, -120.2], [40.7, -120.95], [43.252, -126.453]]);
    const without = parseRouteResponse({ routes: [{ distanceMeters: 1000 }] });
    assert.equal(without?.path, undefined);
    const invalid = parseRouteResponse({ routes: [{ distanceMeters: 1000, polyline: { encodedPolyline: "não é polyline" } }] });
    assert.equal(invalid?.path, undefined);
    assert.equal(invalid?.distanceKm, 1);
    const huge = parseRouteResponse({ routes: [{ distanceMeters: 1000, polyline: { encodedPolyline: "?".repeat(100_001) } }] });
    assert.equal(huge?.path, undefined);
  });

  it("sem rota → null; distância inválida → erro (nunca uma distância inventada)", () => {
    assert.equal(parseRouteResponse({}), null);
    assert.equal(parseRouteResponse({ routes: [] }), null);
    assert.throws(() => parseRouteResponse({ routes: [{ distanceMeters: -5 }] }));
    assert.throws(() => parseRouteResponse({ routes: [{ distanceMeters: "12" }] }));
    assert.throws(() => parseRouteResponse({ routes: [{}] }));
  });

  it("formata a distância em pt-BR", () => {
    assert.equal(formatDistance(12.8), "12,8 km");
    assert.equal(formatDistance(3), "3 km");
  });
});
