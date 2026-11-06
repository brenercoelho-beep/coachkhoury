import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { compact } from "./place-search.ts";

describe("compact", () => {
  it("só letras e números, sem acento e sem caixa", () => {
    assert.equal(compact(" Aparecida de Goiânia "), "aparecidadegoiania");
    assert.equal(compact("K30X CrossFit"), "k30xcrossfit");
  });
});
