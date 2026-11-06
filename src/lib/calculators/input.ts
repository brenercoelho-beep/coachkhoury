/*
 * Leitura e validação das entradas numéricas das calculadoras. Aceita vírgula ou ponto decimal ("72,5" ou
 * "72.5"); recusa texto, sinais, separador de milhar e notação científica. Os limites ficam aqui, num só lugar.
 */

export interface NumberRange {
  min: number;
  max: number;
}

/** Faixas plausíveis para adultos (skill fitness-website); fora delas o cálculo não é feito. */
export const RANGES = {
  weightKg: { min: 30, max: 300 },
  heightCm: { min: 100, max: 250 },
  age: { min: 18, max: 100 },
  neckCm: { min: 20, max: 70 },
  waistCm: { min: 40, max: 200 },
  hipCm: { min: 50, max: 200 },
} satisfies Record<string, NumberRange>;

export type NumberError = "empty" | "invalid" | "range" | "minor";

export type NumberCheck = { ok: true; value: number } | { ok: false; error: NumberError };

const DECIMAL = /^\d{1,4}([.,]\d{1,2})?$/;
const INTEGER = /^\d{1,3}$/;

export function checkNumber(text: string, range: NumberRange): NumberCheck {
  const trimmed = text.trim();
  if (!trimmed) return { ok: false, error: "empty" };
  if (!DECIMAL.test(trimmed)) return { ok: false, error: "invalid" };
  const value = Number(trimmed.replace(",", "."));
  if (value < range.min || value > range.max) return { ok: false, error: "range" };
  return { ok: true, value };
}

/** Idade em anos completos. Abaixo de 18 o erro é específico: as fórmulas e faixas usadas são de adultos. */
export function checkAge(text: string): NumberCheck {
  const trimmed = text.trim();
  if (!trimmed) return { ok: false, error: "empty" };
  if (!INTEGER.test(trimmed)) return { ok: false, error: "invalid" };
  const value = Number(trimmed);
  if (value < RANGES.age.min) return { ok: false, error: value > 0 ? "minor" : "range" };
  if (value > RANGES.age.max) return { ok: false, error: "range" };
  return { ok: true, value };
}

export type FormulaSex = "male" | "female";
