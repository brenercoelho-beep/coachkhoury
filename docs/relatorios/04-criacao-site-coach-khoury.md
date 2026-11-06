# Relatório da Etapa

## 1. Objetivo
Criar a primeira versão do site premium do Coach Khoury a partir da arquitetura do template: ler as regras,
os agentes, as skills e os relatórios; analisar a identidade visual oficial (`khoury.pdf`); planejar; definir a
arquitetura e o design system; implementar a landing page com conteúdo pendente explícito (sem dados
inventados); testar e auditar.

**Etapa declarada pelo usuário.** O usuário pediu, em uma única solicitação, que a etapa fosse construída,
verificada e auditada, e que ao final fosse criado **um** relatório. Por isso, este relatório cobre em
conjunto as fases formais 1 (Planejamento), 2 (Arquitetura), 3 (UX/UI – design system) e 4 (Desenvolvimento)
do `docs/fluxo-de-trabalho.md`, mais a auditoria da etapa (CLAUDE.md §22: etapa declarada pelo usuário).

## 2. Data
2026-09-25 — obtida do sistema com `Get-Date -Format yyyy-MM-dd` (PowerShell) imediatamente antes da criação.

## 3. O que foi realizado

**Leitura prévia (integral):** `CLAUDE.md`, `docs/fluxo-de-trabalho.md`, os 9 agentes de `.claude/agents/`,
as 9 skills de `.claude/skills/`, os relatórios 01–03, `.claude/settings.json`, `.gitignore` e `README.md`.

**Identidade visual (`khoury.pdf`):**
- O arquivo não estava na pasta do projeto; foi encontrado em `C:\Users\Brener\Downloads\khoury.pdf` e só lido.
  Uma cópia foi colocada em `docs/identidade-visual/khoury.pdf`.
- Análise da estrutura interna com scripts Node sem dependências (no scratchpad):
  - 1 página, 100% vetorial (26 formas, sem imagens);
  - CorelDRAW 2022, criado em 02/04/2024;
  - sem fontes embutidas;
  - perfil sRGB.
- Cores extraídas dos operadores de cor: `#FF0000`, `#000000`, `#FFFFFF`, `#4D4D4D`.
- Conversão direta dos caminhos vetoriais para SVG, sem redesenho. Os 4 elementos foram separados por
  agrupamento espacial: logo, #TEAMKHOURY, selo KBOX CrossFit e @khoury_crossfit.
- Otimização: coordenadas deslocadas para a origem e arredondadas a 0,1. O logo foi de 56,6 KB para 47,1 KB
  (16,4 KB com gzip). Comparação visual renderizada com o Chrome headless, sem diferença perceptível.
- Tipografia: não identificável com segurança; registrada como pendente.
- Análise documentada em `docs/identidade-visual.md`.

**Planejamento:** mapa de seções, caminhos de conversão, conteúdo disponível e faltante e copy proposta,
registrados em `docs/planejamento.md` (criado depois do achado 4 da auditoria).

**Arquitetura:**
- Projeto Next.js montado à mão, sem `create-next-app`, para não sobrescrever `CLAUDE.md`, `README.md`,
  `.claude/` e `docs/` (resolve o M4 da auditoria 02). Arquivos: `package.json`, `tsconfig.json`,
  `next.config.ts`, `postcss.config.mjs` e `eslint.config.mjs`.
- Versões conferidas no npm antes de fixar (ver seção 9) e documentação do Next 16 consultada em
  `node_modules/next/dist/docs`: ESLint flat config, SVG no `next/image`, robots e eixos da fonte Archivo.
- Modelo de conteúdo genérico em `src/content/types.ts`, conteúdo do cliente em `src/content/site.ts` e
  marcador `pending()` em `src/content/pending.ts`.
- Decisões documentadas em `docs/arquitetura.md`.

**Design system:**
- Tokens da marca em `src/brand/tokens.css`: 4 cores oficiais, mais neutros derivados identificados como tais.
- Tokens semânticos no Tailwind 4, em `src/app/globals.css`:
  - paleta e raios padrão removidos, para que só os tokens existam;
  - escala tipográfica fluida (`display`, `title`, `subtitle`, `lead`);
  - curva de easing.
- Três temas de seção (escuro, claro, marca), com contraste AA calculado para cada combinação.
- Fonte Archivo variável (peso + largura) como família única, decisão provisória.
- Utilitários `font-display`, `eyebrow`, `container-page`, `section-y`, `pending-surface`, `text-outline`.
- Animações em CSS com `prefers-reduced-motion`:
  - entrada do hero por linhas;
  - reveal por scroll (`IntersectionObserver`, que só esconde o conteúdo abaixo da dobra, depois da hidratação);
  - movimento sutil da mídia do hero via `animation-timeline: scroll()`;
  - fade do menu com `@starting-style`.

**Implementação:**
- Componentes de base: `ButtonLink` (variantes e tamanhos), `SectionHeader`, `PendingBlock`/`PendingInline`
  e `Reveal`.
- Layout:
  - `SiteHeader`;
  - `MobileMenu`, com `<dialog>` nativo (foco, `Esc`, trava de rolagem);
  - `SiteFooter`.
- Mídia: `HeroMedia` (pendente, imagem ou vídeo), o ponto de extensão para as técnicas de scroll.
- Seções: `Hero`, `Objectives`, `Method`, `SocialProof`, `TrainingPaths`, `Tools`, `LeadMagnet` e `FinalCta`.
- Formulário `LeadForm`:
  - nome e canal WhatsApp/e-mail, com `type`, `inputmode` e `autocomplete` corretos;
  - consentimento não marcado de fábrica e honeypot;
  - erros com `aria-describedby`, foco no primeiro campo inválido e região `aria-live`;
  - **modo prévia**: valida, mas não envia nem armazena nada.
- Rotas: `/`, `/politica-de-privacidade` (modelo com pendências jurídicas, `noindex`), `robots.txt` e
  `sitemap.xml`.
- Metadata com title, description, canonical, Open Graph, Twitter, `lang="pt-BR"`, `themeColor` e
  `noindex` enquanto houver pendências.
- Cabeçalhos de segurança em `next.config.ts` e `poweredByHeader: false`.
- Lógica pura com testes: `lib/whatsapp.ts`, `lib/cta.ts` e `lib/lead-validation.ts`.
- Script `scripts/check-pending-content.mjs` (`npm run check:content`).

**Testes e revisão visual:** ver seção 10. Problemas encontrados nos testes e corrigidos:
- CTA do cabeçalho visível no celular, porque as classes `hidden` e `inline-flex` conflitavam, o que espremia
  o botão do menu para 34×44 px;
- links do menu desktop com 31 px de altura;
- CTA do hero fora da primeira tela em 1440×900;
- manifesto do Método competindo com o título do hero;
- hachura ilegível sobre o vermelho;
- pontos separadores órfãos no rodapé mobile;
- erros de lint (`<a>` para rotas internas; `alt` não detectado em spread; export anônimo).

**Auditoria:** agente `auditor`, com veredito "aprovado com ressalvas". Os achados foram tratados conforme a
seção 11.

## 4. Arquivos e pastas criados

Pastas:
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\app\`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\app\politica-de-privacidade\`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\brand\`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\forms\`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\layout\`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\media\`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\sections\`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\ui\`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\content\`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\lib\`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\public\`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\public\brand\`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\scripts\`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\docs\identidade-visual\`

Configuração:
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\package.json`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\tsconfig.json`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\next.config.ts`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\postcss.config.mjs`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\eslint.config.mjs`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\.env.example`

Código:
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\app\globals.css`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\app\layout.tsx`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\app\page.tsx`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\app\robots.ts`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\app\sitemap.ts`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\app\politica-de-privacidade\page.tsx`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\brand\tokens.css`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\content\types.ts`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\content\pending.ts`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\content\site.ts`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\content\privacy.ts`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\lib\whatsapp.ts`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\lib\whatsapp.test.ts`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\lib\cta.ts`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\lib\cta.test.ts`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\lib\lead-validation.ts`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\lib\lead-validation.test.ts`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\lib\site-cta.ts`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\lib\site-url.ts`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\ui\ButtonLink.tsx`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\ui\SectionHeader.tsx`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\ui\Pending.tsx`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\ui\Reveal.tsx`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\layout\SiteHeader.tsx`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\layout\MobileMenu.tsx`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\layout\SiteFooter.tsx`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\media\HeroMedia.tsx`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\sections\Hero.tsx`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\sections\Objectives.tsx`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\sections\Method.tsx`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\sections\SocialProof.tsx`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\sections\TrainingPaths.tsx`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\sections\Tools.tsx`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\sections\LeadMagnet.tsx`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\sections\FinalCta.tsx`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\forms\LeadForm.tsx`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\scripts\check-pending-content.mjs`

Marca e documentação:
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\public\brand\coach-khoury-logo.svg`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\public\brand\team-khoury-hashtag.svg`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\docs\identidade-visual\khoury.pdf` (cópia do original)
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\docs\identidade-visual\kbox-crossfit.svg`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\docs\identidade-visual\instagram-handle.svg`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\docs\identidade-visual.md`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\docs\arquitetura.md`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\docs\planejamento.md`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\docs\relatorios\04-criacao-site-coach-khoury.md`

Gerados por ferramentas (ignorados pelo `.gitignore`, exceto o lockfile):
- `package-lock.json` (npm, **deve ser versionado**)
- `node_modules\` (npm)
- `.next\` (build)
- `next-env.d.ts` (Next)
- `tsconfig.tsbuildinfo` (TypeScript)

Fora do projeto (scratchpad da sessão; não fazem parte do template):
- `C:\Users\Brener\AppData\Local\Temp\claude\C--Users-Brener-Documents-PROJETOS-SITES-FITNESS-PREMIUM-TEMPLATE\93c71786-24bd-4e5e-ae2d-31aadddb9636\scratchpad\`:
  - `pdfinspect.cjs`, `ops.cjs`, `pdf2svg.cjs`, `split.cjs`, `optimize.cjs`, `paths.json`, SVGs e prévias;
  - `qa\cdp.mjs`, `qa\responsive.mjs`, `qa\interaction.mjs`, `qa\shot-contato.mjs`;
  - capturas em `qa\shots1\`, `qa\shots2\`, `qa\shots3\`.
- O agente `auditor` informou ter salvo capturas e JSON em `...\scratchpad\audit\`.

## 5. Arquivos modificados
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\README.md` — como rodar (Node ≥ 22.18,
  scripts), nova estrutura de pastas e referência a `docs/arquitetura.md`.

Não modificados: `CLAUDE.md`, `.gitignore`, `.claude/settings.json`, agentes, skills, `docs/fluxo-de-trabalho.md`
e os relatórios 01–03. O arquivo original `C:\Users\Brener\Downloads\khoury.pdf` foi só lido e copiado.

## 6. Arquivos removidos
Nenhum arquivo do projeto foi removido. A pasta gerada `.next\` foi apagada e recriada duas vezes (`rm -rf .next`)
para builds limpos.

## 7. Agentes utilizados
- `auditor`: revisão independente da etapa, sem modificar arquivos.
  - Veredito: **aprovado com ressalvas**, 0 bloqueantes, 6 importantes e várias sugestões (ver seção 11).
  - Rodou `typecheck`, `lint`, `test` e `check:content`, e os scripts `responsive.mjs` e `interaction.mjs`
    contra o servidor.
- Não acionados (decisão da sessão principal, seguindo o CLAUDE.md §19, "nunca executar todos os agentes"):
  - `conversao-cro`, `fitness-ux`, `arquiteto`, `ui-ux-premium`, `seo`, `performance`, `mobile-qa` e
    `security-lgpd`;
  - no lugar deles, as skills correspondentes foram consultadas e os testes de mobile e acessibilidade
    rodaram na sessão principal.
  - Isso significa que as fases 1–3 **não** tiveram a revisão especializada prevista na tabela do fluxo.
    Fica registrado como pendência.

## 8. Skills utilizadas
Consultadas pela leitura integral dos arquivos `SKILL.md`, não pela ferramenta Skill, e aplicadas durante a etapa:
- `premium-web-design`: tokens, tipografia, anti-padrões.
- `conversion-landing-page`: ordem das seções, CTAs, formato `wa.me`, formulário.
- `fitness-website`: linguagem ética, avisos, regras de antes/depois e depoimentos.
- `accessibility`: checklist e testes de teclado, foco e contraste.
- `mobile-qa`: larguras, toque, inputs, safe area.
- `performance`: LCP, imagens, fontes, vídeo.
- `seo`: metadata, robots, sitemap, sem JSON-LD inventado.
- `security-lgpd`: honeypot, consentimento, segredos, cabeçalhos.
- `relatorio-etapa`: este relatório.

## 9. Dependências
Instaladas com `npm install` (após confirmação do usuário na regra `ask` do `settings.json`): 358 pacotes e
0 vulnerabilidades segundo o `npm audit` da instalação.

| Pacote | Versão | Tipo |
|---|---|---|
| next | 16.3.6 | dependência |
| react / react-dom | 19.3.0 | dependência |
| typescript | 6.0.3 | dev |
| tailwindcss / @tailwindcss/postcss | 4.3.3 | dev |
| postcss | 8.5.28 | dev |
| eslint | 9.39.5 | dev |
| eslint-config-next | 16.3.6 | dev |
| @types/react / @types/react-dom | 19.3.0 | dev |
| @types/node | ^24 | dev |

Justificativas:
- **TypeScript 6.0 (e não 7.0):** o `typescript-eslint` 8.70 exige `typescript <6.1`.
- **ESLint 9 (e não 10):** o `eslint-plugin-react` não declara suporte ao 10.
- **GSAP não instalado:** não há necessidade real nesta etapa.
- **Nenhuma biblioteca de testes:** os testes usam o `node --test` nativo.
- Fonte Archivo baixada no build pelo `next/font/google` e servida pelo próprio site (arquivo woff2 de 90.096 B,
  segundo o auditor).

## 10. Verificações e testes
Todos executados com resultado real (Node v24.21.0, Chrome headless via protocolo DevTools, servidor de
produção `next start`):

| Verificação | Resultado |
|---|---|
| `npm run typecheck` | 0 erros (execução final) |
| `npm run lint` | 0 erros, 0 avisos (execução final; a 1ª execução teve 2 erros e 3 avisos, corrigidos) |
| `npm test` | 11 testes em 3 suítes: 11 passaram, 0 falharam |
| `npm run build` (limpo) | sucesso; 5 rotas estáticas (`/`, `/_not-found`, `/politica-de-privacidade`, `/robots.txt`, `/sitemap.xml`) |
| `npm run check:content` | falha com código 1, **como esperado**: 21 conteúdos pendentes + `NEXT_PUBLIC_SITE_URL` ausente |
| Responsividade (320, 375, 390, 414, 768, 1024, 1280, 1440) | rolagem horizontal = 0 em todas; 1 `h1`; sem salto de headings; corpo 16 px; imagens com `alt`; CTA principal dentro da 1ª tela em todas |
| Alvos de toque | todos ≥ 44 px, exceto o skip link (1×1 até receber foco, esperado) e o checkbox de consentimento (24×24, mínimo WCAG 2.2; o label é clicável) |
| Testes de interação (`interaction.mjs`) | **40/40 PASS**: cabeçalhos HTTP, `noindex`, `robots`, `lang`, OG, canonical; menu mobile; skip link; ordem e visibilidade do foco; formulário (detalhes abaixo); reveal; lazy da hashtag |
| Contraste (fórmula WCAG, 17 pares de tokens) | todos os pares usados atingem AA; branco sobre `#FF0000` (4,0:1) reprovado e **não usado** |
| Revisão visual (capturas 320/375/1440) | feita pela sessão principal; 7 problemas encontrados e corrigidos (seção 3) |
| JS carregado pela home | 9 scripts, 601.043 B sem compressão, cerca de 185,7 KB com gzip (medido com `gzip -9`); HTML de 85.664 B |
| Console do navegador | só o erro 404 de `/favicon.ico` (ícone pendente) |
| Auditoria (`auditor`) | aprovado com ressalvas |

Detalhes das verificações de interação:
- **Menu mobile:** abre; foco vai para dentro; rolagem do fundo travada; `Esc` fecha; foco volta ao botão;
  link fecha o menu e rola até a seção sem ficar atrás do cabeçalho.
- **Formulário:** 3 erros ao enviar vazio, com foco no 1º campo inválido e `aria-describedby`; modo prévia ao
  enviar dados válidos; consentimento não marcado de fábrica; troca de canal ajusta `type`, `inputmode` e
  `autocomplete`.
- **Movimento:** reveal oculta e revela ao rolar; imagem lazy da hashtag carrega.
- **Cabeçalhos HTTP:** presentes os 5 de segurança; ausentes `x-powered-by` e `set-cookie`.

Não verificado:
- Lighthouse e Core Web Vitals (LCP, INP, CLS): exigiria baixar o pacote via `npx`, o que é instalação.
- Leitor de tela real (NVDA/VoiceOver), zoom de 200%, orientação paisagem.
- Safari, Firefox e dispositivos reais: tudo foi feito em emulação no Chrome desktop.
- Teclado virtual sobre o formulário: não reproduzível em emulação.
- Com movimento reduzido: as capturas usaram `prefers-reduced-motion: reduce` (tudo visível); com movimento
  normal, só foram testados o reveal e o lazy, não a entrada do hero quadro a quadro.
- Renderizadores de prova social real (antes/depois, depoimentos, vídeos, números), vídeo no hero e envio
  real do formulário (`fetch`): **implementados, não verificados**, porque não há material nem endpoint.
- Coerência da copy com o briefing, feita pelo auditor: não verificada, porque o briefing só existia na
  conversa; agora está resumido em `docs/planejamento.md`.

## 11. Problemas encontrados

Durante a implementação (corrigidos):
- Conflito de utilitários `hidden`/`inline-flex`: o CTA do cabeçalho aparecia no celular e espremia o botão
  do menu. Corrigido envolvendo o CTA num `div` responsivo e adicionando a prop `size` ao `ButtonLink`.
- CTA do hero fora da primeira tela em 1440×900. Corrigido reduzindo o `display` máximo para 7rem e o
  espaçamento superior.
- Lint (2 erros e 3 avisos). Corrigido.
- Hachura de "pendente" ilegível sobre o vermelho. Corrigido com `color-mix` a partir da cor do texto.
- Um processo antigo do `next start` continuou ativo após o `TaskStop` (o comando encerrou só o `npx`),
  gerando `EADDRINUSE`. O processo foi identificado pelo PID e encerrado; o servidor foi iniciado com
  `node` direto.
- Falso positivo do `check:content` no comentário de `pending.ts`. Corrigido.

Achados da auditoria:
- **I1 (corrigido)** — regex do `check:content` deixava escapar `[E-MAIL …]`: listava 20 itens de 21.
  Regex reescrita, contagem de chamadas `pending()` conferida; agora lista 21.
- **I2 (corrigido)** — canonical, OG e sitemap caem em `http://localhost:3000` sem `NEXT_PUBLIC_SITE_URL`.
  O `check:content` agora falha sem a variável. O build de produção **não** falha: é pendência de deploy.
- **I3 (corrigido)** — `engines` dizia Node ≥ 20.9, mas os testes exigem ≥ 22.18. Ajustados
  `package.json`, `README.md` e `docs/arquitetura.md`.
- **I4 (corrigido)** — planejamento não registrado. Criado `docs/planejamento.md`; a natureza combinada da
  etapa foi declarada na seção 1.
- **I5 (pendente)** — vídeo do hero sem botão de pausa (WCAG 2.2.2). Hoje não aparece, porque a mídia está
  pendente; o requisito foi anotado no código (`HeroMedia.tsx`).
- **I6 (corrigido)** — vídeos de alunos podiam ficar sem legenda. O tipo agora exige legenda
  (`captions: { src }`) ou a declaração `{ noSpeech: true }`, e `type` no `<source>`.

Sugestões da auditoria aplicadas:
- aviso de saúde repetido na seção do plano de 7 dias;
- tokens sem uso removidos (`--radius-md`, `--brand-neutral-900`);
- comentário desatualizado (`resolveCtaHref`) corrigido.

Sugestões **não aplicadas** (registradas em pendências):
- valores arbitrários do Tailwind (`text-[28vw]`, `mt-[0.6em]` etc.) a extrair para tokens;
- textos de interface em componentes (`TrainingPaths`, `SocialProof`, `Tools`) a mover para o conteúdo;
- ano do copyright fixado no build;
- microanimações de hover/active sem checar reduced-motion;
- otimizar a hashtag SVG (268 KB; 82 KB com gzip);
- confirmar "Não vendemos seus dados" com o cliente e o jurídico;
- granularidade do consentimento.

Avisos de ferramentas:
- O npm informou que o ESLint 9.39.5 está fora de suporte.
- O script de pós-instalação do `unrs-resolver` não foi executado (política `allowScripts` do npm 11); o lint
  funcionou mesmo assim.
- O Next.js coleta telemetria anônima por padrão (mensagem no primeiro build); não foi desativada.

## 12. Decisões técnicas
- **Sem scaffolding** (resolve o M4): configuração escrita à mão, para preservar a documentação existente.
- **Logo real convertido do vetor**, em vez de redesenho: fidelidade total e nenhuma cor ou forma inventada.
- **Preto sobre vermelho nos botões:** branco sobre `#FF0000` não atinge AA. O vermelho oficial não foi alterado.
- **Vermelho com parcimônia:** base preta; vermelho em CTAs, rótulos e uma única seção inteira (o fechamento),
  retomando a peça oficial.
- **Fonte única, Archivo variável:** decisão provisória, porque a fonte oficial não é identificável. Um só
  arquivo cobre títulos largos e texto.
- **Sem GSAP:** CSS + `IntersectionObserver` + `animation-timeline` atendem às animações atuais sem custo de
  bundle. O GSAP será avaliado nos testes de scroll.
- **`pending()` em vez de placeholders soltos:** o conteúdo faltante é tipado, visível na tela e verificável
  por script.
- **`noindex` + robots bloqueando tudo** enquanto `seo.indexable = false`.
- **Formulário em modo prévia**, sem backend: nada é coletado. A validação é reutilizável no servidor.
- **`<dialog>` nativo no menu mobile:** foco, `Esc` e fundo inerte nativos, com menos JavaScript.
- **CSP parcial**, sem `script-src`: uma CSP completa exige nonce via proxy do Next; decisão adiada para a
  fase de Segurança.
- **Testes com `node --test`**, sem dependências. Os arquivos de `lib/` usam imports relativos com `.ts` para
  isso (`allowImportingTsExtensions`).
- **Selo KBOX não usado** e URL do Instagram derivada do @, ambos pendentes de confirmação.

## 13. O que NÃO foi realizado
- Checkout, assinatura, área do aluno, login, pagamentos, biblioteca de treinos e dashboard: não realizado
  (fora do escopo, por instrução).
- Ferramentas interativas (IMC, quiz, avaliação, estimativas, desafio): não realizado; só a seção "em breve".
- Envio real do formulário, backend e integração WhatsApp com número: não realizado (dados não fornecidos).
- Experimentos de vídeo e scroll (MP4 por scroll, GIF, sequência de frames): não realizado (por instrução);
  só o ponto de extensão foi preparado.
- JSON-LD: não realizado (dados insuficientes e verdadeiros).
- Imagem Open Graph e favicon: não realizado (falta logo reduzido e foto).
- Revisão especializada pelos agentes `conversao-cro`, `fitness-ux`, `arquiteto`, `ui-ux-premium`, `seo`,
  `performance`, `mobile-qa` e `security-lgpd`: não realizado.
- Lighthouse, leitor de tela, dispositivos reais: não realizado.
- `git init`, commit e push: não realizado (não solicitado).

## 14. Pendências
**Do cliente (conteúdo):** a lista completa sai de `npm run check:content`.
- Foto/vídeo real do Coach.
- Número de WhatsApp, CREF, nome/razão social e documento, e-mail LGPD.
- Etapas do método; o que inclui o personal (formato, local, valores).
- Programas (formato, catálogo, preços); conteúdo do plano de 7 dias.
- Prova social real e autorizada.
- Domínio.
- Fontes oficiais, papel do KBOX, confirmação do Instagram, logo reduzido/favicon, outras hashtags.
- Validação da copy proposta (`docs/planejamento.md`, seção 6).

**Técnicas:**
1. Botão de pausa antes de ativar vídeo no hero (I5).
2. Definir o destino do formulário com validação no servidor, rate limiting e inventário de dados LGPD.
3. Revisão jurídica da política de privacidade; granularidade do consentimento; confirmar "Não vendemos seus dados".
4. Medição de Core Web Vitals (Lighthouse) e otimização da hashtag SVG.
5. Extrair valores arbitrários para tokens; mover textos de interface dos componentes para o conteúdo.
6. Ano do copyright dinâmico ou revalidado; reduced-motion nas microanimações de hover.
7. Testes em leitor de tela, zoom de 200%, Safari/iOS e Chrome/Android reais.
8. CSP completa com nonce.
9. Decidir sobre a telemetria do Next.js (`next telemetry disable`) e sobre a versão do ESLint.
10. Revisões dos agentes especializados que não foram acionados.

## 15. Próxima etapa
Recomendada (não executada):
1. O usuário revisa o site localmente (`npm run dev`) e a copy proposta, e reúne com o Coach o conteúdo pendente.
2. Etapa de **Conversão + conteúdo do nicho**, com os agentes `conversao-cro` e `fitness-ux`, sobre o material
   real recebido.
3. Na sequência, as fases de SEO, Performance (com Lighthouse), Mobile QA em dispositivos reais e
   Segurança/LGPD (destino do formulário).

## 16. Estado atual do projeto
O projeto é um **Next.js 16 funcional** com a landing page do Coach Khoury:
- 8 seções, cabeçalho com menu mobile, rodapé e página de política de privacidade (modelo);
- build limpo e estático;
- typecheck, lint e 11 testes passando;
- sem rolagem horizontal de 320 a 1440 px;
- 40/40 verificações de interação e acessibilidade automatizadas;
- auditoria "aprovado com ressalvas".

A identidade visual oficial (4 cores, logo e hashtag convertidos do vetor original) está aplicada por tokens.
O template continua genérico: marca em `src/brand/` e `public/brand/`, conteúdo em `src/content/site.ts`.

**Não está pronto para produção:**
- 21 itens de conteúdo pendente e o domínio não definido (`npm run check:content` falha);
- o site está configurado como `noindex`;
- o formulário não envia dados;
- não há repositório git nem deploy.

Documentação: `docs/planejamento.md`, `docs/arquitetura.md`, `docs/identidade-visual.md` e este relatório.
