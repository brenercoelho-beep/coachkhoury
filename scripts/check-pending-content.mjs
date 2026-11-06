// Verificação antes de publicar (`npm run check:content`). Sai com código 1 se encontrar:
// - conteúdo pendente: labels de `pending("[...]")` e placeholders `[MAIÚSCULAS...]` em src/content;
// Só varre src/content, onde fica o conteúdo, para evitar falsos positivos com classes CSS e sintaxe TS.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const CONTENT_DIR = "src/content";
const PLACEHOLDER = /\[[A-ZÀ-Ú][A-ZÀ-Ú0-9º°/\- ]{2,}[^\]]*\]/g;
const PENDING_CALL = /pending\(\s*"([^"]*)"/g;

const findings = [];
let pendingCalls = 0;
let pendingLabelsFound = 0;

for (const file of readdirSync(CONTENT_DIR)) {
  if (!file.endsWith(".ts") || file.endsWith(".test.ts") || file === "pending.ts") continue;
  const path = join(CONTENT_DIR, file);
  const source = readFileSync(path, "utf8");

  for (const match of source.matchAll(PENDING_CALL)) {
    pendingCalls++;
    if (PLACEHOLDER.test(match[1])) pendingLabelsFound++;
    PLACEHOLDER.lastIndex = 0;
  }

  source.split("\n").forEach((line, index) => {
    for (const match of line.matchAll(PLACEHOLDER)) findings.push(`${path}:${index + 1}  ${match[0]}`);
  });
}

// Todo pending() deve ter um label no padrão, senão escaparia desta verificação.
if (pendingLabelsFound !== pendingCalls) {
  findings.push(`${pendingCalls - pendingLabelsFound} chamada(s) pending() com label fora do padrão [MAIÚSCULAS — instrução]`);
}

if (findings.length === 0) {
  console.log("Nenhum conteúdo pendente encontrado.");
} else {
  console.log(`${findings.length} item(ns) a resolver antes de publicar:\n`);
  console.log(findings.join("\n"));
  process.exitCode = 1;
}
