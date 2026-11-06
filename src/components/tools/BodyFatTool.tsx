"use client";

import { useState } from "react";
import { calculatorsCopy } from "@/content/calculators";
import { estimateBodyFatNavy } from "@/lib/calculators/body-fat";
import { RANGES, checkAge, checkNumber, type FormulaSex } from "@/lib/calculators/input";
import type { ResolvedCta } from "@/lib/cta";
import { CalculatorWizard } from "./CalculatorWizard";
import { ChoiceField, NumberField } from "./fields";
import { fill, formatNumber, numberError } from "./format";
import { FatRing } from "./visuals";

type Field = "sex" | "age" | "height" | "neck" | "waist" | "hip" | "form";

const toNumber = (text: string) => Number(text.replace(",", "."));

/** Gordura corporal estimada pela equação da Marinha dos EUA. Sem medidas compatíveis, não há percentual. */
export function BodyFatTool({ cta, onCancel }: { cta: ResolvedCta; onCancel: () => void }) {
  const copy = calculatorsCopy;
  const text = copy.bodyFat;
  const [sex, setSex] = useState<FormulaSex | "">("");
  const [age, setAge] = useState("");
  const [height, setHeight] = useState("");
  const [neck, setNeck] = useState("");
  const [waist, setWaist] = useState("");
  const [hip, setHip] = useState("");
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [percent, setPercent] = useState<number | null>(null);
  const female = sex === "female";

  function validateProfile() {
    const next = {
      sex: sex ? undefined : copy.errors.choice,
      age: numberError(checkAge(age), RANGES.age, copy.units.years),
      height: numberError(checkNumber(height, RANGES.heightCm), RANGES.heightCm, copy.units.cm),
    };
    setErrors(next);
    return !next.sex && !next.age && !next.height;
  }

  function validateMeasures() {
    const next = {
      neck: numberError(checkNumber(neck, RANGES.neckCm), RANGES.neckCm, copy.units.cm),
      waist: numberError(checkNumber(waist, RANGES.waistCm), RANGES.waistCm, copy.units.cm),
      hip: female ? numberError(checkNumber(hip, RANGES.hipCm), RANGES.hipCm, copy.units.cm) : undefined,
    };
    setErrors(next);
    return !next.neck && !next.waist && !next.hip;
  }

  function finish() {
    if (!sex) return false;
    const estimate = estimateBodyFatNavy({
      sex,
      heightCm: toNumber(height),
      neckCm: toNumber(neck),
      waistCm: toNumber(waist),
      hipCm: female ? toNumber(hip) : undefined,
    });
    if (!estimate.ok) {
      setErrors({ form: estimate.reason === "inconsistent" ? text.inconsistent : text.outOfRange });
      return false;
    }
    setPercent(estimate.percent);
    return true;
  }

  return (
    <CalculatorWizard
      intro={text.intro}
      cta={cta}
      onCancel={onCancel}
      onRestart={() => setPercent(null)}
      finish={finish}
      steps={[
        {
          label: text.stages[0]!,
          validate: validateProfile,
          content: (
            <>
              <ChoiceField
                legend={copy.sex.legend}
                hint={copy.sex.hint}
                value={sex}
                error={errors.sex}
                onChange={setSex}
                options={[
                  { value: "male", label: copy.sex.male },
                  { value: "female", label: copy.sex.female },
                ]}
              />
              <NumberField
                label={copy.fields.age}
                unit={copy.units.years}
                hint={text.ageHint}
                integer
                value={age}
                onChange={setAge}
                error={errors.age}
              />
              <NumberField
                label={copy.fields.height}
                unit={copy.units.cm}
                value={height}
                onChange={setHeight}
                error={errors.height}
                slider={{ ...RANGES.heightCm, min: 130, max: 220, step: 1, initial: 170 }}
              />
            </>
          ),
        },
        {
          label: text.stages[1]!,
          validate: validateMeasures,
          content: (
            <>
              <div className="calc-howto">
                <p className="eyebrow">{text.howToTitle}</p>
                <p className="mt-2 leading-relaxed">{text.howTo.general}</p>
                <ul className="mt-3 space-y-1.5 leading-relaxed text-fg-muted">
                  <li>{text.howTo.neck}</li>
                  <li>{female ? text.howTo.waistFemale : text.howTo.waistMale}</li>
                  {female && <li>{text.howTo.hip}</li>}
                </ul>
              </div>
              <NumberField label={copy.fields.neck} unit={copy.units.cm} value={neck} onChange={setNeck} error={errors.neck} />
              <NumberField
                label={female ? copy.fields.waistFemale : copy.fields.waistMale}
                unit={copy.units.cm}
                value={waist}
                onChange={setWaist}
                error={errors.waist}
              />
              {female && (
                <NumberField label={copy.fields.hip} unit={copy.units.cm} value={hip} onChange={setHip} error={errors.hip} />
              )}
              {errors.form && (
                <p role="alert" tabIndex={-1} data-focus-error="" className="calc-form-error">
                  {errors.form}
                </p>
              )}
            </>
          ),
        },
      ]}
      resultSummary={percent === null ? "" : `${text.resultLabel}: ${formatNumber(percent, 1)}%.`}
      result={
        percent !== null && (
          <>
            <p className="eyebrow text-fg-muted">{text.resultLabel}</p>
            <FatRing percent={percent} label={text.ringLabel} />
            <p className="calc-result-text">{fill(text.meaning, { valor: `${formatNumber(percent, 1)}%` })}</p>
            <p className="calc-result-note">{text.limitation}</p>
          </>
        )
      }
    />
  );
}
