"use client";

import { useState } from "react";
import { calculatorsCopy } from "@/content/calculators";
import { calculateBmi, type BmiCategoryId } from "@/lib/calculators/bmi";
import { RANGES, checkNumber } from "@/lib/calculators/input";
import type { ResolvedCta } from "@/lib/cta";
import { CalculatorWizard } from "./CalculatorWizard";
import { ChoiceField, NumberField } from "./fields";
import { fill, formatNumber, numberError } from "./format";
import { BmiScale, ResultNumber } from "./visuals";

type Field = "adult" | "weight" | "height" | "form";

/** IMC para adultos. Quem responde que tem menos de 18 anos recebe orientação e não vê classificação adulta. */
export function BmiTool({ cta, onCancel }: { cta: ResolvedCta; onCancel: () => void }) {
  const copy = calculatorsCopy;
  const text = copy.bmi;
  const [adult, setAdult] = useState<"yes" | "no" | "">("");
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [result, setResult] = useState<{ value: number; category: BmiCategoryId } | null>(null);

  function validateMeasures() {
    const next = {
      weight: numberError(checkNumber(weight, RANGES.weightKg), RANGES.weightKg, copy.units.kg),
      height: numberError(checkNumber(height, RANGES.heightCm), RANGES.heightCm, copy.units.cm),
    };
    setErrors(next);
    return !next.weight && !next.height;
  }

  function finish() {
    const bmi = calculateBmi(Number(weight.replace(",", ".")), Number(height.replace(",", ".")));
    if (!bmi.ok) {
      setErrors({ form: text.implausible });
      return false;
    }
    setResult({ value: bmi.value, category: bmi.category });
    return true;
  }

  return (
    <CalculatorWizard
      intro={text.intro}
      cta={cta}
      onCancel={onCancel}
      onRestart={() => setResult(null)}
      finish={finish}
      steps={[
        {
          label: text.stages[0]!,
          validate: () => {
            if (!adult) {
              setErrors({ adult: copy.errors.choice });
              return false;
            }
            return adult === "yes";
          },
          content: (
            <>
              <ChoiceField
                legend={text.adult.legend}
                hint={text.adult.hint}
                columns={1}
                value={adult}
                error={errors.adult}
                onChange={(value) => {
                  setAdult(value);
                  setErrors({});
                }}
                options={[
                  { value: "yes", label: text.adult.yes },
                  { value: "no", label: text.adult.no },
                ]}
              />
              {adult === "no" && (
                // Sem cálculo para menores: "Continuar" leva o foco a esta orientação.
                <div role="status" tabIndex={-1} data-focus-error="" className="calc-notice">
                  <p className="font-semibold">{text.minorTitle}</p>
                  <p className="mt-2 leading-relaxed text-fg-muted">{text.minorText}</p>
                </div>
              )}
            </>
          ),
        },
        {
          label: text.stages[1]!,
          validate: validateMeasures,
          content: (
            <>
              <NumberField
                label={copy.fields.weight}
                unit={copy.units.kg}
                value={weight}
                onChange={setWeight}
                error={errors.weight}
                slider={{ ...RANGES.weightKg, max: 200, step: 0.5, initial: 70 }}
              />
              <NumberField
                label={copy.fields.height}
                unit={copy.units.cm}
                value={height}
                onChange={setHeight}
                error={errors.height}
                slider={{ ...RANGES.heightCm, min: 130, max: 220, step: 1, initial: 170 }}
              />
              {errors.form && (
                <p role="alert" tabIndex={-1} data-focus-error="" className="calc-form-error">
                  {errors.form}
                </p>
              )}
            </>
          ),
        },
      ]}
      resultSummary={
        result ? `${text.resultLabel}: ${formatNumber(result.value, 1)}. ${text.categories[result.category]}.` : ""
      }
      result={
        result && (
          <>
            <p className="eyebrow text-fg-muted">{text.resultLabel}</p>
            <ResultNumber value={result.value} decimals={1} />
            <p className="calc-result-tag">{text.categories[result.category]}</p>
            <BmiScale
              value={result.value}
              category={result.category}
              label={text.scaleLabel}
              names={text.categories}
              ranges={text.rangeLabels}
            />
            <p className="calc-result-text">{fill(text.meaning, { faixa: text.categories[result.category] })}</p>
            <p className="calc-result-note">{text.limitation}</p>
          </>
        )
      }
    />
  );
}
