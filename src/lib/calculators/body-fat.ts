import type { FormulaSex } from "./input.ts";

/*
 * Percentual de gordura estimado pelas circunferências — método da Marinha dos EUA (US Navy):
 * Hodgdon, J. A.; Beckett, M. B. "Prediction of percent body fat for U.S. Navy men/women from body
 * circumferences and height". Naval Health Research Center, relatórios 84-11 e 84-29, 1984.
 * Versão métrica (medidas em cm), com logaritmo na base 10:
 *   homens:   %G = 495 / (1,0324 − 0,19077·log10(abdômen − pescoço) + 0,15456·log10(altura)) − 450
 *   mulheres: %G = 495 / (1,29579 − 0,35004·log10(cintura + quadril − pescoço) + 0,22100·log10(altura)) − 450
 * Protocolo: homens medem o abdômen na altura do umbigo; mulheres, a cintura no ponto mais estreito e o
 * quadril no ponto mais largo dos glúteos. É uma estimativa com erro de alguns pontos percentuais.
 */

export interface NavyInput {
  sex: FormulaSex;
  heightCm: number;
  neckCm: number;
  /** Homens: abdômen na altura do umbigo. Mulheres: cintura no ponto mais estreito. */
  waistCm: number;
  /** Obrigatório na equação feminina; ignorado na masculina. */
  hipCm?: number;
}

export type NavyResult =
  | { ok: true; percent: number }
  | { ok: false; reason: "hip-required" | "inconsistent" | "out-of-range" };

/** Fora desta faixa o resultado indica medida trocada ou fora do protocolo, não uma composição real. */
const PLAUSIBLE = { min: 2, max: 60 };

export function estimateBodyFatNavy(input: NavyInput): NavyResult {
  const { sex, heightCm, neckCm, waistCm, hipCm } = input;
  let density: number;

  if (sex === "male") {
    const span = waistCm - neckCm;
    if (span <= 0) return { ok: false, reason: "inconsistent" };
    density = 1.0324 - 0.19077 * Math.log10(span) + 0.15456 * Math.log10(heightCm);
  } else {
    if (hipCm === undefined) return { ok: false, reason: "hip-required" };
    const span = waistCm + hipCm - neckCm;
    if (span <= 0) return { ok: false, reason: "inconsistent" };
    density = 1.29579 - 0.35004 * Math.log10(span) + 0.221 * Math.log10(heightCm);
  }

  const percent = Math.round((495 / density - 450) * 10) / 10;
  if (!Number.isFinite(percent) || percent < PLAUSIBLE.min || percent > PLAUSIBLE.max) {
    return { ok: false, reason: "out-of-range" };
  }
  return { ok: true, percent };
}
