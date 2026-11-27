import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { PLANILHAS } from "../config/planilha.ts";
import { site } from "../content/site.ts";
import { buildDownloadMessage, firstName, parseStoredLead } from "./free-downloads.ts";

describe("buildDownloadMessage", () => {
  const { message, phoneLine } = site.leadMagnet.downloads;
  const lead = { name: "Ana Paula", whatsapp: "62999998888" };

  it("monta a mensagem de cada uma das 4 planilhas com o nome e o WhatsApp da pessoa", () => {
    const expected = {
      "musculacao-feminina": "Musculação Feminina",
      "musculacao-masculina": "Musculação Masculina",
      "cross-training-feminina": "Cross Training Feminina",
      "cross-training-masculina": "Cross Training Masculina",
    };
    assert.equal(PLANILHAS.length, 4);
    for (const planilha of PLANILHAS) {
      const title = expected[planilha.id as keyof typeof expected];
      assert.equal(planilha.title, title, planilha.id);
      assert.equal(
        buildDownloadMessage(message, phoneLine, lead, planilha.title),
        `Olá, Coach Khoury! Aqui é Ana Paula. Fiz o download da sua planilha de 15 dias de ${title}, vou iniciar e qualquer dúvida te chamo aqui!\nMeu WhatsApp: (62) 99999-8888`,
      );
    }
  });

  it("nome com padrões especiais do replace ($&, $') entra literal", () => {
    assert.equal(
      buildDownloadMessage("Aqui é {nome}. {planilha}", "Tel: {whatsapp}", { name: "Ana $& $'", whatsapp: "6233334444" }, "Musculação Feminina"),
      "Aqui é Ana $& $'. Musculação Feminina\nTel: (62) 3333-4444",
    );
  });

  it("cada planilha aponta para o próprio arquivo, sem espaço nem acento", () => {
    for (const planilha of PLANILHAS) {
      assert.equal(planilha.href, `/downloads/planilhas/planilha-15-dias-${planilha.id}.pdf`);
      assert.match(planilha.downloadName, /^[a-z0-9-]+\.pdf$/);
    }
  });
});

describe("firstName", () => {
  it("primeira palavra do nome", () => {
    assert.equal(firstName("  Ana Paula Souza "), "Ana");
    assert.equal(firstName("João"), "João");
  });
});

describe("parseStoredLead", () => {
  it("aceita o que foi guardado pelo formulário", () => {
    assert.deepEqual(parseStoredLead(JSON.stringify({ name: "Ana", whatsapp: "62999998888" })), {
      name: "Ana",
      whatsapp: "62999998888",
    });
  });

  it("descarta ausente, corrompido ou inválido", () => {
    for (const raw of [null, "", "{", "null", "[]", JSON.stringify({ name: "Ana" }), JSON.stringify({ name: "A", whatsapp: "62999998888" })]) {
      assert.equal(parseStoredLead(raw), null, String(raw));
    }
  });
});
