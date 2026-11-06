import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { haversineKm, roundKm } from "./providers.ts";

const k30x = { latitude: -16.7481242, longitude: -49.3194995 };

describe("distância em linha reta (Haversine, só para o script da base)", () => {
  it("casos conhecidos", () => {
    assert.equal(haversineKm(k30x, k30x), 0);
    // 1 grau de latitude ≈ 111,2 km.
    assert.equal(roundKm(haversineKm({ latitude: 0, longitude: 0 }, { latitude: 1, longitude: 0 })), 111.2);
    // Goiânia (Praça Cívica) → Brasília (Esplanada): ~178 km em linha reta.
    const km = haversineKm({ latitude: -16.6799, longitude: -49.2550 }, { latitude: -15.7975, longitude: -47.8645 });
    assert.ok(km > 175 && km < 181, String(km));
  });

  it("arredonda a 0,1 km", () => {
    assert.equal(roundKm(5.04), 5);
    assert.equal(roundKm(5.05), 5.1);
    assert.equal(roundKm(25.149), 25.1);
  });
});
