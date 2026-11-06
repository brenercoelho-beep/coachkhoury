import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildWaitlistMessage, formatBrazilianPhone, normalizeBrazilianPhone, validateWaitlist } from "./waitlist.ts";

describe("normalizeBrazilianPhone", () => {
  it("aceita celular e fixo com DDD, com ou sem +55 e pontuação", () => {
    assert.equal(normalizeBrazilianPhone("(62) 99999-8888"), "62999998888");
    assert.equal(normalizeBrazilianPhone("+55 62 99999 8888"), "62999998888");
    assert.equal(normalizeBrazilianPhone("62 3333-4444"), "6233334444");
  });

  it("recusa número sem DDD, curto demais, com DDD 0 ou celular sem o 9", () => {
    for (const value of ["99999-8888", "6299999", "(02) 99999-8888", "62899998888", "", "abc"]) {
      assert.equal(normalizeBrazilianPhone(value), null, value);
    }
  });
});

describe("validateWaitlist", () => {
  it("válido: nome limpo e WhatsApp só com dígitos", () => {
    assert.deepEqual(validateWaitlist({ name: "  Ana   Paula ", whatsapp: "(62) 99999-8888" }), {
      ok: true,
      data: { name: "Ana Paula", whatsapp: "62999998888" },
    });
  });

  it("aponta cada campo inválido", () => {
    const result = validateWaitlist({ name: "A", whatsapp: "123" });
    assert.equal(result.ok, false);
    assert.deepEqual(Object.keys(result.ok ? {} : result.errors).sort(), ["name", "whatsapp"]);
    assert.equal(validateWaitlist({ name: "12345", whatsapp: "62999998888" }).ok, false);
  });
});

describe("buildWaitlistMessage", () => {
  it("troca o nome no texto do cliente e acrescenta o WhatsApp formatado", () => {
    const message = buildWaitlistMessage(
      "Olá! Quero receber a planilha gratuita assim que sair. Meu nome é {nome}",
      "Meu WhatsApp: {whatsapp}",
      { name: "Ana", whatsapp: "62999998888" },
    );
    assert.equal(message, "Olá! Quero receber a planilha gratuita assim que sair. Meu nome é Ana\nMeu WhatsApp: (62) 99999-8888");
    assert.equal(formatBrazilianPhone("6233334444"), "(62) 3333-4444");
  });
});
