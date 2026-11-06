/** Letras e números, sem acento e sem caixa: "We Gym" → "wegym", "Goiânia" → "goiania". */
export function compact(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}
