import { isPending } from "../content/pending.ts";
import type {
  ContactContent,
  DistanceSurchargeRule,
  PlanOptions,
  PlansContent,
  PlanStepId,
} from "../content/types.ts";
import { formatDistance } from "./places.ts";
import { buildWhatsAppUrl } from "./whatsapp.ts";

/*
 * Regras do configurador de planos, sem React: fluxo, etapas, preços, distância, small group, resumo e
 * mensagem. Os textos e a tabela comercial vêm do conteúdo (site.ts); aqui só há regra.
 */

/**
 * Local escolhido em "Outro box / academia". Existe só durante a visita (estado da página), nunca é
 * guardado. A distância (de carro, pré-calculada) só entra no preço com `pricing.distance.automatic`.
 */
export interface PlaceSelection {
  name: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  distanceKm?: number;
  /** `road`: distância de carro pré-calculada (openrouteservice). `straight-line`: linha reta (não usada hoje). */
  distanceKind?: "straight-line" | "road";
  /**
   * `pending`: academia fora da lista do site (nome digitado pela pessoa). Sem distância e sem valor: o cálculo é
   * pedido ao Coach pelo WhatsApp.
   */
  confirmation?: "pending";
}

export type PlanSelection = { [K in PlanStepId]?: PlanOptions[K][number]["id"] } & { place?: PlaceSelection };

/** Passos do fluxo: as perguntas de cartões e a subtela de localização (`place`). */
export type FlowStep = PlanStepId | "place";

export type PlanScreen = FlowStep | "result";

export const STAGE_COUNT = 5;

/** Etapa (1–5) da barra de progresso: método, formato, treino, plano, resultado. */
const STAGE_OF: Record<PlanScreen, number> = {
  method: 1,
  service: 2,
  format: 2,
  spreadsheetType: 3,
  personalType: 3,
  duration: 4,
  frequency: 4,
  location: 4,
  place: 4,
  groupSize: 4,
  result: 5,
};

export function stageOf(screen: PlanScreen): number {
  return STAGE_OF[screen];
}

/**
 * Perguntas do caminho escolhido, em ordem. Personal: o plano (04) é frequência → local → [endereço] →
 * [pessoas]; as pessoas vêm por último porque o desconto do grupo incide sobre o valor já com o local.
 */
export function flowFor(selection: PlanSelection): FlowStep[] {
  if (selection.method === "spreadsheets") return ["method", "service", "spreadsheetType", "duration"];
  if (selection.method === "personal") {
    return [
      "method",
      "format",
      "personalType",
      "frequency",
      "location",
      // "other" é o local com cobrança por distância (`pricing: "distance"` em site.ts).
      ...(selection.location === "other" ? (["place"] as const) : []),
      ...(selection.format === "small-group" ? (["groupSize"] as const) : []),
    ];
  }
  return ["method"];
}

/** Opções de plano do tipo de planilha escolhido (a geral e a personalizada têm planos diferentes). */
export function durationOptions(selection: PlanSelection, options: PlanOptions) {
  return options.duration.filter((option) => option.service === selection.service);
}

/**
 * Registra uma escolha e descarta só o que ela tornar inválido: trocar o tipo de planilha invalida o plano
 * se ele não existir no novo tipo. As demais respostas ficam guardadas (inclusive de outro caminho).
 */
export function applyChoice<K extends PlanStepId>(
  selection: PlanSelection,
  step: K,
  id: PlanSelection[K],
  options: PlanOptions,
): PlanSelection {
  const next: PlanSelection = { ...selection, [step]: id };
  if (next.duration && !durationOptions(next, options).some((option) => option.id === next.duration)) {
    delete next.duration;
  }
  return next;
}

function firstUnanswered(selection: PlanSelection): FlowStep | undefined {
  return flowFor(selection).find((step) => selection[step] === undefined);
}

/** Próxima tela depois de `screen`. Respostas guardadas de antes não pulam perguntas: a pessoa revê cada uma. */
export function nextScreen(selection: PlanSelection, screen: PlanScreen): PlanScreen {
  const flow = flowFor(selection);
  const following = flow[flow.indexOf(screen as FlowStep) + 1];
  if (following) return following;
  return firstUnanswered(selection) ?? "result";
}

export function previousScreen(selection: PlanSelection, screen: PlanScreen): PlanScreen | undefined {
  const flow = flowFor(selection);
  if (screen === "result") return flow.at(-1);
  return flow[flow.indexOf(screen) - 1];
}

/** O resultado só existe com todas as perguntas do caminho respondidas. */
export function isComplete(selection: PlanSelection): boolean {
  return selection.method !== undefined && firstUnanswered(selection) === undefined;
}

export type StageStatus = "complete" | "current" | "upcoming";

/** Uma etapa está concluída quando todas as perguntas dela, no caminho atual, têm resposta. */
export function stageStatuses(selection: PlanSelection, screen: PlanScreen): StageStatus[] {
  const flow = flowFor(selection);
  const current = stageOf(screen);

  return Array.from({ length: STAGE_COUNT }, (_, index) => {
    const stage = index + 1;
    if (stage === current) return "current";
    if (stage === STAGE_COUNT) return "upcoming";
    const steps = flow.filter((step) => stageOf(step) === stage);
    return steps.length > 0 && steps.every((step) => selection[step] !== undefined) ? "complete" : "upcoming";
  });
}

/**
 * Tela de entrada de uma etapa de perguntas (1–4), se a pessoa já pode ir até ela (todas as perguntas
 * anteriores respondidas). O resultado não é atalho: só se chega a ele respondendo.
 */
export function screenForStage(selection: PlanSelection, stage: number): PlanScreen | undefined {
  const flow = flowFor(selection);
  const index = flow.findIndex((step) => stageOf(step) === stage);
  if (index === -1) return undefined;
  return flow.slice(0, index).every((step) => selection[step] !== undefined) ? flow[index] : undefined;
}

const toCents = (value: number) => Math.round(value * 100) / 100;

/**
 * Acréscimo de deslocamento: nada até `freeUpToKm`; acima, `stepAmount` a cada `stepKm` iniciados.
 * Calculado em décimos de km (inteiros), sobre a distância já arredondada a 0,1 km: sem erro de ponto
 * flutuante nas bordas (5 → 0; 5,1 → 100; 10 → 100; 10,1 → 200). `undefined` para distância inválida.
 */
export function distanceSurcharge(distanceKm: number, rule: DistanceSurchargeRule): number | undefined {
  if (!Number.isFinite(distanceKm) || distanceKm < 0) return undefined;
  const tenths = Math.round(distanceKm * 10);
  const freeTenths = Math.round(rule.freeUpToKm * 10);
  if (tenths <= freeTenths) return 0;
  return Math.ceil((tenths - freeTenths) / Math.round(rule.stepKm * 10)) * rule.stepAmount;
}

export type DistanceCharge = { kind: "price"; surcharge: number } | { kind: "consult" };

/**
 * Acréscimo com o limite da tabela: até `maxKm` (comparado já em 1 casa decimal), o valor da progressão; acima,
 * "sob consulta" ou a mesma progressão, conforme `aboveMax`. `undefined` para distância inválida.
 */
export function distanceCharge(distanceKm: number, rule: DistanceSurchargeRule): DistanceCharge | undefined {
  const surcharge = distanceSurcharge(distanceKm, rule);
  if (surcharge === undefined) return undefined;
  const aboveMax = Math.round(distanceKm * 10) > Math.round(rule.maxKm * 10);
  return aboveMax && rule.aboveMax === "consult" ? { kind: "consult" } : { kind: "price", surcharge };
}

export interface PersonalPrice {
  /** Valor da tabela (local + frequência). */
  base: number;
  /** Acréscimo de deslocamento (0 na K30X e enquanto ele estiver a calcular). */
  surcharge: number;
  /** Valor individual mensal: base + acréscimo. */
  individual: number;
  /**
   * Outra academia com o cálculo automático desligado: o valor é só o valor-base e o adicional de deslocamento é
   * calculado pelo Coach (WhatsApp).
   */
  surchargePending: boolean;
}

/** Cálculo automático do adicional pela distância está ligado? (`pricing.distance.automatic`) */
export function isDistanceAutomatic(content: Pick<PlansContent, "pricing">): boolean {
  return content.pricing.distance.automatic;
}

/** Valor individual do personal (antes do grupo). `undefined` se faltar frequência, local ou distância. */
export function personalPrice(
  selection: PlanSelection,
  content: Pick<PlansContent, "options" | "pricing">,
): PersonalPrice | undefined {
  const { frequency, location } = selection;
  if (selection.method !== "personal" || !frequency || !location) return undefined;
  const base = content.pricing.personal[location][frequency];
  if (!chargesDistance(selection, content.options)) return { base, surcharge: 0, individual: base, surchargePending: false };
  if (!isDistanceAutomatic(content)) return { base, surcharge: 0, individual: base, surchargePending: true };
  if (selection.place?.confirmation === "pending") return undefined;
  const km = selection.place?.distanceKm;
  const charge = km === undefined ? undefined : distanceCharge(km, content.pricing.distance);
  if (charge?.kind !== "price") return undefined;
  return { base, surcharge: charge.surcharge, individual: base + charge.surcharge, surchargePending: false };
}

export interface GroupPrice {
  people: number;
  discountPercent: number;
  /** Valor individual × pessoas. */
  gross: number;
  /** Bruto com o desconto do grupo. */
  total: number;
  perPerson: number;
}

/** Small group: bruto = individual × pessoas; total = bruto × (1 − desconto); por pessoa = total ÷ pessoas. */
export function groupPrice(individual: number, people: number, discountPercent: number): GroupPrice {
  const gross = individual * people;
  const total = toCents((gross * (100 - discountPercent)) / 100);
  return { people, discountPercent, gross, total, perPerson: toCents(total / people) };
}

export type PlanQuote =
  | { kind: "spreadsheet"; amount: number; perMonth: boolean }
  | ({ kind: "personal" } & PersonalPrice & { group?: GroupPrice });

/** Valor final da seleção completa (`undefined` se incompleta). */
export function quotePlan(selection: PlanSelection, content: Pick<PlansContent, "options" | "pricing">): PlanQuote | undefined {
  if (selection.method === "spreadsheets") {
    const { duration } = selection;
    if (!duration || !durationOptions(selection, content.options).some((option) => option.id === duration)) return undefined;
    return { kind: "spreadsheet", ...content.pricing.spreadsheets[duration] };
  }

  const price = personalPrice(selection, content);
  if (!price) return undefined;
  if (selection.format !== "small-group") return { kind: "personal", ...price };
  const size = content.options.groupSize.find((option) => option.id === selection.groupSize);
  if (!size) return undefined;
  return { kind: "personal", ...price, group: groupPrice(price.individual, size.people, size.discountPercent) };
}

/** "R$ 1.240" (inteiro) ou "R$ 1.387,50" (com centavos). */
export function formatMoney(amount: number): string {
  const cents = !Number.isInteger(amount);
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  }).format(amount);
}

/** Preço curto de um cartão (plano, frequência, local), para a pessoa ver o valor ao escolher. */
export function priceNote(
  step: PlanStepId,
  id: string,
  selection: PlanSelection,
  content: Pick<PlansContent, "options" | "pricing" | "labels">,
): string | undefined {
  const { pricing, labels } = content;
  if (step === "duration") {
    const price = pricing.spreadsheets[id as keyof typeof pricing.spreadsheets];
    return price && `${formatMoney(price.amount)}${price.perMonth ? labels.perMonth : ""}`;
  }
  if (step === "frequency") {
    const values = Object.values(pricing.personal).map((table) => table[id as keyof typeof table]);
    return `${labels.fromPrice} ${formatMoney(Math.min(...values))}${labels.perMonth}`;
  }
  if (step === "location" && selection.frequency) {
    const value = pricing.personal[id as keyof typeof pricing.personal][selection.frequency];
    const option = content.options.location.find((location) => location.id === id);
    return option?.pricing === "distance"
      ? `${labels.fromPrice} ${formatMoney(value)}${labels.perMonth} ${labels.plusDistance}`
      : `${formatMoney(value)}${labels.perMonth}`;
  }
  return undefined;
}

export interface SummaryRow {
  step: PlanStepId | "academy" | "address" | "distance";
  label: string;
  value: string;
}

function optionLabel<K extends PlanStepId>(options: PlanOptions, step: K, id: PlanSelection[K]): string | undefined {
  return (options[step] as { id: string; label: string }[]).find((option) => option.id === id)?.label;
}

function chargesDistance(selection: PlanSelection, options: PlanOptions): boolean {
  if (selection.method !== "personal") return false;
  return options.location.find((option) => option.id === selection.location)?.pricing === "distance";
}

/** O local externo informado, só quando a escolha atual é outro box/academia. */
function externalPlace(selection: PlanSelection, options: PlanOptions): PlaceSelection | undefined {
  return chargesDistance(selection, options) ? selection.place : undefined;
}

/**
 * Por que o valor do outro box/academia fica "sob consulta" (cálculo pelo WhatsApp), ou `undefined` se há preço:
 * - `not-listed`: academia fora da lista do site;
 * - `no-distance`: está na lista, mas sem distância de carro calculada;
 * - `above-max`: distância acima do limite da tabela (`pricing.distance.maxKm`, com `aboveMax: "consult"`).
 */
export type ConsultReason = "not-listed" | "no-distance" | "above-max";

export function consultReason(
  selection: PlanSelection,
  content: Pick<PlansContent, "options" | "pricing">,
): ConsultReason | undefined {
  // Sem cálculo automático não há "sob consulta": há valor-base + adicional calculado pelo Coach.
  if (!isDistanceAutomatic(content)) return undefined;
  const place = externalPlace(selection, content.options);
  if (!place) return undefined;
  if (place.confirmation === "pending") return "not-listed";
  if (place.distanceKm === undefined) return "no-distance";
  return distanceCharge(place.distanceKm, content.pricing.distance)?.kind === "consult" ? "above-max" : undefined;
}

/** Outro box escolhido, mas sem valor automático: o resultado mostra "sob consulta" (nunca um valor estimado). */
export function needsConsult(selection: PlanSelection, content: Pick<PlansContent, "options" | "pricing">): boolean {
  return consultReason(selection, content) !== undefined;
}

/** "≈ 27,3 km" (1 casa decimal, vírgula). */
export function formatApproxDistance(km: number): string {
  return `≈ ${formatDistance(km)}`;
}

/**
 * Mensagem do WhatsApp quando o valor é sob consulta: o que a pessoa escolheu, uma linha "• Rótulo: valor" por
 * campo existente (pessoas só se já escolhidas), a academia e, acima do limite, a distância calculada.
 */
export function buildConsultMessage(
  selection: PlanSelection,
  content: Pick<PlansContent, "options" | "pricing" | "consult" | "labels">,
): string {
  const { options, consult } = content;
  const text = consult.labels;
  const place = externalPlace(selection, options);
  const reason = consultReason(selection, content) ?? "not-listed";
  const lines: string[] = [];
  const line = (label: string, value: string | undefined) => {
    if (value) lines.push(`• ${label}: ${value}`);
  };

  line(text.plan, optionLabel(options, "method", selection.method));
  line(text.training, optionLabel(options, "personalType", selection.personalType));
  const format = optionLabel(options, "format", selection.format);
  const size = selection.format === "small-group" ? options.groupSize.find((option) => option.id === selection.groupSize) : undefined;
  line(text.modality, format && size ? `${format} — ${consult.groupPeople.replace("{n}", peopleText(size.people, content.labels))}` : format);
  line(text.frequency, optionLabel(options, "frequency", selection.frequency));
  if (place) line(text.academy, place.address ? `${place.name} — ${place.address}` : place.name);
  if (reason === "above-max" && place?.distanceKm !== undefined) {
    line(text.distance, consult.distanceValue.replace("{km}", formatApproxDistance(place.distanceKm)));
  }

  const closing = consult.closing[reason].replace("{max}", String(content.pricing.distance.maxKm).replace(".", ","));
  return [consult.greeting, ...lines, closing].join("\n");
}

/** Valor-base + adicional a calcular: a cotação é de outra academia com o cálculo automático desligado. */
export function hasPendingSurcharge(quote: PlanQuote | undefined): quote is Extract<PlanQuote, { kind: "personal" }> {
  return quote?.kind === "personal" && quote.surchargePending;
}

/**
 * Mensagem do WhatsApp para outra academia sem cálculo automático: plano, tipo de treino, modalidade (individual ou
 * em grupo com X pessoas), frequência semanal, academia (+ bairro/cidade) e valor-base, terminando com o pedido do adicional.
 * `undefined` se a seleção não estiver nesse caso.
 */
export function buildBaseQuoteMessage(
  selection: PlanSelection,
  content: Pick<PlansContent, "options" | "pricing" | "baseQuote" | "labels">,
): string | undefined {
  const quote = quotePlan(selection, content);
  const place = externalPlace(selection, content.options);
  if (!hasPendingSurcharge(quote) || !place) return undefined;
  const { options, baseQuote, labels } = content;
  const text = baseQuote.labels;
  const per = (value: number) => `${formatMoney(value)}${labels.perMonth}`;
  const modality = quote.group
    ? baseQuote.group.replace("{n}", peopleText(quote.group.people, labels))
    : baseQuote.individual;
  const basePrice = quote.group
    ? baseQuote.basePriceGroup.replace("{total}", per(quote.group.total)).replace("{porPessoa}", per(quote.group.perPerson))
    : baseQuote.basePriceIndividual.replace("{valor}", per(quote.individual));

  const lines = [
    [text.plan, optionLabel(options, "method", selection.method)],
    [text.training, optionLabel(options, "personalType", selection.personalType)],
    [text.modality, modality],
    [text.frequency, optionLabel(options, "frequency", selection.frequency)],
    [text.academy, place.address ? `${place.name} — ${place.address}` : place.name],
    [text.basePrice, basePrice],
  ]
    .filter((entry): entry is [string, string] => Boolean(entry[1]))
    .map(([label, value]) => `• ${label}: ${value}`);

  return [baseQuote.greeting, ...lines, baseQuote.closing].join("\n");
}

/** Tabela de referência do adicional, em texto ("Até 5 km: R$ 0", "+R$ 100 a cada 5 km, até 25 km", …). */
export function surchargeTable(rule: DistanceSurchargeRule, text: PlansContent["baseQuote"]["table"]): string[] {
  const km = (value: number) => String(value).replace(".", ",");
  const fill = (template: string) =>
    template
      .replace("{free}", km(rule.freeUpToKm))
      .replace("{zero}", formatMoney(0))
      .replace("{amount}", formatMoney(rule.stepAmount))
      .replace("{step}", km(rule.stepKm))
      .replace("{max}", km(rule.maxKm));
  return [fill(text.free), fill(text.step), ...(rule.aboveMax === "consult" ? [fill(text.above)] : [])];
}

function peopleText(people: number, labels: PlansContent["labels"]): string {
  return `${people} ${people === 1 ? labels.person : labels.people}`;
}

/** Linhas do resumo "Sua experiência" (as escolhas); os valores ficam no bloco de investimento. */
export function summaryRows(
  selection: PlanSelection,
  content: Pick<PlansContent, "options" | "summaryLabels" | "labels" | "location" | "pricing" | "baseQuote">,
): SummaryRow[] {
  const { options, summaryLabels, labels, location } = content;
  const row = (step: SummaryRow["step"], value: string | undefined): SummaryRow[] =>
    value ? [{ step, label: summaryLabels[step], value }] : [];

  if (selection.method === "spreadsheets") {
    return [
      ...row("method", optionLabel(options, "method", selection.method)),
      ...row("service", optionLabel(options, "service", selection.service)),
      ...row("spreadsheetType", optionLabel(options, "spreadsheetType", selection.spreadsheetType)),
      ...row("duration", optionLabel(options, "duration", selection.duration)),
    ];
  }

  const rows = [
    ...row("method", optionLabel(options, "method", selection.method)),
    ...row("format", optionLabel(options, "format", selection.format)),
    ...row("personalType", optionLabel(options, "personalType", selection.personalType)),
    ...row("frequency", optionLabel(options, "frequency", selection.frequency)),
    ...row("location", optionLabel(options, "location", selection.location)),
  ];

  const place = externalPlace(selection, options);
  if (place) {
    rows.push(...row("academy", place.name), ...row("address", place.address));
    const distance = !isDistanceAutomatic(content)
      ? content.baseQuote.summaryDistance
      : place.distanceKm === undefined
        ? labels.pricePending
        : formatDistance(place.distanceKm);
    rows.push(...row("distance", distance));
  } else if (!chargesDistance(selection, options) && selection.location && !isPending(location.origin)) {
    // K30X: o box do Khoury, sem distância a cobrar.
    rows.push(...row("address", location.origin.address));
    rows.push({ step: "distance", label: location.originDistanceLabel, value: location.originDistance });
  }

  if (selection.format === "small-group") {
    const size = options.groupSize.find((option) => option.id === selection.groupSize);
    if (size) rows.push(...row("groupSize", peopleText(size.people, labels)));
  }
  return rows;
}

/**
 * Mensagem do CTA final: saudação, "MINHA EXPERIÊNCIA" e uma linha "Rótulo: valor" por escolha e valor
 * que se aplicam ao caminho. Distância só com local externo e sempre identificada como linha reta.
 */
export function buildPlanMessage(
  selection: PlanSelection,
  content: Pick<PlansContent, "options" | "pricing" | "labels" | "message" | "location">,
): string {
  const { options, labels, message } = content;
  const text = message.labels;
  const lines: string[] = [];
  const line = (label: string, value: string | undefined) => {
    if (value) lines.push(`${label}: ${value}`);
  };
  const quote = quotePlan(selection, content);

  line(text.method, optionLabel(options, "method", selection.method));

  if (selection.method === "spreadsheets") {
    line(text.format, optionLabel(options, "service", selection.service));
    line(text.training, optionLabel(options, "spreadsheetType", selection.spreadsheetType));
    line(text.plan, optionLabel(options, "duration", selection.duration));
    if (quote?.kind === "spreadsheet") {
      line(text.investment, `${formatMoney(quote.amount)}${quote.perMonth ? labels.perMonth : ""}`);
    }
  }

  if (selection.method === "personal") {
    line(text.format, optionLabel(options, "format", selection.format));
    line(text.training, optionLabel(options, "personalType", selection.personalType));
    line(text.frequency, optionLabel(options, "frequency", selection.frequency));
    const locationLabel = optionLabel(options, "location", selection.location);
    const place = externalPlace(selection, options);
    const atOrigin = options.location.find((option) => option.id === selection.location)?.pricing === "base";
    line(text.location, atOrigin && locationLabel ? `${locationLabel} (${content.location.originTagline})` : locationLabel);
    if (place) {
      line(text.academy, place.name);
      line(text.address, place.address);
      if (place.distanceKm !== undefined) {
        const kind = place.distanceKind === "road" ? "" : ` (${text.straightLine})`;
        line(text.distance, `${formatDistance(place.distanceKm)}${kind}`);
      } else {
        line(text.distance, labels.pricePending);
      }
    }
    if (quote?.kind === "personal" && quote.group) {
      line(text.people, String(quote.group.people));
      line(text.discount, `${quote.group.discountPercent}%`);
      line(text.individualBase, `${formatMoney(quote.individual)}${labels.perMonth}`);
      line(text.groupTotal, `${formatMoney(quote.group.total)}${labels.perMonth}`);
      line(text.perPerson, `${formatMoney(quote.group.perPerson)}${labels.perMonth}`);
    } else if (quote?.kind === "personal") {
      line(text.investment, `${formatMoney(quote.individual)}${labels.perMonth}`);
    }
  }

  return [message.greeting, "", message.heading, "", ...lines, "", message.closing].join("\n");
}

/** Link do CTA final: WhatsApp com a mensagem montada; sem número configurado, a seção de contato. */
export function planCtaHref(
  contact: ContactContent,
  message: string,
  fallbackHref: string,
): { href: string; external: boolean } {
  if (isPending(contact.whatsapp)) return { href: fallbackHref, external: false };
  return { href: buildWhatsAppUrl(contact.whatsapp, message), external: true };
}
