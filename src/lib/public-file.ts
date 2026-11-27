import { stat } from "node:fs/promises";
import { join } from "node:path";

/*
 * Só servidor (roda no build: o site é exportado estático). Tamanho em bytes de um arquivo não vazio de `public/`, a
 * partir do caminho público ("/downloads/planilhas/x.pdf"), ou null se não existir.
 */
export async function publicFileSize(href: string): Promise<number | null> {
  const segments = href.split("/").filter(Boolean);
  // Só caminhos simples dentro de public/: nada de "..", que sairia da pasta.
  if (segments.length === 0 || segments.some((segment) => segment === ".." || segment === ".")) return null;
  try {
    const info = await stat(join(process.cwd(), "public", ...segments));
    return info.isFile() && info.size > 0 ? info.size : null;
  } catch {
    return null;
  }
}
