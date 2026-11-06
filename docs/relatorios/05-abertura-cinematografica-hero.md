# Relatório da Etapa

## 1. Objetivo
Etapa declarada pelo usuário: **direção de movimento e animação cinematográfica da abertura (hero)** da landing
page do Coach Khoury. Transformar a abertura em uma experiência controlada pelo scroll, com o vídeo de fundo
existente (`public/videos/khoury-background.mp4`) e o logo real (`public/brand/coach-khoury-logo-animation.svg`)
sendo montado camada a camada, sem recriar o projeto, sem redesenhar o logo e sem acelerar o vídeo pelo scroll.
A comparação MP4 × sequência de frames × GIF fica para uma etapa posterior (por instrução).

## 2. Data
2026-09-25 — obtida com `date +%Y-%m-%d` (Bash) no momento da criação deste relatório.

## 3. O que foi realizado

### Análise (antes de qualquer alteração)
- Lidos `Hero.tsx`, `HeroMedia.tsx`, `Reveal.tsx`, `page.tsx`, `layout.tsx`, `SiteHeader.tsx`, `globals.css`,
  `tokens.css`, `next.config.ts`, `content/types.ts`, `content/site.ts`, `docs/arquitetura.md` e o relatório 04.
- Constatado: o Hero é o componente de servidor `src/components/sections/Hero.tsx`; `hero.media` estava
  **pendente**; o vídeo de `public/videos/` **não era usado em nenhum lugar**; GSAP **não estava instalado**;
  animações existentes eram só CSS (`hero-line`, `hero-fade`, `hero-rule`, `.hero-drift` com scroll-timeline,
  `Reveal` com IntersectionObserver). Conflito identificado: `overflow-hidden` no `<section>` do hero impediria
  `position: sticky`.
- Inspeção do SVG `coach-khoury-logo-animation.svg`: 4 paths com id, em um grupo com
  `transform="translate(-14.816666,-121.70833)"`. Cada path foi renderizado isolado no Chrome headless para
  identificar a camada:
  - `path11` — silhueta/contorno cinza `#4d4d4d`;
  - `path12` — barra com anilhas (preto);
  - `path13` — palavra COACH (branco);
  - `path14` — palavra KHOURY (branco).
  O logo **não contém vermelho**; a barra é preta (sem o contorno cinza, ela desaparece sobre fundo escuro).
- Inspeção do vídeo via Chrome headless (canvas): 1280×720, 8 s, 4,55 MB, **letterbox preto embutido** de
  ~12,5% em cima e embaixo. Conteúdo: fumaça escura, uma linha de luz vermelha horizontal (~50% da altura) e
  partículas; começa escuro, a luz acende perto de 1,4 s e atinge o pico perto de 4 s.

### Implementação
- **Abertura opcional no modelo de conteúdo** (`hero.intro`): vídeo + pôster, SVG do logo com `viewBox` já
  compensado e ids das camadas, e rótulos da interface. Sem `intro`, o hero renderiza como antes (inclusive o
  texto vazado de fundo).
- **Palco sticky** (`HeroIntro.tsx`): pôster (`next/image`), `<video>` mudo em loop, véu escuro, vinheta,
  contraluz vermelha, 4 camadas do logo (cada uma um `<svg>` com `<use href="…svg#pathNN">`, sem alterar o
  arquivo), sombra de recuo, indicador de scroll e botão de pausar/reproduzir o vídeo. Depois dele, um
  espaçador (70svh no mobile, 130svh a partir de 768px) define a duração do scroll, e o conteúdo atual do hero
  (h1, texto, CTAs, `HeroMedia`) passa por cima do palco.
- **Sequência por scroll** (`hero-intro-motion.ts`, GSAP + ScrollTrigger, `scrub`):
  1–2. o véu abre (0,72 → 0,4) e o indicador de scroll some;
  3. a contraluz vermelha se abre e a barra é revelada do centro para fora (clip-path);
  4. KHOURY é revelado da esquerda para a direita (clip-path + deslocamento vertical de 3%);
  5. COACH assenta com escala 1,08 → 1 e opacidade; blur (10px → 0) apenas no desktop;
  6. o contorno cinza entra e o logo vai de 0,955 → 1 de escala; no desktop, o vídeo recua de 1,06 → 1;
  7. pausa na composição completa;
  8. ao subir o conteúdo, o logo recua (opacidade até 0,1, escala 0,94, deslocamento de −8%) e uma sombra
     escurece o palco.
- **Vídeo**: velocidade natural, nunca controlada pelo scroll. `src` atribuído só após a hidratação, apenas
  com largura ≥ 768px, movimento permitido e sem `saveData`. Aparece com fade quando começa a tocar; é
  pausado quando a abertura sai da tela (ScrollTrigger `onToggle`); não é retomado se o usuário pausou.
- **Botão de pausa** (44×44px, `aria-label` alternando entre "Pausar vídeo de fundo" e "Reproduzir vídeo de
  fundo"), atendendo à pendência técnica 1 do relatório 04 (WCAG 2.2.2).
- **Estados sem animação**: por padrão, o CSS mostra a composição final, estática, sem sticky e sem
  espaçador. Os estados iniciais escondidos só existem sob
  `@media (scripting: enabled) and (prefers-reduced-motion: no-preference)`. Se o módulo GSAP falhar ao
  carregar, `data-state="static"` restaura a composição final.
- **Pôster**: frame do próprio vídeo em t = 3,9 s, extraído via canvas do Chrome em WebP (68.246 bytes). O MP4
  não foi convertido nem alterado.

### Ajustes de direção após a primeira captura
Com base nas capturas de desktop (seção 10): contraluz reduzida (pico 0,9 → 0,65; faixa mais baixa e
estreita), logo menor (`min(86vw, 58rem, …)` → `min(84vw, 48rem, …)`) e recuo do logo antecipado (fim em
`top 55%` em vez de `top 30%`, easing `power2.out`), porque o título se sobrepunha ao logo ainda visível.
**Esses ajustes compilaram, mas não foram conferidos visualmente** (ver seções 10 e 11).

## 4. Arquivos e pastas criados
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\media\HeroIntro.tsx`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\media\hero-intro-motion.ts`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\public\videos\khoury-background-poster.webp`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\docs\relatorios\05-abertura-cinematografica-hero.md` (este relatório)

Fora do projeto (arquivos temporários de teste, na pasta de rascunho da sessão
`C:\Users\Brener\AppData\Local\Temp\claude\C--Users-Brener-Documents-PROJETOS-SITES-FITNESS-PREMIUM-TEMPLATE\2c9943fb-fd7b-497a-8925-4072166d1550\scratchpad\`):
scripts de teste `cdp.mjs`, `vframes.mjs`, `poster.mjs`, `run.mjs`, `sheet.mjs`; páginas auxiliares; cópia do
vídeo `v.mp4`; `paths.png`, `frames.png`, `vgrid.png`, `poster-3.4.webp`, `poster-3.9.webp`,
`poster-4.4.webp`, `sheet-d.png`; e a pasta `shots\` com 10 capturas de desktop (`d-00`, `d-15`, `d-30`,
`d-45`, `d-60`, `d-75`, `d-100`, `d-recede50`, `d-content`, `d-next`). Não foram removidos, por instrução.

## 5. Arquivos modificados
- `src/components/sections/Hero.tsx` — conteúdo do hero extraído para uma constante e envolvido por
  `HeroIntro` quando `hero.intro` existe; `overflow-hidden` → `overflow-clip` (necessário para o sticky). O
  texto vazado de fundo passou a aparecer só quando não há `intro`.
- `src/content/types.ts` — nova interface `HeroIntro` e campo opcional `HeroContent.intro`.
- `src/content/site.ts` — `hero.intro` do Coach Khoury (vídeo, pôster, SVG, ids das camadas, rótulos).
- `src/app/globals.css` — nova seção "Abertura do hero" (estados final e inicial, vinheta, contraluz,
  indicador de scroll com 2 ciclos de 2,4 s).
- `package.json` e `package-lock.json` — dependência `gsap` (via `npm install`).

## 6. Arquivos removidos
Nenhum arquivo foi removido.

## 7. Agentes utilizados
Nenhum agente especializado foi utilizado. O agente `auditor`, exigido pelo CLAUDE.md ao fim de uma etapa,
**não foi acionado** (ver seções 13 e 14).

## 8. Skills utilizadas
- `relatorio-etapa` — consultada para o modelo e a numeração deste relatório.

As demais skills (`performance`, `accessibility`, `mobile-qa`, `premium-web-design`) não foram consultadas
formalmente; as regras aplicadas vieram do CLAUDE.md.

## 9. Dependências
- **Instalada:** `gsap@3.15.0`, versão exata (`npm install gsap@3.15.0 --save-exact`). Licença: "Standard 'no
  charge' license" (conforme `npm view gsap license`). Resultado do npm: "found 0 vulnerabilities". O npm
  também avisou sobre scripts de instalação não aprovados de `unrs-resolver@1.12.2`, pacote já existente e
  não relacionado ao GSAP.
- **Justificativa:** o `docs/arquitetura.md` previa o GSAP para esta fase. O ScrollTrigger oferece scrub
  suavizado, `matchMedia` com limpeza automática (desktop, mobile e reduced-motion) e funciona em navegadores
  sem `animation-timeline` em CSS. Alternativa considerada: animações CSS por scroll (custo zero), descartada
  pela falta de suavização e de suporte amplo.
- **Custo medido:** chunk separado de 115.619 bytes (44.632 bytes com gzip), carregado por `import()`
  dinâmico depois da hidratação. Confirmado que o chunk **não** é referenciado em `.next/server/app/index.html`.

## 10. Verificações e testes
Executados de fato:

| Verificação | Resultado |
|---|---|
| `npm run typecheck` | Passou, sem erros. |
| `npm run lint` | Passou, sem erros. |
| `npm run build` (1ª vez) | Passou; todas as rotas estáticas. |
| CSS compilado | Confirmado que `@media (scripting:enabled) and (prefers-reduced-motion:no-preference)` e os seletores aninhados foram gerados corretamente. |
| Separação do GSAP | Chunk próprio, fora do HTML inicial (seção 9). |
| Preload do pôster | Confirmado `<link rel="preload" as="image" … fetchPriority="high">` no HTML. |
| Execução real, desktop 1440×900 (Chrome headless via CDP, `next start` na porta 3210) — **antes dos ajustes de direção** | Vídeo carregado (`/videos/khoury-background.mp4`), tocando e com fade aplicado; botão "Pausar vídeo de fundo" presente; vídeo **pausado** quando a abertura saiu da tela; sem rolagem horizontal (`scrollWidth` 1440 = largura da janela); 10 capturas da sequência revisadas visualmente; único erro no console: `favicon.ico` 404 (já existia, ver relatório 04). |
| `npm run build` (2ª vez, após os ajustes) | Passou. Houve uma compilação intermediária rodando com o servidor ainda ativo; o build foi refeito do zero depois de parar a tarefa. |

**Não verificado** (os comandos foram interrompidos pelo usuário antes de executar):
- capturas e execução **após os ajustes de direção** (desktop);
- **mobile** (390×844, toque emulado);
- **prefers-reduced-motion**;
- teste do botão de pausa por clique e teclado;
- `npm test` (os testes unitários não foram rodados nesta etapa; nenhum arquivo testado foi alterado);
- console no mobile e em reduced-motion; Core Web Vitals (LCP/CLS/INP); outras larguras (320, 375, 414,
  768, 1024, 1280); Safari/Firefox; dispositivos reais.

## 11. Problemas encontrados
- **A barra do logo é preta**: sobre o vídeo escuro, desapareceria até o contorno entrar. Resolvido com a
  contraluz vermelha atrás dela (sem alterar as cores do logo).
- **Letterbox embutido no vídeo** (~12,5% em cima e embaixo): visível como faixa preta sob o cabeçalho. Como é
  preto sobre preto, foi mantido; não foi recortado.
- **Sobreposição título × logo** no recuo (captura `d-recede50`): o recuo foi antecipado; a correção **não foi
  conferida visualmente**.
- **Contraluz saturada demais** e **logo grande demais** no desktop: ajustados; **não conferido
  visualmente**.
- **Build com o servidor ativo**: o segundo `npm run build` rodou com o `next start` ainda ativo (resultado
  duvidoso). O servidor foi parado (`TaskStop`) e o build refeito, com sucesso.
- **Processo órfão na porta 3210**: o `TaskStop` encerrou o `npx`, mas não o processo `node` filho (PID 836,
  iniciado às 15:06). Por isso o servidor seguinte falhou (exit code 1, porta em uso). O PID 836 foi
  encerrado com `Stop-Process`.
- **Comandos interrompidos pelo usuário (2 vezes)**: as rodadas de captura desktop/mobile/reduced-motion
  foram rejeitadas antes de executar. Nenhuma captura nova foi gerada; a pasta `shots\` contém só a primeira
  rodada de desktop.
- **Servidor ainda ativo**: `next start -p 3210` (tarefa em segundo plano `bn34v5gkm`, PID 9376) estava
  **ativo** no momento deste relatório, servindo o build atual. Não foi encerrado.
- O `priority` de `next/image` está obsoleto no Next 16 (documentação local); o código novo usa
  `loading="eager"` + `fetchPriority="high"`. Os usos antigos de `priority` (`HeroMedia`, `SiteHeader`) não
  foram alterados.

## 12. Decisões técnicas
- **Sticky em CSS em vez do pin do GSAP**: o layout (palco + espaçador + conteúdo) sai inteiro do HTML do
  servidor e o GSAP só anima transform, opacidade, clip-path e filter. Evita o pin-spacer e o salto de
  layout na hidratação (CLS).
- **`<use href="arquivo.svg#id">`** para as camadas: preserva o SVG como fonte única, sem redesenhar, sem PNG
  e sem copiar os paths para o código. O `viewBox` foi deslocado para compensar o `translate` do grupo do
  Inkscape, sem editar o arquivo.
- **Estados iniciais em CSS**, condicionados a `scripting: enabled` + `no-preference`, com os mesmos valores
  do `from` no GSAP: sem flash do logo completo antes da animação, e composição visível sem JS.
- **Mobile**: sem vídeo (só o pôster de 68 KB, pelas regras de performance do projeto), sem blur, sem
  movimento do vídeo, espaçador menor e scrub mais curto. `ignoreMobileResize` e unidades `svh` evitam
  saltos com a barra de endereço.
- **Reduced-motion**: sem vídeo, sem sticky, sem espaçador; composição final estática.
- **Vermelho**: vem da luz do próprio vídeo e de uma única contraluz (token `--brand-primary`); o logo
  mantém suas cores originais.
- **Indicador de scroll** limitado a 2 ciclos (4,8 s), abaixo do limite de 5 s do WCAG 2.2.2.
- **Recuo do logo** para opacidade 0,1 atrás do título: substitui, nesta variante, a textura do texto vazado
  "KHOURY" (mantida no hero sem `intro`).
- **Trade-off de conversão registrado**: com a abertura, o h1 e os CTAs do hero ficam abaixo da primeira
  dobra. No desktop, o CTA do cabeçalho continua visível; no mobile, só o menu. A avaliar na etapa de
  Conversão.

## 13. O que NÃO foi realizado
- Validação visual dos ajustes de direção, e testes de mobile e reduced-motion (interrompidos).
- Revisão do agente `auditor` (exigida pelo CLAUDE.md ao fim de etapa).
- Comparação técnica MP4 × sequência de frames WebP/AVIF × GIF (etapa posterior, por instrução).
- Conversão ou otimização do vídeo (por instrução).
- Atualização do `docs/arquitetura.md` (seção 6 ainda descreve o GSAP como futuro).
- Medição de Core Web Vitals/Lighthouse.
- Deploy, `git init`, commit e push (não solicitados).

## 14. Pendências
1. Rodar as capturas e a execução real em **desktop** (após os ajustes), **mobile** (320–414 px, 768 px) e
   **prefers-reduced-motion**, conferindo console, rolagem horizontal, legibilidade e o recuo do logo.
2. Testar o botão de pausa (clique, teclado, foco visível) e a retomada do vídeo ao voltar ao topo.
3. Acionar o agente `auditor` para esta etapa.
4. Encerrar o servidor `next start` da porta 3210 (tarefa `bn34v5gkm`, PID 9376) quando não for mais usado.
5. Atualizar `docs/arquitetura.md` (GSAP adotado, `hero.intro`, `HeroIntro`).
6. Medir o LCP (o pôster é o candidato) e o CLS com Lighthouse, principalmente no mobile.
7. Avaliar, com `conversao-cro`, o impacto de o CTA do hero estar abaixo da dobra (mobile).
8. Comparação MP4 × frames × GIF, como planejado.
9. Pendências herdadas do relatório 04 continuam (favicon, conteúdo do cliente etc.). A de número 1 (botão de
   pausa do vídeo) foi implementada, mas ainda não testada.

## 15. Próxima etapa
Recomendada (não executada): concluir os testes da seção 14, itens 1 e 2, ajustar o que for necessário
na direção e, em seguida, acionar o `auditor` para fechar esta etapa. Depois, a etapa de comparação técnica
MP4 × sequência de frames × GIF.

## 16. Estado atual do projeto
Next.js 16 funcional com a landing do Coach Khoury, agora com uma **abertura cinematográfica por scroll**
(vídeo de fundo + logo SVG real montado em 4 camadas com GSAP/ScrollTrigger), opcional no modelo de conteúdo.
Typecheck, lint e build passam. A primeira versão foi executada e revisada em desktop 1440×900. Os ajustes
posteriores, o mobile e o reduced-motion **não foram confirmados em execução**. Por isso, esta etapa **não
está concluída**: faltam os testes pendentes e a auditoria. Um servidor de produção local (porta 3210) está
ativo. Continua valendo o relatório 04 quanto ao conteúdo pendente, `noindex`, formulário sem envio e
ausência de git e deploy.
