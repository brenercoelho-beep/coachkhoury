import { stat } from "node:fs/promises";
import { join } from "node:path";

/*
 * Só servidor. Confere se um arquivo de `public/` existe e não está vazio, a partir do caminho público
 * ("/material-gratuito/x.pdf"). Na hospedagem serverless, a pasta precisa estar no trace da rota que a lê
 * (`outputFileTracingIncludes` em next.config.ts).
 */
export async function publicFileExists(href: string): Promise<boolean> {
  const segments = href.split("/").filter(Boolean);
  // Só caminhos simples dentro de public/: nada de "..", que sairia da pasta.
  if (segments.length === 0 || segments.some((segment) => segment === ".." || segment === ".")) return false;
  try {
    const info = await stat(join(process.cwd(), "public", ...segments));
    return info.isFile() && info.size > 0;
  } catch {
    return false;
  }
}
