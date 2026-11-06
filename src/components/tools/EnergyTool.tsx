"use client";

import { useState } from "react";
import { calculatorsCopy } from "@/content/calculators";
import { ACTIVITY_FACTORS, estimateEnergy, type ActivityLevelId, type EnergyResult } from "@/lib/calculators/energy";
import { RANGES, checkAge, checkNumber, type FormulaSex } from "@/lib/calculators/input";
import type { ResolvedCta } from "@/lib/cta";
import { CalculatorWizard } from "./CalculatorWizard";
import { ChoiceField, NumberField } from "./fields";
import { fill, formatNumber, numberError } from "./format";
import { EnergyBars, ResultNumber } from "./visuals";

type Field = "sex" | "age" | "weight" | "height" | "activity";

const toNumber = (text: string) => Number(text.replace(",", "."));
const ACTIVITY_IDS = Object.keys(ACTIVITY_FACTORS) as ActivityLevelId[];
/** Fator com as casas que ele tem: "1,2", "1,375", "1,55". */
const formatFactor = (factor: number) => String(factor).replace(".", ",");

/** Metabolismo basal (Mifflin–St Jeor) e gasto total pelo fator de atividade. Não sugere quanto comer. */
export function EnergyTool({ cta, onCancel }: { cta: ResolvedCta; onCancel: () => void }) {
  const copy = calculatorsCopy;
  const text = copy.energy;
  const [sex, setSex] = useState<FormulaSex | "">("");
  const [age, setAge] = useState("");
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [activity, setActivity] = useState<ActivityLevelId | "">("");
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [result, setResult] = useState<EnergyResult | null>(null);

  function validate(next: Partial<Record<Field, string | undefined>>) {
    setErrors(next);
    return Object.values(next).every((message) => !message);
  }

  function finish() {
    if (!sex || !activity) return false;
    setResult(
      estimateEnergy({ sex, age: Number(age), weightKg: toNumber(weight), heightCm: toNumber(height), activity }),
    );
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
          validate: () =>
            validate({
              sex: sex ? undefined : copy.errors.choice,
              age: numberError(checkAge(age), RANGES.age, copy.units.years),
            }),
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
                integer
                value={age}
                onChange={setAge}
                error={errors.age}
                slider={{ ...RANGES.age, max: 90, step: 1, initial: 30 }}
              />
            </>
          ),
        },
        {
          label: text.stages[1]!,
          validate: () =>
            validate({
              weight: numberError(checkNumber(weight, RANGES.weightKg), RANGES.weightKg, copy.units.kg),
              height: numberError(checkNumber(height, RANGES.heightCm), RANGES.heightCm, copy.units.cm),
            }),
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
            </>
          ),
        },
        {
          label: text.stages[2]!,
          validate: () => validate({ activity: activity ? undefined : copy.errors.choice }),
          content: (
            <ChoiceField
              legend={text.activityLegend}
              hint={text.activityHint}
              columns={1}
              value={activity}
              error={errors.activity}
              onChange={setActivity}
              options={ACTIVITY_IDS.map((id) => ({
                value: id,
                label: `${text.activityLevels[id].label} · × ${formatFactor(ACTIVITY_FACTORS[id])}`,
                description: text.activityLevels[id].description,
              }))}
            />
          ),
        },
      ]}
      resultSummary={
        result
          ? `${text.bmrLabel}: ${formatNumber(result.bmr)} ${copy.units.kcal}. ${text.tdeeLabel}: ${formatNumber(result.tdee)} ${copy.units.kcal}.`
          : ""
      }
      result={
        result && (
          <>
            <p className="eyebrow text-fg-muted">{text.tdeeLabel}</p>
            <ResultNumber value={result.tdee} decimals={0} unit={copy.units.kcal} />
            <p className="calc-result-tag">{fill(text.factorLabel, { fator: formatFactor(result.factor) })}</p>
            <EnergyBars
              bmr={result.bmr}
              tdee={result.tdee}
              label={text.chartLabel}
              unit={copy.units.kcal}
              rows={{ bmr: text.bmrLabel, tdee: text.tdeeLabel }}
            />
            <dl className="calc-defs">
              <div>
                <dt className="font-semibold">{text.bmrLabel}</dt>
                <dd className="text-fg-muted">{text.bmrText}</dd>
              </div>
              <div>
                <dt className="font-semibold">{text.tdeeLabel}</dt>
                <dd className="text-fg-muted">{text.tdeeText}</dd>
              </div>
            </dl>
            <p className="calc-result-text">{text.meaning}</p>
            <p className="calc-result-note">{text.limitation}</p>
          </>
        )
      }
    />
  );
}
