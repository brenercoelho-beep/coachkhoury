"use client";

import { useId } from "react";
import type { NumberRange } from "@/lib/calculators/input";
import { FieldError } from "@/components/ui/FieldError";

/*
 * Campos das ferramentas. O valor digitado é sempre texto (aceita "72,5"); quem valida é lib/calculators/input.ts.
 * Erros ficam ligados ao campo por aria-describedby e marcados com aria-invalid; o assistente (CalculatorWizard)
 * leva o foco ao primeiro campo inválido.
 */

interface NumberFieldProps {
  label: string;
  unit: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  /** Com `slider`, um controle deslizante acompanha o campo (atalho para toque e mouse). */
  slider?: NumberRange & { step: number; initial: number };
  integer?: boolean;
}

export function NumberField({ label, unit, value, onChange, error, hint, slider, integer }: NumberFieldProps) {
  const id = useId();
  const describedBy = [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ") || undefined;
  const numeric = Number(value.replace(",", "."));
  const sliderValue = value && Number.isFinite(numeric) && slider ? Math.min(Math.max(numeric, slider.min), slider.max) : slider?.initial;

  return (
    <div className="calc-field">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-sm leading-relaxed text-fg-muted">
          {hint}
        </p>
      )}
      <div className="calc-input-wrap" data-invalid={error ? "" : undefined}>
        <input
          id={id}
          type="text"
          inputMode={integer ? "numeric" : "decimal"}
          autoComplete="off"
          maxLength={7}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className="calc-input"
        />
        <span aria-hidden="true" className="calc-unit">
          {unit}
        </span>
      </div>
      {slider && (
        // Atalho visual: quem usa teclado ou leitor de tela digita no campo, que é o controle principal.
        <input
          type="range"
          aria-hidden="true"
          tabIndex={-1}
          min={slider.min}
          max={slider.max}
          step={slider.step}
          value={sliderValue}
          onChange={(event) => onChange(event.target.value.replace(".", ","))}
          className="calc-slider"
        />
      )}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

interface ChoiceOption<Value extends string> {
  value: Value;
  label: string;
  description?: string;
}

interface ChoiceFieldProps<Value extends string> {
  legend: string;
  hint?: string;
  options: ChoiceOption<Value>[];
  value: Value | "";
  onChange: (value: Value) => void;
  error?: string;
  columns?: 1 | 2;
}

export function ChoiceField<Value extends string>({
  legend,
  hint,
  options,
  value,
  onChange,
  error,
  columns = 2,
}: ChoiceFieldProps<Value>) {
  const id = useId();
  const describedBy = [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ") || undefined;

  return (
    <fieldset className="calc-field" aria-describedby={describedBy}>
      <legend className="font-semibold">{legend}</legend>
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-sm leading-relaxed text-fg-muted">
          {hint}
        </p>
      )}
      <div className={`mt-3 grid gap-2 ${columns === 2 ? "sm:grid-cols-2" : ""}`}>
        {options.map((option, index) => (
          <label key={option.value} className="calc-choice">
            <input
              type="radio"
              name={id}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              // O erro de "nenhuma opção" é marcado no primeiro item, para o foco ter onde ir.
              aria-invalid={error && index === 0 ? true : undefined}
              className="calc-choice-input"
            />
            <span className="calc-choice-mark" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block font-semibold">{option.label}</span>
              {option.description && (
                <span className="mt-0.5 block text-sm leading-snug text-fg-muted">{option.description}</span>
              )}
            </span>
          </label>
        ))}
      </div>
      <FieldError id={`${id}-error`} message={error} />
    </fieldset>
  );
}
