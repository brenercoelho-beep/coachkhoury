import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatDistance, normalizeQuery } from "./places.ts";

describe("validação de entrada", () => {
  it("busca: 3 a 120 caracteres, espaços normalizados", () => {
    assert.equal(normalizeQuery("  Smart   Fit Bueno "), "Smart Fit Bueno");
    assert.equal(normalizeQuery("ab"), null);
    assert.equal(normalizeQuery("a".repeat(121)), null);
    assert.equal(normalizeQuery(42), null);
  });
});

describe("formato da distância", () => {
  it("vírgula decimal e no máximo 1 casa", () => {
    assert.equal(formatDistance(12.8), "12,8 km");
    assert.equal(formatDistance(3), "3 km");
  });
});
