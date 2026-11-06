"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { calculatorsCopy, type CalculatorIntro } from "@/content/calculators";
import type { ResolvedCta } from "@/lib/cta";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { fill } from "./format";

export interface WizardStep {
  label: string;
  content: ReactNode;
  /** Confere os campos da etapa (e mostra os erros); `false` mantém a pessoa na etapa. */
  validate: () => boolean;
}

interface CalculatorWizardProps {
  intro: CalculatorIntro;
  steps: WizardStep[];
  /** Calcula ao fim da última etapa; `false` mantém a pessoa nela (o motivo aparece no conteúdo da etapa). */
  finish: () => boolean;
  /** Conteúdo da tela de resultado (número, gráfico e explicação). */
  result: ReactNode;
  /** Frase anunciada aos leitores de tela quando o resultado aparece. */
  resultSummary: string;
  cta: ResolvedCta;
  onRestart: () => void;
  onCancel: () => void;
}

type Phase = { kind: "intro" } | { kind: "step"; index: number } | { kind: "result" };

/**
 * Roteiro comum das três ferramentas: abertura → etapas curtas → resultado. Cuida da barra de progresso, dos
 * botões (voltar, continuar, cancelar, refazer), do foco a cada troca de tela e do anúncio do resultado.
 * Os dados ficam só no estado do React: nada é enviado nem guardado.
 */
export function CalculatorWizard({
  intro,
  steps,
  finish,
  result,
  resultSummary,
  cta,
  onRestart,
  onCancel,
}: CalculatorWizardProps) {
  const copy = calculatorsCopy;
  const [phase, setPhase] = useState<Phase>({ kind: "intro" });
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const headingRef = useRef<HTMLHeadingElement & HTMLParagraphElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  // A cada troca de tela o foco vai para o título dela (o leitor de tela anuncia onde a pessoa está).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [phase]);

  function go(next: Phase, dir: "forward" | "back") {
    setDirection(dir);
    setPhase(next);
  }

  function focusFirstInvalid() {
    // Depois do re-render com os erros, leva o foco ao primeiro campo inválido ou à mensagem de erro da etapa.
    requestAnimationFrame(() =>
      panelRef.current?.querySelector<HTMLElement>("[aria-invalid='true'], [data-focus-error]")?.focus(),
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (phase.kind !== "step") return;
    const step = steps[phase.index];
    if (!step || !step.validate()) return focusFirstInvalid();
    if (phase.index < steps.length - 1) return go({ kind: "step", index: phase.index + 1 }, "forward");
    if (!finish()) return focusFirstInvalid();
    go({ kind: "result" }, "forward");
  }

  function back() {
    if (phase.kind === "step") go(phase.index === 0 ? { kind: "intro" } : { kind: "step", index: phase.index - 1 }, "back");
  }

  function restart() {
    onRestart();
    go({ kind: "step", index: 0 }, "back");
  }

  const stages = [...steps.map((step) => step.label), copy.resultStage];
  const current = phase.kind === "step" ? phase.index : phase.kind === "result" ? steps.length : -1;
  const phaseKey = phase.kind === "step" ? `step-${phase.index}` : phase.kind;

  return (
    <div className="calc-wizard">
      {phase.kind !== "intro" && (
        <ol className="calc-progress" aria-label={fill(copy.stepOf, { n: current + 1, total: stages.length })}>
          {stages.map((stage, index) => (
            <li
              key={stage}
              data-status={index < current ? "complete" : index === current ? "current" : undefined}
              aria-current={index === current ? "step" : undefined}
            >
              <span aria-hidden="true" className="calc-progress-bar" />
              <span className="calc-progress-label eyebrow">
                <span className="calc-progress-num">{String(index + 1).padStart(2, "0")}</span>
                <span className="max-sm:sr-only">{stage}</span>
              </span>
            </li>
          ))}
        </ol>
      )}

      <div ref={panelRef} key={phaseKey} className="calc-panel" data-direction={direction}>
        {phase.kind === "intro" && (
          <>
            <p ref={headingRef} tabIndex={-1} className="calc-intro-text font-display">
              {intro.text}
            </p>
            <dl className="calc-method">
              <dt className="eyebrow text-fg-muted">{copy.methodLabel}</dt>
              <dd className="mt-2 leading-relaxed">{intro.method}</dd>
            </dl>
            <p className="calc-privacy">{copy.privacy}</p>
            <div className="calc-actions">
              <button type="button" className="calc-button calc-button-primary" onClick={() => go({ kind: "step", index: 0 }, "forward")}>
                {copy.start}
              </button>
              <button type="button" className="calc-button calc-button-ghost" onClick={onCancel}>
                {copy.cancel}
              </button>
            </div>
          </>
        )}

        {phase.kind === "step" && (
          <form noValidate onSubmit={handleSubmit}>
            <p className="eyebrow text-accent-text">{fill(copy.stepOf, { n: phase.index + 1, total: stages.length })}</p>
            <h3 ref={headingRef} tabIndex={-1} className="calc-step-title font-display">
              {steps[phase.index]?.label}
            </h3>
            <div className="calc-fields">{steps[phase.index]?.content}</div>
            <div className="calc-actions">
              <button type="submit" className="calc-button calc-button-primary">
                {phase.index === steps.length - 1 ? copy.seeResult : copy.next}
              </button>
              <button type="button" className="calc-button calc-button-secondary" onClick={back}>
                {copy.back}
              </button>
              <button type="button" className="calc-button calc-button-ghost sm:ml-auto" onClick={onCancel}>
                {copy.cancel}
              </button>
            </div>
          </form>
        )}

        {phase.kind === "result" && (
          <>
            <h3 ref={headingRef} tabIndex={-1} className="eyebrow text-accent-text">
              {copy.resultStage}
            </h3>
            <div className="calc-result">{result}</div>
            <dl className="calc-method">
              <dt className="eyebrow text-fg-muted">{copy.methodLabel}</dt>
              <dd className="mt-2 leading-relaxed">{intro.method}</dd>
            </dl>
            <p role="note" className="calc-disclaimer">
              {copy.disclaimer}
            </p>
            <div className="calc-next">
              <p className="eyebrow text-fg-muted">{copy.nextStepTitle}</p>
              <p className="mt-2 leading-relaxed">{copy.nextStepText}</p>
              <div className="calc-actions">
                <ButtonLink cta={cta} />
                <button type="button" className="calc-button calc-button-secondary" onClick={restart}>
                  {copy.restart}
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      <p role="status" className="sr-only">
        {phase.kind === "result" ? resultSummary : ""}
      </p>
    </div>
  );
}
