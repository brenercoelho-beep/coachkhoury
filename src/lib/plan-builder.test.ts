import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { pending } from "../content/pending.ts";
import { site } from "../content/site.ts";
import type { ContactContent } from "../content/types.ts";
import {
  applyChoice,
  buildBaseQuoteMessage,
  buildConsultMessage,
  buildPlanMessage,
  consultReason,
  distanceCharge,
  distanceSurcharge,
  durationOptions,
  flowFor,
  formatMoney,
  groupPrice,
  hasPendingSurcharge,
  isComplete,
  needsConsult,
  nextScreen,
  personalPrice,
  planCtaHref,
  previousScreen,
  priceNote,
  quotePlan,
  screenForStage,
  stageOf,
  stageStatuses,
  summaryRows,
  surchargeTable,
  type PlaceSelection,
  type PlanSelection,
} from "./plan-builder.ts";

// Configuração publicada hoje: sem cálculo automático da distância (valor-base + adicional pelo Coach).
const manual = site.plans;
// As regras de distância continuam no código, prontas para ligar: os testes delas rodam com o cálculo ligado.
const content = {
  ...site.plans,
  pricing: { ...site.plans.pricing, distance: { ...site.plans.pricing.distance, automatic: true } },
};
const rule = content.pricing.distance;
// Intl separa "R$" do número com espaço não separável (U+00A0); nos testes, comparamos com espaço comum.
const plain = (text: string) => text.replace(/ /g, " ");
const money = (amount: number) => plain(formatMoney(amount));

const at = (distanceKm: number): PlaceSelection => ({
  name: "Academia Exemplo",
  address: "Rua Exemplo, 100, Goiânia, GO",
  latitude: -16.7,
  longitude: -49.3,
  distanceKm,
  distanceKind: "road",
});

const personal = (extra: PlanSelection): PlanSelection => ({
  method: "personal",
  format: "individual",
  personalType: "strength",
  frequency: "2x",
  location: "box-khoury",
  ...extra,
});

const individualTotal = (selection: PlanSelection) => {
  const quote = quotePlan(selection, content);
  assert.ok(quote?.kind === "personal");
  return quote.individual;
};

describe("tabela comercial (fornecida pelo cliente)", () => {
  it("planilha geral: 4 meses R$ 99 e 8 meses R$ 129 (valor do plano)", () => {
    const quote = (duration: "4m" | "8m") =>
      quotePlan({ method: "spreadsheets", service: "general", spreadsheetType: "cross", duration }, content);
    assert.deepEqual(quote("4m"), { kind: "spreadsheet", amount: 99, perMonth: false });
    assert.deepEqual(quote("8m"), { kind: "spreadsheet", amount: 129, perMonth: false });
  });

  it("planilha personalizada: mensal R$ 300, trimestral R$ 275, semestral R$ 250 por mês", () => {
    const quote = (duration: "monthly" | "quarterly" | "semiannual") =>
      quotePlan({ method: "spreadsheets", service: "custom", spreadsheetType: "hybrid", duration }, content);
    assert.deepEqual(quote("monthly"), { kind: "spreadsheet", amount: 300, perMonth: true });
    assert.deepEqual(quote("quarterly"), { kind: "spreadsheet", amount: 275, perMonth: true });
    assert.deepEqual(quote("semiannual"), { kind: "spreadsheet", amount: 250, perMonth: true });
  });

  it("a modalidade não altera o preço", () => {
    for (const spreadsheetType of ["strength", "cross", "hybrid"] as const) {
      const quote = quotePlan({ method: "spreadsheets", service: "general", spreadsheetType, duration: "8m" }, content);
      assert.equal(quote?.kind === "spreadsheet" && quote.amount, 129);
      assert.equal(individualTotal(personal({ personalType: spreadsheetType, frequency: "3x" })), 1240);
    }
  });

  it("cada tipo de planilha só oferece os próprios planos", () => {
    assert.deepEqual(
      durationOptions({ service: "general" }, content.options).map((option) => option.id),
      ["4m", "8m"],
    );
    assert.deepEqual(
      durationOptions({ service: "custom" }, content.options).map((option) => option.id),
      ["monthly", "quarterly", "semiannual"],
    );
    // Plano de outro tipo não gera valor.
    assert.equal(quotePlan({ method: "spreadsheets", service: "general", spreadsheetType: "cross", duration: "monthly" }, content), undefined);
  });

  it("K30X CrossFit: 2x R$ 720, 3x R$ 1.240, 4x R$ 1.620, sem cobrança de distância", () => {
    assert.equal(individualTotal(personal({ frequency: "2x" })), 720);
    assert.equal(individualTotal(personal({ frequency: "3x" })), 1240);
    assert.equal(individualTotal(personal({ frequency: "4x" })), 1620);
    // Mesmo com um local externo guardado de antes, a K30X não cobra deslocamento.
    assert.equal(individualTotal(personal({ frequency: "4x", place: at(40) })), 1620);
  });

  it("outro box/academia até 5 km: 2x R$ 900, 3x R$ 1.400, 4x R$ 1.850", () => {
    assert.equal(individualTotal(personal({ location: "other", frequency: "2x", place: at(3) })), 900);
    assert.equal(individualTotal(personal({ location: "other", frequency: "3x", place: at(5) })), 1400);
    assert.equal(individualTotal(personal({ location: "other", frequency: "4x", place: at(0) })), 1850);
  });
});

describe("acréscimo por distância", () => {
  it("base + ceil((d − 5) / 5) × R$ 100, nas bordas pedidas", () => {
    const cases: [number, number][] = [
      [4.8, 0],
      [5.0, 0],
      [5.1, 100],
      [7, 100],
      [10, 100],
      [10.1, 200],
      [12, 200],
      [15, 200],
      [15.1, 300],
      [20, 300],
      [20.1, 400],
    ];
    for (const [km, expected] of cases) assert.equal(distanceSurcharge(km, rule), expected, `${km} km`);
  });

  it("distância inválida não gera valor (nunca um preço inventado)", () => {
    assert.equal(distanceSurcharge(Number.NaN, rule), undefined);
    assert.equal(distanceSurcharge(-1, rule), undefined);
    assert.equal(distanceSurcharge(Number.POSITIVE_INFINITY, rule), undefined);
    assert.equal(personalPrice(personal({ location: "other" }), content), undefined);
    assert.equal(personalPrice(personal({ location: "other", place: { name: "Sem coordenadas" } }), content), undefined);
  });

  it("exemplos: 2x a 7 km → R$ 1.000; 4x a 12 km → R$ 2.050", () => {
    assert.deepEqual(personalPrice(personal({ location: "other", frequency: "2x", place: at(7) }), content), {
      base: 900,
      surcharge: 100,
      individual: 1000,
      surchargePending: false,
    });
    assert.deepEqual(personalPrice(personal({ location: "other", frequency: "4x", place: at(12) }), content), {
      base: 1850,
      surcharge: 200,
      individual: 2050,
      surchargePending: false,
    });
  });
});

describe("limite da tabela e arredondamento (distância de carro, 1 casa decimal)", () => {
  it("bordas pedidas: 5,0 / 5,04 / 5,1 / 10,0 / 10,1 / 25,0 / 25,1", () => {
    const cases: [number, ReturnType<typeof distanceCharge>][] = [
      [5.0, { kind: "price", surcharge: 0 }],
      // 5,04 arredonda para 5,0 antes da faixa: sem acréscimo.
      [5.04, { kind: "price", surcharge: 0 }],
      [5.1, { kind: "price", surcharge: 100 }],
      [10.0, { kind: "price", surcharge: 100 }],
      [10.1, { kind: "price", surcharge: 200 }],
      [25.0, { kind: "price", surcharge: 400 }],
      [25.1, { kind: "consult" }],
    ];
    for (const [km, expected] of cases) assert.deepEqual(distanceCharge(km, rule), expected, `${km} km`);
  });

  it("arredondamento nas bordas: 25,04 ainda tem preço; 25,05 já é sob consulta; 5,05 entra na 2ª faixa", () => {
    assert.deepEqual(distanceCharge(25.04, rule), { kind: "price", surcharge: 400 });
    assert.deepEqual(distanceCharge(25.05, rule), { kind: "consult" });
    assert.deepEqual(distanceCharge(5.05, rule), { kind: "price", surcharge: 100 });
  });

  it("acima do limite é configurável: 'continue' segue a progressão", () => {
    assert.deepEqual(distanceCharge(25.1, { ...rule, aboveMax: "continue" }), { kind: "price", surcharge: 500 });
    assert.deepEqual(distanceCharge(30.1, { ...rule, aboveMax: "continue" }), { kind: "price", surcharge: 600 });
  });

  it("valor final de cada frequência em cada faixa (outro box, individual)", () => {
    const table: Record<"2x" | "3x" | "4x", number> = { "2x": 900, "3x": 1400, "4x": 1850 };
    const bands: [number, number][] = [[5.0, 0], [5.04, 0], [5.1, 100], [10.0, 100], [10.1, 200], [15.1, 300], [20.1, 400], [25.0, 400]];
    for (const [frequency, base] of Object.entries(table) as ["2x" | "3x" | "4x", number][]) {
      for (const [km, surcharge] of bands) {
        assert.equal(individualTotal(personal({ location: "other", frequency, place: at(km) })), base + surcharge, `${frequency} a ${km} km`);
      }
      // Acima de 25 km: nenhum valor, sob consulta.
      const above = personal({ location: "other", frequency, place: at(25.1) });
      assert.equal(quotePlan(above, content), undefined);
      assert.equal(consultReason(above, content), "above-max");
    }
  });

  it("valor final do small group com acréscimo (4x a 25 km, 2 pessoas: (1.850 + 400) × 2 − 20%)", () => {
    const quote = quotePlan(personal({ format: "small-group", frequency: "4x", location: "other", place: at(25), groupSize: "2" }), content);
    assert.ok(quote?.kind === "personal" && quote.group);
    assert.equal(quote.individual, 2250);
    assert.deepEqual(quote.group, { people: 2, discountPercent: 20, gross: 4500, total: 3600, perPerson: 1800 });
  });

  it("valor final dos planos de planilha não depende de distância", () => {
    const sheet = (service: "general" | "custom", duration: "4m" | "8m" | "monthly") =>
      quotePlan({ method: "spreadsheets", service, spreadsheetType: "strength", duration, place: at(30) }, content);
    assert.deepEqual(sheet("general", "4m"), { kind: "spreadsheet", amount: 99, perMonth: false });
    assert.deepEqual(sheet("general", "8m"), { kind: "spreadsheet", amount: 129, perMonth: false });
    assert.deepEqual(sheet("custom", "monthly"), { kind: "spreadsheet", amount: 300, perMonth: true });
  });
});

describe("small group", () => {
  it("1 → 0%, 2 → 20%, 3 → 25%, 4 → 30%; no máximo 4 pessoas", () => {
    assert.deepEqual(
      content.options.groupSize.map((option) => [option.people, option.discountPercent]),
      [
        [1, 0],
        [2, 20],
        [3, 25],
        [4, 30],
      ],
    );
  });

  it("individual × pessoas = bruto; bruto − desconto = total; total ÷ pessoas = por pessoa", () => {
    assert.deepEqual(groupPrice(720, 1, 0), { people: 1, discountPercent: 0, gross: 720, total: 720, perPerson: 720 });
    assert.deepEqual(groupPrice(720, 2, 20), { people: 2, discountPercent: 20, gross: 1440, total: 1152, perPerson: 576 });
    assert.deepEqual(groupPrice(1240, 3, 25), { people: 3, discountPercent: 25, gross: 3720, total: 2790, perPerson: 930 });
    assert.deepEqual(groupPrice(1620, 4, 30), { people: 4, discountPercent: 30, gross: 6480, total: 4536, perPerson: 1134 });
  });

  it("ordem: frequência → local → distância → individual → pessoas → desconto (2x, 7 km, 4 pessoas)", () => {
    const quote = quotePlan(personal({ format: "small-group", location: "other", place: at(7), groupSize: "4" }), content);
    assert.ok(quote?.kind === "personal");
    assert.equal(quote.individual, 1000);
    assert.deepEqual(quote.group, { people: 4, discountPercent: 30, gross: 4000, total: 2800, perPerson: 700 });
  });

  it("centavos ficam com 2 casas (3x externo a 12 km, 3 pessoas)", () => {
    const quote = quotePlan(
      personal({ format: "small-group", frequency: "3x", location: "other", place: at(12), groupSize: "3" }),
      content,
    );
    assert.ok(quote?.kind === "personal" && quote.group);
    // (1.400 + 200) × 3 = 4.800; −25% = 3.600; ÷ 3 = 1.200.
    assert.equal(quote.group.total, 3600);
    assert.equal(quote.group.perPerson, 1200);
    assert.equal(money(1387.5), "R$ 1.387,50");
    assert.equal(money(1240), "R$ 1.240");
  });

  it("small group sem número de pessoas não gera resultado", () => {
    assert.equal(quotePlan(personal({ format: "small-group" }), content), undefined);
  });
});

describe("fluxo do configurador", () => {
  it("planilhas: método → formato → treino → plano", () => {
    assert.deepEqual(flowFor({ method: "spreadsheets", location: "other" }), ["method", "service", "spreadsheetType", "duration"]);
  });

  it("personal: formato → treino → frequência → local → [endereço] → [pessoas]", () => {
    assert.deepEqual(flowFor({ method: "personal", format: "individual", location: "box-khoury" }), [
      "method",
      "format",
      "personalType",
      "frequency",
      "location",
    ]);
    assert.deepEqual(flowFor({ method: "personal", format: "small-group", location: "other" }), [
      "method",
      "format",
      "personalType",
      "frequency",
      "location",
      "place",
      "groupSize",
    ]);
  });

  it("5 etapas: localização e pessoas são subetapas do Plano (04)", () => {
    assert.deepEqual(
      (["method", "format", "personalType", "frequency", "location", "place", "groupSize", "result"] as const).map(stageOf),
      [1, 2, 3, 4, 4, 4, 4, 5],
    );
  });

  it("resultado só com tudo respondido; avança e volta preservando as respostas", () => {
    const partial = personal({ format: "small-group", location: "other", place: at(7) });
    assert.equal(isComplete(partial), false);
    assert.equal(nextScreen(partial, "place"), "groupSize");
    const full = { ...partial, groupSize: "2" as const };
    assert.equal(isComplete(full), true);
    assert.equal(nextScreen(full, "groupSize"), "result");
    assert.equal(previousScreen(full, "result"), "groupSize");
    assert.equal(previousScreen(full, "groupSize"), "place");
    assert.equal(previousScreen(full, "location"), "frequency");
  });

  it("trocar o tipo de planilha descarta só o plano que não existe no novo tipo", () => {
    const chosen: PlanSelection = { method: "spreadsheets", service: "general", spreadsheetType: "cross", duration: "8m" };
    const switched = applyChoice(chosen, "service", "custom", content.options);
    assert.deepEqual(switched, { method: "spreadsheets", service: "custom", spreadsheetType: "cross" });
    // Voltar ao mesmo tipo mantém o plano.
    assert.equal(applyChoice(chosen, "service", "general", content.options).duration, "8m");
    // Trocar outra resposta não mexe no plano.
    assert.equal(applyChoice(chosen, "spreadsheetType", "hybrid", content.options).duration, "8m");
  });

  it("trocar de método mantém as respostas do outro caminho guardadas", () => {
    const answered = { ...personal({ frequency: "3x" }), service: "custom" as const };
    const switched = applyChoice(answered, "method", "spreadsheets", content.options);
    assert.equal(switched.frequency, "3x");
    assert.equal(applyChoice(switched, "method", "personal", content.options).service, "custom");
  });

  it("marca etapas concluídas e só libera o salto para etapas alcançáveis", () => {
    const selection: PlanSelection = { method: "personal", format: "individual" };
    assert.deepEqual(stageStatuses(selection, "personalType"), ["complete", "complete", "current", "upcoming", "upcoming"]);
    assert.equal(screenForStage(selection, 2), "format");
    assert.equal(screenForStage(selection, 3), "personalType");
    assert.equal(screenForStage(selection, 4), undefined);
    assert.equal(screenForStage(selection, 5), undefined);
  });
});

describe("preço nos cartões", () => {
  it("planos com o valor; frequência 'a partir de'; local com o valor da frequência escolhida", () => {
    assert.equal(plain(priceNote("duration", "8m", {}, content) ?? ""), "R$ 129");
    assert.equal(plain(priceNote("duration", "quarterly", {}, content) ?? ""), "R$ 275/mês");
    assert.equal(plain(priceNote("frequency", "3x", {}, content) ?? ""), "a partir de R$ 1.240/mês");
    assert.equal(plain(priceNote("location", "box-khoury", { frequency: "4x" }, content) ?? ""), "R$ 1.620/mês");
    assert.equal(plain(priceNote("location", "other", { frequency: "4x" }, content) ?? ""), "a partir de R$ 1.850/mês + deslocamento");
    assert.equal(priceNote("format", "individual", {}, content), undefined);
  });
});

describe("resumo", () => {
  it("planilhas: método, formato, treino, plano — sem distância", () => {
    const rows = summaryRows({ method: "spreadsheets", service: "custom", spreadsheetType: "hybrid", duration: "quarterly" }, content);
    assert.deepEqual(
      rows.map((row) => [row.label, row.value]),
      [
        ["Método", "Planilhas"],
        ["Formato", "Planilha personalizada individual"],
        ["Treino", "Híbrida"],
        ["Plano", "Trimestral"],
      ],
    );
  });

  it("K30X: endereço do box e 'Distância: Local do Khoury'", () => {
    const rows = summaryRows(personal({}), content);
    assert.deepEqual(rows.slice(-2).map((row) => [row.label, row.value]), [
      ["Endereço", "Av. Madrid, quadra 75 - lote 06 - St. Faiçalville, Goiânia - GO, 74350-730"],
      ["Distância", "Local do Khoury"],
    ]);
  });

  it("outro box ainda sem endereço não mostra dados da K30X", () => {
    const selection = personal({ location: "other" });
    const values = summaryRows(selection, content).map((row) => row.value);
    assert.ok(!values.some((value) => value.includes("Av. Madrid") || value === "Local do Khoury"));
    assert.ok(!buildPlanMessage(selection, content).includes("Box do Khoury"));
  });

  it("outro box: academia, endereço e distância estimada; pessoas no small group", () => {
    const rows = summaryRows(personal({ format: "small-group", location: "other", place: at(7.4), groupSize: "3" }), content);
    assert.deepEqual(rows.slice(-4).map((row) => [row.label, row.value]), [
      ["Academia", "Academia Exemplo"],
      ["Endereço", "Rua Exemplo, 100, Goiânia, GO"],
      ["Distância estimada", "7,4 km"],
      ["Pessoas", "3 pessoas"],
    ]);
  });
});

describe("mensagem do WhatsApp", () => {
  it("planilha geral: plano e investimento do plano inteiro", () => {
    const message = plain(buildPlanMessage({ method: "spreadsheets", service: "general", spreadsheetType: "strength", duration: "8m" }, content));
    assert.ok(message.startsWith("Olá, Khoury! Quero começar meu acompanhamento.\n\nMINHA EXPERIÊNCIA\n\n"));
    assert.ok(message.includes("Método: Planilhas\nFormato: Planilha geral\nTreino: Musculação\nPlano: 8 meses\nInvestimento: R$ 129\n"));
    assert.ok(!message.includes("Distância"));
  });

  it("planilha personalizada: valor por mês", () => {
    const message = plain(buildPlanMessage({ method: "spreadsheets", service: "custom", spreadsheetType: "cross", duration: "semiannual" }, content));
    assert.ok(message.includes("Plano: Semestral\nInvestimento: R$ 250/mês"));
  });

  it("personal individual na K30X: sem academia, endereço digitado ou distância", () => {
    const message = plain(buildPlanMessage(personal({ frequency: "3x" }), content));
    assert.ok(message.includes("Frequência: 3x por semana\nLocal: K30X CrossFit (Box do Khoury)\nInvestimento: R$ 1.240/mês"));
    assert.ok(!message.includes("Academia:") && !message.includes("Distância"));
  });

  it("small group em outro box: distância de carro, pessoas, desconto e valores; sem tempo de viagem", () => {
    const message = plain(
      buildPlanMessage(personal({ format: "small-group", location: "other", place: at(7), groupSize: "4" }), content),
    );
    assert.ok(
      message.includes(
        [
          "Local: Outro box / academia",
          "Academia: Academia Exemplo",
          "Endereço: Rua Exemplo, 100, Goiânia, GO",
          "Distância estimada: 7 km",
          "Pessoas: 4",
          "Desconto: 30%",
          "Valor individual base: R$ 1.000/mês",
          "Valor do grupo: R$ 2.800/mês",
          "Valor por pessoa: R$ 700/mês",
        ].join("\n"),
      ),
    );
    assert.ok(!/\bmin\b|\brota\b|linha reta/i.test(message));
    assert.ok(message.endsWith("\n\nGostaria de saber mais detalhes e finalizar meu atendimento."));
  });

  it("coordenadas do local não vão para a mensagem", () => {
    const message = buildPlanMessage(personal({ location: "other", place: at(7) }), content);
    assert.ok(!message.includes("-16.7") && !message.includes("-49.3"));
  });

  it("link com o número oficial e a mensagem codificada (acentos e quebras de linha)", () => {
    const message = buildPlanMessage(personal({ location: "other", place: at(7) }), content);
    const cta = planCtaHref(site.contact, message, "/#contato");
    assert.equal(cta.external, true);
    assert.ok(cta.href.startsWith("https://wa.me/5562981278294?text="));
    assert.equal(decodeURIComponent(cta.href.split("?text=")[1] ?? ""), message);
    assert.ok(cta.href.includes("%0A") && cta.href.includes("%C3%A9"));
  });

  it("sem WhatsApp configurado, o CTA leva à seção de contato", () => {
    const noPhone: ContactContent = { whatsapp: pending("[WHATSAPP]"), messages: site.contact.messages };
    assert.deepEqual(planCtaHref(noPhone, "Oi", "/#contato"), { href: "/#contato", external: false });
  });
});

describe("valor sob consulta (WhatsApp)", () => {
  const notListed: PlaceSelection = { name: "Academia Inexistente", address: "Setor Bueno, Goiânia", confirmation: "pending" };

  it("motivos: fora da lista, sem distância, acima do limite; K30X e distância válida não", () => {
    assert.equal(consultReason(personal({ location: "other", place: notListed }), content), "not-listed");
    assert.equal(
      consultReason(personal({ location: "other", place: { name: "Sem distância", latitude: -16.7, longitude: -49.3 } }), content),
      "no-distance",
    );
    assert.equal(consultReason(personal({ location: "other", place: at(31.4) }), content), "above-max");
    assert.equal(consultReason(personal({ location: "other", place: at(12) }), content), undefined);
    assert.equal(needsConsult(personal({ place: notListed }), content), false);
  });

  it("academia fora da lista: nenhum preço, mesmo trazendo uma distância", () => {
    const selection = personal({ location: "other", frequency: "3x", place: notListed });
    assert.equal(personalPrice(selection, content), undefined);
    assert.equal(quotePlan(selection, content), undefined);
    assert.equal(isComplete(selection), true);
    assert.equal(quotePlan({ ...selection, place: { ...notListed, distanceKm: 7 } }, content), undefined);
  });

  it("mensagem exata: academia fora da lista (individual)", () => {
    const message = buildConsultMessage(personal({ location: "other", frequency: "3x", place: notListed }), content);
    assert.equal(
      message,
      [
        "Olá, Coach Khoury! Fiz a simulação no site e quero um orçamento.",
        "• Plano: Personal presencial",
        "• Treino: Musculação",
        "• Modalidade: Individual",
        "• Frequência: 3x por semana",
        "• Academia: Academia Inexistente — Setor Bueno, Goiânia",
        "Minha academia não está na lista do site, pode calcular o valor para mim?",
      ].join("\n"),
    );
  });

  it("small group: pessoas só quando já escolhidas; sem bairro/cidade, só o nome", () => {
    const place: PlaceSelection = { name: "Box X", confirmation: "pending" };
    const withPeople = buildConsultMessage(personal({ format: "small-group", location: "other", place, groupSize: "3" }), content);
    assert.ok(withPeople.includes("• Modalidade: Small group — com 3 pessoas\n"));
    assert.ok(withPeople.includes("• Academia: Box X\n"));
    const one = buildConsultMessage(personal({ format: "small-group", location: "other", place, groupSize: "1" }), content);
    assert.ok(one.includes("• Modalidade: Small group — com 1 pessoa\n"));
    const noCount = buildConsultMessage(personal({ format: "small-group", location: "other", place }), content);
    assert.ok(noCount.includes("• Modalidade: Small group\n"));
  });

  it("acima de 25 km: distância calculada e a frase do limite", () => {
    const message = plain(buildConsultMessage(personal({ location: "other", frequency: "2x", place: at(27.3) }), content));
    assert.ok(message.includes("• Academia: Academia Exemplo — Rua Exemplo, 100, Goiânia, GO\n• Distância: ≈ 27,3 km de carro a partir do K30X\n"));
    assert.ok(message.endsWith("A academia fica a mais de 25 km do K30X, pode calcular o valor para mim?"));
    assert.ok(!message.includes("R$"));
  });

  it("URL do wa.me: mensagem codificada com encodeURIComponent, quebras de linha como %0A", () => {
    const message = buildConsultMessage(personal({ location: "other", place: notListed }), content);
    const { href } = planCtaHref(site.contact, message, "/#contato");
    assert.ok(href.startsWith("https://wa.me/5562981278294?text="));
    assert.equal(href.split("?text=")[1], encodeURIComponent(message));
    assert.equal(decodeURIComponent(href.split("?text=")[1] ?? ""), message);
    assert.ok(href.includes("%0A%E2%80%A2%20Plano") && !href.includes("\n") && !href.includes(" "));
  });

  it("resumo da tela: distância sob consulta quando não há distância", () => {
    const rows = summaryRows(personal({ location: "other", place: notListed }), content);
    assert.ok(rows.some((row) => row.label === "Distância estimada" && row.value === "Sob consulta"));
  });
});

describe("origem oficial", () => {
  it("K30X CrossFit, com as coordenadas exatas fornecidas pelo cliente", () => {
    assert.deepEqual(content.location.origin, {
      name: "K30X CrossFit",
      address: "Av. Madrid, quadra 75 - lote 06 - St. Faiçalville, Goiânia - GO, 74350-730",
      latitude: -16.7481242,
      longitude: -49.3194995,
    });
  });
});

describe("sem cálculo automático de distância (configuração atual)", () => {
  const other = (extra: PlanSelection = {}): PlanSelection =>
    personal({ location: "other", frequency: "3x", place: { name: "Bodytech", address: "Setor Marista · Goiânia" }, ...extra });

  it("o site publicado está com o cálculo desligado", () => {
    assert.equal(manual.pricing.distance.automatic, false);
  });

  it("K30X: valor final normal, sem adicional", () => {
    const quote = quotePlan(personal({ location: "box-khoury", frequency: "3x" }), manual);
    assert.deepEqual(quote, { kind: "personal", base: 1240, surcharge: 0, individual: 1240, surchargePending: false });
    assert.equal(hasPendingSurcharge(quote), false);
  });

  it("outra academia: valor-base da tabela e adicional pendente, mesmo com distância conhecida", () => {
    for (const place of [{ name: "Bodytech" }, at(12), at(40), { name: "Digitada", confirmation: "pending" as const }]) {
      const quote = quotePlan(personal({ location: "other", frequency: "3x", place }), manual);
      assert.deepEqual(quote, { kind: "personal", base: 1400, surcharge: 0, individual: 1400, surchargePending: true });
      assert.equal(hasPendingSurcharge(quote), true);
    }
  });

  it("não existe 'sob consulta': nenhum motivo de consulta", () => {
    assert.equal(consultReason(other({ place: { name: "Fora da lista", confirmation: "pending" } }), manual), undefined);
    assert.equal(needsConsult(other({ place: at(40) }), manual), false);
  });

  it("small group: desconto sobre o valor-base (3 pessoas, 25%)", () => {
    const quote = quotePlan(other({ format: "small-group", groupSize: "3" }), manual);
    assert.ok(quote?.kind === "personal" && quote.group);
    assert.equal(quote.individual, 1400);
    assert.equal(quote.group.total, 3150);
    assert.equal(quote.group.perPerson, 1050);
  });

  it("mensagem individual: plano, treino, modalidade, frequência, academia + bairro, valor-base e pedido do adicional", () => {
    assert.equal(
      plain(buildBaseQuoteMessage(other(), manual) ?? ""),
      [
        "Olá, Coach Khoury! Fiz a simulação no site e quero um orçamento.",
        "• Plano: Personal presencial",
        "• Treino: Musculação",
        "• Modalidade: Individual",
        "• Frequência semanal: 3x por semana",
        "• Academia: Bodytech — Setor Marista · Goiânia",
        "• Valor-base: R$ 1.400/mês (sem o adicional de deslocamento)",
        "Pode calcular o adicional de deslocamento para essa academia?",
      ].join("\n"),
    );
  });

  it("mensagem em grupo: quantidade de pessoas e valores do grupo; academia sem bairro", () => {
    const message = plain(
      buildBaseQuoteMessage(other({ format: "small-group", groupSize: "3", place: { name: "Academia X", confirmation: "pending" } }), manual) ?? "",
    );
    assert.match(message, /• Modalidade: Em grupo, com 3 pessoas\n/);
    assert.match(message, /• Academia: Academia X\n/);
    assert.match(message, /• Valor-base: R\$ 3\.150\/mês para o grupo, R\$ 1\.050\/mês por pessoa \(sem o adicional de deslocamento\)\n/);
  });

  it("K30X e planilhas não usam essa mensagem", () => {
    assert.equal(buildBaseQuoteMessage(personal({ location: "box-khoury", frequency: "3x" }), manual), undefined);
    assert.equal(
      buildBaseQuoteMessage({ method: "spreadsheets", service: "general", spreadsheetType: "strength", duration: "monthly" }, manual),
      undefined,
    );
  });

  it("link do WhatsApp com quebras de linha codificadas", () => {
    const { href } = planCtaHref(site.contact, buildBaseQuoteMessage(other(), manual) ?? "", "/#contato");
    assert.match(href, /^https:\/\/wa\.me\/5562981278294\?text=/);
    assert.match(href, /%0A%E2%80%A2%20Plano%3A%20Personal%20presencial%0A/);
    assert.match(href, /Pode%20calcular%20o%20adicional%20de%20deslocamento%20para%20essa%20academia%3F$/);
  });

  it("tabela de referência do adicional", () => {
    assert.deepEqual(surchargeTable(manual.pricing.distance, manual.baseQuote.table).map(plain), [
      "Até 5 km: R$ 0",
      "+R$ 100 a cada 5 km, até 25 km",
      "Acima de 25 km: sob consulta",
    ]);
  });

  it("resumo: distância calculada pelo Coach", () => {
    const rows = summaryRows(other(), manual);
    assert.equal(rows.find((row) => row.step === "distance")?.value, "Calculada pelo Coach");
    assert.equal(rows.find((row) => row.step === "academy")?.value, "Bodytech");
  });
});
