"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import type { MethodContent, MethodStep } from "@/content/types";

interface MethodStepsProps {
  steps: MethodStep[];
  labels: MethodContent["stepLabels"];
}

const pad = (value: number) => String(value).padStart(2, "0");

/**
 * Etapas do método, uma por vez (padrão de abas da WAI-ARIA): setas, Home e End trocam a etapa; Tab entra no
 * conteúdo. Todos os painéis ocupam a mesma célula do grid, então a altura é a do maior e a troca não empurra a
 * página (CLS). A transição é só CSS (`.method-panel` em globals.css) e some com movimento reduzido.
 */
export function MethodSteps({ steps, labels }: MethodStepsProps) {
  const id = useId();
  const [active, setActive] = useState(0);
  const tabsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const last = steps.length - 1;

  function select(index: number, focus = false) {
    const next = Math.min(Math.max(index, 0), last);
    setActive(next);
    if (focus) tabsRef.current[next]?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const target = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowDown: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      ArrowUp: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    select(target, true);
  }

  return (
    <div>
      <h3 id={`${id}-heading`} className="eyebrow text-fg-muted">
        {labels.heading}
      </h3>

      <div
        role="tablist"
        aria-labelledby={`${id}-heading`}
        onKeyDown={handleKeyDown}
        className="mt-5 grid gap-1.5 sm:gap-3"
        style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
      >
        {steps.map((step, index) => (
          <button
            key={step.title}
            ref={(element) => {
              tabsRef.current[index] = element;
            }}
            type="button"
            role="tab"
            id={`${id}-tab-${index}`}
            aria-selected={index === active}
            aria-controls={`${id}-panel-${index}`}
            tabIndex={index === active ? 0 : -1}
            data-state={index < active ? "done" : index === active ? "active" : undefined}
            onClick={() => select(index)}
            className="method-tab"
          >
            <span aria-hidden="true" className="method-tab-bar" />
            <span className="method-tab-number font-display">{pad(index + 1)}</span>
            <span className="method-tab-title">{step.title}</span>
          </button>
        ))}
      </div>

      <div className="method-panels mt-10 md:mt-14">
        {steps.map((step, index) => (
          <div
            key={step.title}
            role="tabpanel"
            id={`${id}-panel-${index}`}
            aria-labelledby={`${id}-tab-${index}`}
            tabIndex={index === active ? 0 : -1}
            inert={index !== active}
            data-active={index === active ? "" : undefined}
            className="method-panel"
          >
            <span aria-hidden="true" className="method-panel-number font-display">
              {pad(index + 1)}
            </span>
            <div className="method-panel-body">
              <h4 className="font-display text-subtitle text-balance">{step.title}</h4>
              <p className="mt-4 max-w-xl text-lead text-fg-muted text-pretty">{step.description}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 flex items-center justify-between gap-4 border-t border-line pt-5">
        {/* Anuncia a troca feita pelos botões anterior/próxima, que não movem o foco. */}
        <p aria-live="polite" aria-atomic="true" className="eyebrow text-fg-muted">
          {labels.step} <span className="text-fg">{pad(active + 1)}</span> {labels.of} {pad(steps.length)}
          <span className="sr-only">: {steps[active]?.title}</span>
        </p>
        <div className="flex gap-2">
          {/* aria-disabled em vez de disabled: o botão não perde o foco ao chegar na primeira/última etapa. */}
          <StepButton label={labels.previous} disabled={active === 0} onClick={() => select(active - 1)} direction="previous" />
          <StepButton label={labels.next} disabled={active === last} onClick={() => select(active + 1)} direction="next" />
        </div>
      </div>
    </div>
  );
}

interface StepButtonProps {
  label: string;
  disabled: boolean;
  direction: "previous" | "next";
  onClick: () => void;
}

function StepButton({ label, disabled, direction, onClick }: StepButtonProps) {
  return (
    <button
      type="button"
      aria-disabled={disabled || undefined}
      onClick={disabled ? undefined : onClick}
      className="method-step-button"
    >
      <span className="sr-only">{label}</span>
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2">
        <path d={direction === "next" ? "M5 12h14M13 6l6 6-6 6" : "M19 12H5M11 6l-6 6 6 6"} strokeLinecap="square" />
      </svg>
    </button>
  );
}
