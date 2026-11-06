import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildWhatsAppUrl } from "./whatsapp.ts";

describe("buildWhatsAppUrl", () => {
  it("remove formatação e mantém só os dígitos", () => {
    assert.equal(buildWhatsAppUrl("+55 (11) 91234-5678"), "https://wa.me/5511912345678");
  });

  it("codifica a mensagem pré-preenchida", () => {
    assert.equal(
      buildWhatsAppUrl("5511912345678", "Olá, Coach! Quero saber & conversar"),
      "https://wa.me/5511912345678?text=Ol%C3%A1%2C%20Coach!%20Quero%20saber%20%26%20conversar",
    );
  });

  it("rejeita número curto ou longo demais", () => {
    assert.throws(() => buildWhatsAppUrl("12345"));
    assert.throws(() => buildWhatsAppUrl("1234567890123456"));
  });
});
