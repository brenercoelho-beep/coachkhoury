import type { FormulaSex } from "./input.ts";

/*
 * Gasto energético diário estimado.
 * Metabolismo basal (taxa metabólica de repouso): equação de Mifflin–St Jeor —
 *   Mifflin, M. D. et al. "A new predictive equation for resting energy expenditure in healthy individuals".
 *   American Journal of Clinical Nutrition, 51(2):241–247, 1990.
 *   homens:   10·peso(kg) + 6,25·altura(cm) − 5·idade + 5
 *   mulheres: 10·peso(kg) + 6,25·altura(cm) − 5·idade − 161
 * Gasto total = basal × fator de atividade. Os fatores abaixo (1,2 a 1,9) são os multiplicadores de atividade
 * usados de forma ampla com equações de metabolismo basal; são aproximações populacionais, não medidas da pessoa.
 */

export type ActivityLevelId = "sedentary" | "light" | "moderate" | "very" | "extra";

export const ACTIVITY_FACTORS: Record<ActivityLevelId, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  very: 1.725,
  extra: 1.9,
};

export interface EnergyInput {
  sex: FormulaSex;
  age: number;
  weightKg: number;
  heightCm: number;
  activity: ActivityLevelId;
}

export interface EnergyResult {
  /** kcal/dia, arredondado. */
  bmr: number;
  /** kcal/dia, arredondado. */
  tdee: number;
  factor: number;
}

export function mifflinStJeor({ sex, age, weightKg, heightCm }: Omit<EnergyInput, "activity">): number {
  return 10 * weightKg + 6.25 * heightCm - 5 * age + (sex === "male" ? 5 : -161);
}

export function estimateEnergy(input: EnergyInput): EnergyResult {
  const basal = mifflinStJeor(input);
  const factor = ACTIVITY_FACTORS[input.activity];
  return { bmr: Math.round(basal), tdee: Math.round(basal * factor), factor };
}
