import { calculatorsCopy } from "@/content/calculators";
import type { NumberCheck, NumberRange } from "@/lib/calculators/input";

/** Números no padrão brasileiro: "22,9", "2.759". */
export function formatNumber(value: number, decimals = 0): string {
  return new Intl.NumberFormat("pt-BR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(
    value,
  );
}

/** Troca "{chave}" pelos valores: fill("Etapa {n} de {total}", { n: 1, total: 3 }). */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));
}

/** Mensagem de um campo numérico inválido; `undefined` quando está válido. */
export function numberError(check: NumberCheck, range: NumberRange, unit: string): string | undefined {
  if (check.ok) return undefined;
  const { errors } = calculatorsCopy;
  if (check.error === "range") return fill(errors.range, { min: formatNumber(range.min), max: formatNumber(range.max), unit });
  return errors[check.error];
}
