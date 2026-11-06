import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { pending } from "../content/pending.ts";
import { site } from "../content/site.ts";
import type { ContactContent } from "../content/types.ts";
import { resolveCta } from "./cta.ts";

const messages = { personal: "Personal", programs: "Programas", general: "Geral", tools: "Ferramentas" };

describe("resolveCta", () => {
  it("mantém links diretos e detecta links externos", () => {
    const contact: ContactContent = { whatsapp: "5511912345678", messages };
    assert.deepEqual(resolveCta({ label: "Ver", href: "#metodo" }, contact, "#contato"), {
      label: "Ver",
      href: "#metodo",
      external: false,
    });
    assert.equal(resolveCta({ label: "Site", href: "https://exemplo.com" }, contact, "#c").external, true);
  });

  it("gera link de WhatsApp com a mensagem da intenção", () => {
    const contact: ContactContent = { whatsapp: "5511912345678", messages };
    const cta = resolveCta({ label: "Falar", intent: "programs" }, contact, "#contato");
    assert.equal(cta.href, "https://wa.me/5511912345678?text=Programas");
    assert.equal(cta.external, true);
  });

  it("no site, os CTAs de contato abrem o WhatsApp oficial e a navegação interna continua âncora", () => {
    const contactCtas = [site.headerCta, site.method.cta, site.finalCta.cta, site.tools.cta];
    for (const cta of contactCtas) {
      assert.ok(resolveCta(cta, site.contact, "#contato").href.startsWith("https://wa.me/5562981278294?text="));
    }
    assert.equal(resolveCta(site.hero.primaryCta, site.contact, "#contato").href, "/#antes-e-depois");
    assert.equal(resolveCta(site.hero.secondaryCta, site.contact, "#contato").href, "/#orcamento");
  });

  it("sem WhatsApp configurado, leva à seção de contato", () => {
    const contact: ContactContent = { whatsapp: pending("[WHATSAPP]"), messages };
    const cta = resolveCta({ label: "Falar", intent: "personal" }, contact, "#contato");
    assert.deepEqual(cta, { label: "Falar", href: "#contato", external: false });
  });
});
