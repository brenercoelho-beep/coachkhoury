"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { isPending } from "@/content/pending";
import type { ContactContent, PlansContent, PlanStepId } from "@/content/types";
import {
  applyChoice,
  buildConsultMessage,
  consultReason,
  durationOptions,
  flowFor,
  formatMoney,
  needsConsult,
  nextScreen,
  personalPrice,
  planCtaHref,
  priceNote,
  quotePlan,
  previousScreen,
  screenForStage,
  stageOf,
  stageStatuses,
  summaryRows,
  type PlaceSelection,
  type PlanScreen,
  type PlanSelection,
} from "@/lib/plan-builder";
import { Reveal } from "@/components/ui/Reveal";
import { GroupPricing } from "./GroupPricing";
import { PlacePicker } from "./PlacePicker";
import { PlanChoices, type ChoiceVariant } from "./PlanChoices";
import { PlanProgress, pad } from "./PlanProgress";
import { PlanResult } from "./PlanResult";

// Troca de tela: o cartão escolhido aparece marcado, a tela sai, e só então a próxima entra.
// Escolha + saída ficam abaixo de 500 ms, janela em que o navegador não conta o deslocamento como CLS.
const HOLD_MS = 240;
const LEAVE_MS = 240;
// Escolhas que não avançam sozinhas (esperar mais antes de trocar faria a troca contar como CLS):
// o número de pessoas mostra o cálculo do grupo; a K30X mostra o endereço do box. Segue por "Continuar".
function staysOnChoice(step: PlanStepId, id: string) {
  return step === "groupSize" || (step === "location" && id === "box-khoury");
}

/** Colunas de cada pergunta: até 3 por linha, para nenhum rótulo quebrar palavra a palavra. */
const GRID: Record<PlanStepId, string> = {
  method: "md:grid-cols-2",
  service: "md:grid-cols-2",
  spreadsheetType: "md:grid-cols-3",
  // Ajustado ao número de planos do tipo escolhido (2 ou 3) em `gridFor`.
  duration: "sm:grid-cols-3",
  format: "md:grid-cols-2",
  groupSize: "grid-cols-2 md:grid-cols-4",
  frequency: "sm:grid-cols-3",
  personalType: "md:grid-cols-3",
  location: "md:grid-cols-2",
};

const VARIANT: Partial<Record<PlanStepId, ChoiceVariant>> = { method: "method", groupSize: "group" };

const order = (index: number) => ({ "--i": index, "--enter-i": index }) as CSSProperties;

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

interface PlanBuilderProps {
  content: PlansContent;
  contact: ContactContent;
  /** Destino do CTA final enquanto não houver WhatsApp configurado. */
  fallbackHref: string;
}

export function PlanBuilder({ content, contact, fallbackHref }: PlanBuilderProps) {
  const { stages, prompts, options, labels } = content;
  const headingId = useId();
  const [selection, setSelection] = useState<PlanSelection>({});
  const [screen, setScreen] = useState<PlanScreen>("method");
  const [leaving, setLeaving] = useState(false);
  // A primeira tela entra pelo reveal da seção; as seguintes, pela animação de troca.
  const [navigated, setNavigated] = useState(false);
  // "Alterar local" no resultado abre a localização direto na busca; voltar ("Alterar escolha") abre na rota já calculada.
  const [placeSearch, setPlaceSearch] = useState(false);
  const busy = useRef(false);
  const timers = useRef<number[]>([]);
  const stageRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const pendingTimers = timers.current;
    return () => pendingTimers.forEach(clearTimeout);
  }, []);

  // A cada troca, o foco vai para a pergunta nova (o leitor de tela anuncia) e a tela volta ao topo do configurador.
  useEffect(() => {
    if (!navigated) return;
    const stage = stageRef.current;
    headingRef.current?.focus({ preventScroll: true });
    if (!stage) return;
    const top = stage.getBoundingClientRect().top;
    if (top < parseFloat(getComputedStyle(stage).scrollMarginTop)) {
      stage.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
    }
  }, [screen, navigated]);

  function after(ms: number, callback: () => void) {
    if (ms <= 0) callback();
    else timers.current.push(window.setTimeout(callback, ms));
  }

  function goTo(target: PlanScreen, hold = 0) {
    if (busy.current) return;
    busy.current = true;
    // Só "Alterar local" (no resultado) abre a localização direto no formulário; qualquer outra navegação, não.
    if (target !== "place") setPlaceSearch(false);
    const reduced = prefersReducedMotion();
    after(reduced ? 0 : hold, () => {
      if (!reduced) setLeaving(true);
      after(reduced ? 0 : LEAVE_MS, () => {
        setScreen(target);
        setLeaving(false);
        setNavigated(true);
        busy.current = false;
      });
    });
  }

  function choose(step: PlanStepId, id: string) {
    if (busy.current) return;
    const next = applyChoice(selection, step, id as PlanSelection[typeof step], options);
    setSelection(next);
    if (!staysOnChoice(step, id)) goTo(nextScreen(next, step), HOLD_MS);
  }

  function confirmPlace(place: PlaceSelection) {
    if (busy.current) return;
    const next = { ...selection, place };
    setSelection(next);
    goTo(nextScreen(next, "place"));
  }

  /** Buscou "K30X" em "Outro box": a K30X é a opção do box do Khoury (sem deslocamento); volta ao local com ela marcada. */
  function chooseOrigin() {
    const origin = options.location.find((option) => option.pricing === "base");
    if (!origin || busy.current) return;
    setSelection(applyChoice(selection, "location", origin.id, options));
    goTo("location");
  }

  function changePlace() {
    setPlaceSearch(true);
    goTo("place");
  }

  const stage = stageOf(screen);
  const statuses = stageStatuses(selection, screen);
  const targets = statuses.map((_, index) => screenForStage(selection, index + 1));
  const previous = previousScreen(selection, screen);
  const flow = flowFor(selection);
  const answeredBefore =
    screen === "result" ? [] : flow.slice(0, flow.indexOf(screen)).map((step) => [step, selection[step]]);
  const soFar = summaryRows(Object.fromEntries(answeredBefore) as PlanSelection, content);
  const origin = isPending(content.location.origin) ? undefined : content.location.origin;
  const quote = quotePlan(selection, content);

  const announcement =
    screen === "groupSize" && quote?.kind === "personal" && quote.group
      ? `${quote.group.people} ${quote.group.people === 1 ? labels.person : labels.people}: ${
          quote.group.discountPercent > 0 ? `${quote.group.discountPercent}% ${labels.discountWord}` : labels.noDiscount
        }. ${labels.perPerson}: ${formatMoney(quote.group.perPerson)}${labels.perMonth}.`
      : screen === "location" && selection.location === "box-khoury" && origin
        ? `${origin.name}, ${content.location.originTagline}. ${origin.address}. ${content.location.originDistanceLabel}: ${content.location.originDistance}.`
        : "";

  /** Opções da tela, com o preço de cada cartão quando ele já é conhecido. */
  function choicesFor(step: PlanStepId) {
    const list = step === "duration" ? durationOptions(selection, options) : options[step];
    return list.map((option) => ({ ...option, price: priceNote(step, option.id, selection, content) }));
  }

  function gridFor(step: PlanStepId) {
    return step === "duration" && durationOptions(selection, options).length === 2 ? "sm:grid-cols-2" : GRID[step];
  }

  const backButton = previous && (
    <button
      type="button"
      className="pv-back eyebrow"
      onClick={() => {
        setPlaceSearch(false);
        goTo(previous);
      }}
    >
      <span aria-hidden="true">←</span>
      {labels.back}
    </button>
  );

  return (
    <Reveal className="pv-enter mt-14 md:mt-20">
      {/* Sempre montada (regiões vivas criadas já com texto costumam não ser lidas): anuncia o cálculo do grupo e a K30X. */}
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
      <div ref={stageRef} className="pv-stage">
        <div className="pv-enter-item" style={order(0)}>
          <PlanProgress
            stages={stages}
            statuses={statuses}
            targets={targets}
            label={labels.progress}
            completedLabel={labels.completed}
            onJump={(target) => goTo(target)}
          />
        </div>

        <div
          key={screen}
          className="pv-panel"
          data-phase={leaving ? "leaving" : undefined}
          data-animate={navigated ? "" : undefined}
        >
          {screen === "method" ? (
            <>
              <h3 ref={headingRef} id={headingId} tabIndex={-1} className="pv-prompt font-display mb-8 text-balance md:mb-10">
                {prompts.method}
              </h3>
              <PlanChoices
                options={options.method}
                selected={selection.method}
                variant="method"
                gridClassName={GRID.method}
                labelledBy={headingId}
                // Na primeira tela os cartões também entram em sequência com o reveal da seção.
                itemClassName="pv-item pv-enter-item"
                firstIndex={1}
                labels={labels}
                onChoose={(id) => choose("method", id)}
              />
              {selection.method && (
                <ContinueButton label={labels.continue} onClick={() => goTo(nextScreen(selection, "method"))} />
              )}
            </>
          ) : screen === "place" ? (
            // Nova camada: a localização ocupa o palco inteiro, sem a coluna da pergunta.
            <>
              <PlacePicker
                labels={content.location.labels}
                consultLabels={content.consult}
                automatic={content.pricing.distance.automatic}
                notListedSubmit={content.baseQuote.notListedSubmit}
                consultFor={(place) => {
                  const withPlace = { ...selection, place };
                  const reason = consultReason(withPlace, content);
                  if (!reason) return undefined;
                  const message = buildConsultMessage(withPlace, content);
                  return { reason, message, ...planCtaHref(contact, message, fallbackHref) };
                }}
                origin={origin}
                originFallbackName={options.location.find((option) => option.pricing === "base")?.label ?? ""}
                priceFor={(distanceKm) => personalPrice({ ...selection, place: { name: "", distanceKm } }, content)}
                perMonth={labels.perMonth}
                investmentLabel={selection.format === "small-group" ? labels.individualBase : labels.investment}
                initial={selection.place}
                startInSearch={placeSearch}
                headingId={headingId}
                headingRef={headingRef}
                onConfirm={confirmPlace}
                originAliases={content.location.originAliases}
                onChooseOrigin={options.location.some((option) => option.pricing === "base") ? chooseOrigin : undefined}
              />
              <div className="pv-item mt-10" style={order(9)}>
                {backButton}
              </div>
            </>
          ) : (
            <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-4">
                {/* No celular a legenda da barra de progresso já diz a etapa. */}
                <p className="pv-item eyebrow text-accent-text max-md:hidden" style={order(0)}>
                  {pad(stage)} — {stages[stage - 1]}
                </p>
                <h3
                  ref={headingRef}
                  id={headingId}
                  tabIndex={-1}
                  className="pv-item pv-prompt font-display text-balance md:mt-4"
                  style={order(1)}
                >
                  {prompts[screen]}
                </h3>

                {soFar.length > 0 && (
                  <div className="pv-item mt-8 hidden lg:block" style={order(2)}>
                    <p className="eyebrow text-fg-muted">{labels.soFar}</p>
                    <ul className="mt-3 space-y-1.5 text-sm leading-relaxed text-fg-muted">
                      {soFar.map((row) => (
                        <li key={row.step}>{row.value}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="pv-item mt-6 lg:mt-10" style={order(3)}>
                  {backButton}
                </div>
              </div>

              <div className="lg:col-span-8">
                {screen === "result" ? (
                  <PlanResult
                    selection={selection}
                    content={content}
                    contact={contact}
                    fallbackHref={fallbackHref}
                    onChangePlace={selection.location === "other" ? changePlace : undefined}
                    onEdit={() => goTo("method")}
                  />
                ) : (
                  <>
                    <PlanChoices
                      options={choicesFor(screen)}
                      selected={selection[screen]}
                      variant={VARIANT[screen] ?? "default"}
                      gridClassName={gridFor(screen)}
                      labelledBy={headingId}
                      itemClassName="pv-item"
                      firstIndex={2}
                      labels={labels}
                      onChoose={(id) => choose(screen, id)}
                    />
                    {screen === "groupSize" && quote?.kind === "personal" && quote.group && (
                      <GroupPricing
                        individual={quote.individual}
                        group={quote.group}
                        maxPeople={options.groupSize.length}
                        labels={labels}
                      />
                    )}
                    {screen === "groupSize" && selection.groupSize !== undefined && needsConsult(selection, content) && (
                      <p className="pv-group-pending">{labels.groupPending}</p>
                    )}
                    {screen === "groupSize" && quote?.kind === "personal" && quote.surchargePending && (
                      <p className="pv-group-pending">{content.baseQuote.surchargeNote}</p>
                    )}
                    {screen === "location" && selection.location === "box-khoury" && origin && (
                      <div className="pv-k30x">
                        <p className="pv-k30x-name font-display">{origin.name}</p>
                        <p className="eyebrow text-accent-text">{content.location.originTagline}</p>
                        <p className="mt-4 leading-relaxed text-fg-muted">{origin.address}</p>
                        <p className="pv-k30x-distance">
                          <span className="eyebrow text-fg-muted">{content.location.originDistanceLabel}</span>
                          <span className="font-display">{content.location.originDistance}</span>
                        </p>
                      </div>
                    )}
                    {selection[screen] !== undefined && (
                      <ContinueButton label={labels.continue} onClick={() => goTo(nextScreen(selection, screen))} />
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </Reveal>
  );
}

function ContinueButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" className="pv-continue eyebrow" onClick={onClick}>
      {label}
      <span aria-hidden="true">→</span>
    </button>
  );
}
