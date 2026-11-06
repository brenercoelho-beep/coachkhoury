/*
 * Índice de massa corporal (IMC) para adultos: peso (kg) / altura (m)².
 * Faixas: classificação da OMS para adultos (World Health Organization, "A healthy lifestyle – WHO
 * recommendations" e Technical Report Series 894, 2000). Não se aplica a menores de 18 anos, cuja avaliação usa
 * curvas de IMC por idade e sexo.
 */

export type BmiCategoryId = "underweight" | "normal" | "overweight" | "obesity1" | "obesity2" | "obesity3";

/** Limite superior (exclusivo) de cada faixa, na ordem. */
export const BMI_CATEGORIES: readonly { id: BmiCategoryId; min: number; max: number }[] = [
  { id: "underweight", min: 0, max: 18.5 },
  { id: "normal", min: 18.5, max: 25 },
  { id: "overweight", min: 25, max: 30 },
  { id: "obesity1", min: 30, max: 35 },
  { id: "obesity2", min: 35, max: 40 },
  { id: "obesity3", min: 40, max: Infinity },
];

/** Combinações de peso e altura plausíveis isoladamente podem dar um IMC impossível (ex.: 300 kg e 100 cm). */
const PLAUSIBLE = { min: 10, max: 80 };

export type BmiResult = { ok: true; value: number; category: BmiCategoryId } | { ok: false; reason: "implausible" };

/** IMC com uma casa decimal; a faixa é decidida pelo valor exibido, para número e faixa nunca divergirem. */
export function calculateBmi(weightKg: number, heightCm: number): BmiResult {
  const meters = heightCm / 100;
  const value = Math.round((weightKg / (meters * meters)) * 10) / 10;
  if (value < PLAUSIBLE.min || value > PLAUSIBLE.max) return { ok: false, reason: "implausible" };
  const category = BMI_CATEGORIES.find((range) => value < range.max)?.id ?? "obesity3";
  return { ok: true, value, category };
}
