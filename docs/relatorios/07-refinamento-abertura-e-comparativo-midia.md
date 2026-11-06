# Relatório da Etapa

## 1. Objetivo
Etapa declarada pelo usuário, em duas partes:
1. **Refinamento cinematográfico da abertura.** Na primeira tela, só o vídeo em tela cheia: header, logo
   pequeno, navegação, CTA e textos escondidos. O header entra (opacidade e pequeno deslocamento, 500–800 ms)
   só depois de o logo terminar de se formar. Sem alterar o SVG, as 4 camadas nem a timeline existente.
2. **Comparação técnica** de três abordagens para o fundo da abertura (MP4, sequência de quadros
   WebP/AVIF e GIF), com a mesma cena, a mesma duração e o mesmo intervalo de scroll, numa rota experimental
   (`/hero-test?mode=…`), sem substituir o Hero principal. Registro das métricas e recomendação baseada só nos
   testes executados.

A escolha da tecnologia definitiva **não** faz parte desta etapa: fica para o usuário.

## 2. Data
2026-09-25 — obtida com `Get-Date -Format yyyy-MM-dd` (PowerShell) no momento da criação deste relatório.

## 3. O que foi realizado

### Parte 1 — refinamento da abertura
- **Análise:**
  - O header é renderizado em `src/app/layout.tsx` (`SiteHeader`, `sticky top-0`); o hamburger fica no
    `MobileMenu`, dentro dele.
  - O último tween de formação do logo é a escala do logo (início em 6,8, duração 2,8, fim em **9,6**). Os
    demais terminam em 8,8 (contorno) e 9,0 (contraluz). Depois vem só a pausa (9,6 → 10,6). A formação
    termina, portanto, em **90,6% do espaçador**.
- **Timeline:** `hero-intro-motion.ts` passou a registrar `formedAt = build.duration()` antes da pausa e,
  num `onUpdate`, avisa quando `build.time()` cruza esse ponto nos dois sentidos. Nenhum tween foi alterado.
- **Componente:** `HeroIntro.tsx` grava o aviso em `data-intro-header` no `<html>`. O CSS faz o resto.
- **CSS:** só com JS e movimento permitido:
  - o hero sobe por baixo do header (`margin-top` negativo) e o palco passa a ter 100svh, em tela cheia;
  - o header fica com opacidade 0, deslocado −12 px e com `pointer-events: none` até o logo se formar;
  - a entrada leva 700 ms com `--ease-out`;
  - ao voltar para antes da formação, o header se esconde de novo;
  - um foco de teclado dentro do header o revela imediatamente.
- Com reduced-motion, sem JS ou no estado estático, o header aparece sempre e o layout é o anterior.
- **Mantidos:** o indicador "Role para entrar" e o botão de pausa (WCAG 2.2.2) continuam na primeira tela.

### Parte 2 — comparação
1. **Leitura da estrutura do MP4** (caixas do arquivo, com script Node):
   - H.264 (`avc1`), 192 quadros em 8 s = **24 fps**;
   - **um único keyframe** (o quadro 1);
   - **tem trilha de áudio**;
   - o índice `moov` fica **depois** dos dados (sem faststart).
2. **Assets gerados do próprio MP4, sem alterá-lo:**
   - 120 quadros PNG extraídos via Chrome headless (canvas, em t = (i + 0,5) × 8 s / 120), guardados fora do
     projeto;
   - codificação com o `sharp` 0.35.4, que já existia em `node_modules` como dependência do Next;
   - quadros desktop 1280×720 e quadros de celular com recorte central de 405×720 (a região que o
     `object-cover` mostra num celular em retrato), cada um em AVIF (q50) e WebP (q72);
   - GIFs de 120 quadros com 67 ms cada (8 s): primeiro 854×480 e 304×540 com 128 cores. Deram 19.016 KB e
     7.735 KB e foram movidos para fora do projeto. Depois, versões "lite" de 640×360 e 270×480 com 64 cores,
     que são as usadas no teste.
3. **Rota experimental** `/hero-test?mode=mp4|mp4-scrub|frames|gif` (`&format=auto|avif|webp` para os
   quadros):
   - reaproveita o `Hero` real (mesmo logo, timeline, header e conteúdo) e troca só a mídia de fundo, pela
     nova prop opcional `backdrop`;
   - o progresso do fundo usa **o mesmo espaçador e o mesmo `scrub`** da timeline do logo;
   - tem `noindex`, fica fora do sitemap e não tem canonical;
   - um painel fixo alterna os modos;
   - o modo **`mp4-scrub`** foi acrescentado além dos três pedidos. É o MP4 atual com o tempo controlado pelo
     scroll, necessário para comparar o MP4 com os quadros na mesma condição (o MP4 atual toca em
     velocidade natural e não responde ao scroll).
4. **Medições automatizadas** (seção 10), duas execuções nos casos decisivos; reduced-motion; troca de
   orientação; comparação visual.
5. **Auditoria** pelo agente `auditor` e correções (seções 7 e 11).

## 4. Arquivos e pastas criados
**No projeto:**
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\app\hero-test\page.tsx`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\lab\intro-progress.ts`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\lab\FrameSequence.tsx`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\lab\ScrubVideo.tsx`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\lab\GifBackdrop.tsx`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\lab\LabBackdrop.tsx`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\public\lab\hero-test\` (22 MB, 482 arquivos):
  - `frames\d\avif\` (120 arquivos, 2.999 KB) e `frames\d\webp\` (120 arquivos, 3.911 KB);
  - `frames\m\avif\` (120 arquivos, 1.171 KB) e `frames\m\webp\` (120 arquivos, 1.545 KB);
  - `gif\khoury-d-lite.gif` (7.037 KB) e `gif\khoury-m-lite.gif` (4.259 KB).
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\docs\relatorios\07-refinamento-abertura-e-comparativo-midia.md`

**Fora do projeto** (pasta de rascunho da sessão,
`C:\Users\Brener\AppData\Local\Temp\claude\C--Users-Brener-Documents-PROJETOS-SITES-FITNESS-PREMIUM-TEMPLATE\2c9943fb-fd7b-497a-8925-4072166d1550\scratchpad\`):
- **Scripts de geração:** `extract.mjs`, `encode.mjs`, `gif2.mjs`.
- **Scripts de medição:** `bench.mjs`, `mem.ps1`, `rm.mjs`, `orient.mjs`, `header.mjs`, `p1keys.mjs`,
  `panel.mjs`, `crops.mjs`, `grid2.mjs`, `touchdbg.mjs`.
- **Resultados em `bench\`:** um `*.run1.json` por modo e perfil (os dados da tabela da seção 10) e as
  capturas.
- **Outros:** `src-frames\` (120 PNG, 90 MB), `gif-heavy\` (GIFs de 19 MB e 7,7 MB), `p1\`, `shots4\`,
  `q-desktop.png`, `q-mobile.png`, `q-crops.png`, `p1-sheet.png`.

## 5. Arquivos modificados
- `src/components/media/hero-intro-motion.ts` — opção `onFormedChange`, `formedAt` e `onUpdate` (sem alterar
  tweens).
- `src/components/media/HeroIntro.tsx`:
  - `data-intro-header` no `<html>`, com limpeza no cleanup;
  - prop opcional `backdrop`;
  - vídeo tratado como opcional (o elemento pode não existir quando há `backdrop`).
- `src/components/sections/Hero.tsx` — classe `hero-with-intro` e prop opcional `backdrop`.
- `src/components/layout/SiteHeader.tsx` — classe `site-header`.
- `src/app/globals.css`:
  - palco com `top: 0` e `height: 100svh`;
  - `margin-top` negativo do hero;
  - estados e transição do header;
  - revelação instantânea por foco (`transition-duration: 0s` em `:focus-within`).

## 6. Arquivos removidos
Nenhum arquivo do projeto foi removido. Os dois GIFs pesados gerados nesta etapa foram **movidos** de
`public/lab/hero-test/gif/` para `scratchpad\gif-heavy\`.

## 7. Agentes utilizados
- `auditor` — revisou as duas partes (sem alterar arquivos). Rodou typecheck, lint, `npm test` e
  `check:content`, conferiu o isolamento do bundle e fez testes no Chrome. Veredito: **aprovado com
  ressalvas**, sem bloqueantes.
  - **Efeito colateral:** durante a auditoria ele sobrescreveu `scratchpad\cdp.mjs`, o helper de testes desta
    sessão. A versão dele foi guardada como `cdp-auditor.mjs` e a original foi recriada. As medições de
    desempenho tinham sido feitas **antes** disso e não foram afetadas.

## 8. Skills utilizadas
- `relatorio-etapa` — modelo e numeração.

## 9. Dependências
Nenhuma dependência foi instalada, atualizada ou removida. O `sharp` (0.35.4) já estava em `node_modules`
como dependência do Next e foi usado só por scripts fora do projeto.

## 10. Verificações e testes

### Ambiente de medição
- **Navegador:** Chrome headless (v153/154) controlado por CDP, contra o build de produção (`next start`).
  Cada medição abriu um Chrome novo, com cache desativado.
- **Perfil desktop:** 1440×900, rede de 10 Mbps / 40 ms, sem limite de CPU.
- **Perfil mobile:** 390×844, DPR 2, toque emulado, rede de 1,6 Mbps / 150 ms (perfil "Slow 4G" do Lighthouse),
  CPU 4× mais lenta.
- **Scroll:** gesto sintético `Input.synthesizeScrollGesture` percorrendo o espaçador, lento a 400 px/s e
  rápido a 4.000 px/s. **O gesto de toque sintético não rola a página neste headless** (verificado: y
  continuou 0). O perfil mobile usou gesto de roda de mouse, então a inércia de um toque real não foi
  testada.
- **Métricas por quadro de animação (rAF):**
  - "fps" acima de 60 aparece porque o headless não sincroniza com a tela. O que importa é o p95 do intervalo
    e a % de quadros acima de 33 ms ("travadas");
  - **erro** = diferença, em ms de cena, entre o quadro esperado para a posição do scroll e o quadro realmente
    mostrado.
- **Memória:** soma da memória privada de todos os processos daquele Chrome, depois dos testes. Inclui o custo
  base do navegador; a referência mínima (celular, modo MP4 sem vídeo) foi de 377–388 MB.

### Resultados (1ª execução; 2ª execução nos casos decisivos logo abaixo)
Os tempos de pronto são contados a partir da navegação. "Erro" é dado como médio/p95/final, em ms de cena.

| Perfil | Modo | KB | Arq. | 1º visual (ms) | Pronto (ms) | LCP (ms) | Lento p95/travadas | Lento erro | Rápido p95/travadas | Rápido erro | Mem. Chrome (MB) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| desktop | MP4 atual | 4.450 | 3 | 1.924 | 1.924 | 412 | 21/1,2% | n/a | 14/0% | n/a | 573 |
| desktop | MP4 por scroll | 4.453 | 3 | 1.149 | 1.149 | 440 | 35/5,8% | 78/294/0 | 42/13,6% | 275/978/0 | 617 |
| desktop | Quadros AVIF | 3.071 | 120 | 79 | 3.743 | 444 | 28/2,8% | 0/0/0 | 35/13% | 880/3.966/0 | 1.025 |
| desktop | Quadros WebP | 3.983 | 120 | 70 | 4.291 | 428 | 28/2,2% | 0/0/0 | 21/0% | 595/3.092/0 | 987 |
| desktop | GIF | 7.038 | 1 | 7.081 | 7.081 | 424 | 14/1,1% | n/a | 14/0% | n/a | 690 |
| mobile | MP4 atual | 0 | 0 | — (só pôster) | — | 1.268 | 14/0% | n/a | 7/0% | n/a | 388 |
| mobile | MP4 por scroll | 4.446 | 3 | 18.519 | 18.519 | 1.156 | 35/7,8% | 399/1.675/0 | 21/0% | 275/1.189/0 | 466 |
| mobile | Quadros AVIF | 1.243 | 120 | 229 | 10.225 | 1.292 | 21/3,3% | 0/0/0 | 28/0% | 375/2.555/0 | 848 |
| mobile | Quadros WebP | 1.617 | 120 | 224 | 12.274 | 1.108 | 14/0% | 0/0/0 | 21/0% | 75/874/0 | 987 |
| mobile | GIF | 4.259 | 1 | 25.216 | 25.216 | 1.092 | 14/0% | n/a | 14/0% | n/a | 480 |

**Notas sobre as colunas:**
- **"Pronto":**
  - MP4 atual: vídeo tocando;
  - MP4 por scroll: `canplaythrough`, que não significa o arquivo inteiro baixado;
  - quadros: os 120 carregados (o 1º quadro aparece antes);
  - GIF: arquivo inteiro.
- **"1º visual" do MP4 atual no desktop:** inclui a espera proposital de 800 ms da etapa 06.
- **"n/a":** o modo não é controlado pelo scroll, então não há quadro esperado a comparar.
- **Bytes:** somam só a mídia experimental ou o vídeo. O pôster (igual em todos) não entra.

**2ª execução (casos decisivos):**

| Perfil | Modo | Pronto (ms) | Lento erro | Rápido p95/travadas | Rápido erro | Mem. (MB) |
|---|---|---|---|---|---|---|
| desktop | Quadros AVIF | 3.731 | 0/0 | 35/7,1% | 944/4.034/0 | 1.209 |
| desktop | Quadros WebP | 4.518 | 0/0 | 28/0% | 144/807/0 | 1.000 |
| desktop | MP4 por scroll | 1.134 | 77/295 | 35/9,1% | 221/985/0 | 617 |
| mobile | Quadros AVIF | 10.570 | 2/0 | 28/0% | 992/4.168/0 | 932 |
| mobile | Quadros WebP | 12.382 | 0/0 | 21/0% | 0/0/0 | 999 |
| mobile | MP4 por scroll | 18.498 | 431/1.824 | 21/0% | 329/1.728/0 | 459 |

O que se repetiu nas duas execuções:
- quadros com erro ~0 no scroll lento;
- AVIF atrasando no scroll rápido (média de ~880–990 ms);
- WebP atrasando bem menos (0–595 ms, com variação alta entre execuções);
- MP4 por scroll atrasado mesmo no scroll lento (~77 ms no desktop, ~400–430 ms no mobile), com 5–9% de
  quadros travados.

### Qualidade visual
Avaliação por capturas no mesmo ponto do scroll (45%) e recorte ampliado 2× de fumaça e partículas:
- os três modos controlados pelo scroll mostram **o mesmo quadro da cena** (sincronia confirmada);
- **WebP q72:** muito próximo do MP4;
- **AVIF q50:** mesmo degradê, mas as partículas pequenas perdem detalhe;
- **GIF (640×360, 64 cores):** *dithering* visível no degradê escuro e partículas moles pelo aumento de
  escala. É visivelmente inferior.

### Reduced-motion (todos os modos, desktop e celular)
Com `prefers-reduced-motion: reduce`, em todos os modos: **0 requisições de mídia experimental ou vídeo**,
header visível, espaçador 0, palco sem sticky, logo completo e estático, nenhuma mídia animada visível,
nenhum erro.

### Troca de orientação (celular 390×844 → 844×390)
Nos três modos, sem erros e sem rolagem horizontal. Quadros e GIF **continuam com o recorte vertical** depois
de girar: a imagem de 405 px fica esticada em 844 px, visivelmente mais mole. É uma limitação da
implementação de teste (o conjunto é escolhido ao carregar), não da tecnologia.

### Parte 1 (Hero principal)

| Teste | Resultado |
|---|---|
| Header em 0%, 50%, 85% e 89% do espaçador (desktop e celular) | opacidade 0, `pointer-events: none` |
| Header a 93% | entra: opacidade 0 → 0,53 (150 ms) → 0,98 (470 ms) → 1 (620 ms); deslocamento de −12 px → 0 |
| Voltar ao topo | header se esconde de novo |
| Palco | tela cheia: 900 px (desktop) e 844 px (celular) |
| Teclado | skip link é o 1º foco; o foco no header o revela (opacidade 1 **no primeiro quadro**, depois da correção M1) e ele volta a se esconder quando o foco sai; ordem até o botão de pausa preservada |
| Âncora `/#metodo` | header visível |
| Reduced-motion | header visível desde o início, layout anterior (palco com 828 px abaixo do header) |
| Regressão completa da home | desktop, celular, reduced-motion, foco encoberto (R1 de 06), vídeo fora da tela (R2 de 06: 0 requisições), reload, teclado, mouse, 10 larguras de 320 a 1920 px sem rolagem horizontal: tudo passou; console só com o `favicon.ico` 404 pré-existente |

### Comandos (estado final)
`npm run typecheck`, `npm run lint`, `npm test` (11/11) e `npm run build` passaram. A rota `/hero-test` é
dinâmica (ƒ); o resto continua estático. O `auditor` confirmou que nenhum chunk carregado pela home contém
código do laboratório.

### Não verificado
- **Suavidade percebida por uma pessoa:** não avaliei movimento a olho, só capturas e métricas. É preciso
  abrir as 4 versões e julgar pessoalmente.
- Dispositivo físico (celular real), Safari/iOS e Firefox.
- Gesto de toque real (inércia).
- Leitores de tela (VoiceOver/TalkBack) com o header oculto (R3 do auditor).
- Lighthouse / Core Web Vitals de campo.
- Consumo de bateria e aquecimento.
- Memória por processo: medi a soma do Chrome inteiro, com uma execução por caso (duas nos casos decisivos).
- Scroll durante o carregamento: deduzido dos tempos de pronto, não testado com gesto.

## 11. Problemas encontrados
- **MP4 atual pouco apto a ser controlado pelo scroll:** um único keyframe, `moov` no fim e trilha de áudio.
  Não foi reencodado, por instrução.
- **GIF pesado:** a primeira versão teve 19 MB (desktop) e 7,7 MB (celular). A versão reduzida ainda pesa
  mais que o MP4.
- **Medição de bytes do MP4:** a primeira rodada contou só 30 KB, porque as requisições por faixa não
  terminam. O script passou a somar os bytes recebidos (4.450 KB) e os dois modos MP4 foram medidos de novo.
- **Gesto de toque sintético não rola a página** no headless. A primeira rodada mobile foi descartada
  (dados de scroll inválidos) e refeita com gesto de mouse.
- **API de processos do CDP** só funciona no alvo do navegador. A memória passou a ser lida pelo PowerShell,
  a partir da pasta de perfil de cada teste.
- **Achados do auditor:**
  - **R1 (relevante, corrigido):** trocar de modo pelo painel não remontava a abertura, e o modo anterior
    vazava para o seguinte. Corrigido com `key` no `Hero` da rota de teste e com limpeza de `dataset` e
    opacidade no `FrameSequence`. Verificado nas trocas frames → webp → MP4 → quadros. As medições não foram
    afetadas, porque cada uma abria a URL do modo diretamente.
  - **R2 (relevante, registrado):** o GIF do laboratório anda sozinho, sem botão de pausa (WCAG 2.2.2).
    Aceitável só na rota experimental.
  - **R3 (não verificado):** leitores de tela no celular podem focar itens do header invisível sem disparar
    `:focus-within`. Exige teste em aparelho real.
  - **Menores:** M1 (revelação por foco com transição de 700 ms) corrigido para 0 s; M4 (canonical herdado)
    corrigido com `canonical: null`; M5 (dois `aria-current="page"`) corrigido com `aria-current="true"` nos
    formatos. Registrados: M2 (salto de layout se o chunk falhar), M3 (header oculto por uma fração de
    segundo ao chegar por âncora antes de o GSAP carregar), M6 (casos de borda do laboratório), M7 (22 MB em
    `public/lab/`, geração não reproduzível dentro do projeto).
- **Scripts de teste:** o auditor sobrescreveu o helper da sessão (seção 7).
- **Processos de servidor:** cada `next start` deixou um processo `node` órfão depois do `TaskStop`. Todos
  foram encerrados com `Stop-Process` e a porta 3210 foi conferida como livre ao final.

## 12. Decisões técnicas
- **Formação do logo:** detectada pela própria timeline (`build.time() >= formedAt`), não pela posição do
  scroll. Com o `scrub`, o header só entra quando o logo formado já **aparece** na tela.
- **Header escondido por opacidade, não por `visibility`:** continua focável e na árvore de acessibilidade, e
  o foco de teclado o revela. Assim a navegação nunca fica inacessível por teclado.
- **Laboratório reaproveitando o `Hero` real:** a única diferença entre os modos é a mídia de fundo. A prop
  `backdrop` é o único ponto de contato com o código principal.
- **Modo extra `mp4-scrub`:** sem ele não há como avaliar o MP4 em "precisão no scroll", que o usuário pediu.
- **120 quadros (15/s de cena):** cerca de 10 px de scroll por quadro no desktop e 5 px no celular.
- **Recorte vertical para o celular:** evita baixar 1280 px de largura para mostrar 405.
- **Carga dos quadros:** progressiva, do grosso para o fino (a cada 16 quadros, depois 8, 4, 2 e 1), com seis
  requisições simultâneas e só 24 (desktop) ou 40 (celular) quadros decodificados na memória.
- **GIF:** não há API para controlar o quadro de um GIF no navegador. Ele toca sozinho, sem relação com o
  scroll. Isso é limitação da tecnologia, não da implementação.

### Comparação
| Critério | MP4 | Frames WebP/AVIF | GIF |
|---|---|---|---|
| Peso | 4.450 KB, 1 arquivo (a mesma coisa no celular, se carregado) | Desktop: AVIF 3.071 KB / WebP 3.983 KB. Celular: AVIF 1.243 KB / WebP 1.617 KB. 120 arquivos por conjunto | Desktop 7.038 KB; celular 4.259 KB (versões reduzidas) |
| Qualidade | Referência (fonte) | WebP ≈ MP4; AVIF q50 perde detalhe fino nas partículas | Inferior: *dithering* e partículas moles |
| Suavidade | Reprodução natural: 1,2% de quadros travados no desktop. Por scroll: 5,8–9,1% (desktop), 5,3–7,8% (celular) | Travadas: 0–3,7%; no scroll rápido, AVIF chegou a 7,1–13% no desktop | 0–1,1% travadas, mas a animação não acompanha o scroll |
| Precisão no scroll | Natural: não se aplica (independe do scroll). Por scroll: erro médio de 77 ms (desktop) e 399–431 ms (celular) no scroll lento | Erro 0–2 ms no scroll lento | Nenhuma (sem controle) |
| Scroll rápido | Por scroll: erro médio de 221–329 ms, p95 ~1–1,8 s | AVIF: 375–992 ms, p95 até ~4,2 s. WebP: 0–595 ms, p95 0–3,1 s. Os dois assentam em 0 | Não se aplica |
| Mobile (Slow 4G, CPU 4×) | Atual: não carrega (só pôster). Carregado: 18,5 s até tocar | 1º quadro em ~0,22 s; tudo em 10,2–12,4 s | 25,2 s até aparecer |
| Performance | Menor memória medida (459–617 MB no Chrome) | Maior memória medida (848–1.209 MB no Chrome) | 480–690 MB |
| Complexidade | Baixa (natural). Por scroll: média, e exigiria reencodar com keyframes densos (não testado) | Alta: pipeline de geração, 480 arquivos, carga progressiva, cache de bitmaps, canvas | Baixa de implementar; alta de otimizar o peso |

## 13. O que NÃO foi realizado
- Escolha da tecnologia definitiva e substituição do Hero principal (por instrução).
- Reencodar o MP4 (keyframes densos, faststart, sem áudio), o que poderia mudar o resultado do
  `mp4-scrub`. Não testado, por instrução de não converter o vídeo.
- Teste em celular físico, Safari/iOS, Firefox, gesto de toque real e leitor de tela.
- Avaliação humana da suavidade.
- Lighthouse.
- Ajuste fino dos quadros: janela de decodificação maior, AVIF com outra qualidade ou velocidade de
  decodificação, conjunto de paisagem para o celular.
- Remoção do indicador "Role para entrar" (mantido; decisão do usuário, seção 14).
- Deploy, `git init`, commit e push.

## 14. Pendências
1. **Decisão do usuário:** qual tecnologia usar (ver seção 15).
2. **Decisão do usuário:** manter ou remover o indicador "Role para entrar" da primeira tela.
3. Antes de publicar: remover a rota `/hero-test`, `src/components/lab/` e `public/lab/` (22 MB). Remover
   também a prop `backdrop` de `Hero` e `HeroIntro`, se não for mais útil.
4. Se a tecnologia escolhida for a de quadros: levar os scripts de geração (hoje fora do projeto) para
   `scripts/` e documentar o procedimento; tratar a troca de orientação; ajustar a decodificação do AVIF; e
   decidir sobre a memória.
5. Testar em celular físico (iOS e Android) e com VoiceOver/TalkBack o header oculto (R3).
6. Lighthouse da home com o laboratório removido.
7. Pendências herdadas dos relatórios 04 a 06.

## 15. Próxima etapa
Recomendada (não executada): o usuário abre as quatro versões localmente (`npm run build`, `npm start`,
`http://localhost:3000/hero-test?mode=…`), inclusive no celular pela rede local, e decide a tecnologia com
base nesta comparação. Depois, uma etapa de implementação da escolha no Hero principal e de remoção do
laboratório.

### Recomendação técnica (baseada só nos testes executados)
- **GIF: não recomendado.** Foi o pior em todos os critérios medidos: o maior peso (inclusive nas versões
  reduzidas), o maior tempo até aparecer (25 s no celular), a pior qualidade e nenhum controle pelo scroll.
- **MP4 controlado pelo scroll (arquivo atual): não recomendado.** Atrasa em relação ao scroll mesmo quando
  lento (~0,4 s no celular), tem 5–9% de quadros travados e leva 18,5 s para tocar no celular. O único keyframe
  do arquivo é a causa provável. Reencodar poderia mudar o resultado, mas não foi testado.
- **As duas opções que restam atendem intenções diferentes:**
  - **MP4 atual (reprodução natural):** mantém a direção original ("não acelerar o vídeo pelo scroll"). É o
    mais simples e o de menor memória, e roda liso. Mas não responde ao scroll e pesa 4,4 MB, então no celular
    continua sendo só o pôster.
  - **Quadros WebP:** foram os mais precisos no scroll (erro ~0 no lento e o menor atraso no rápido), mostram
    algo em ~0,2 s no celular com 1,6 MB (recorte vertical) e têm qualidade próxima do MP4. Custam mais
    memória e mais complexidade. O AVIF é 23% menor, mas atrasou no scroll rápido nas duas execuções.
- **Se a prioridade é a sensação de "filme controlado pelo scroll", principalmente no celular:** os
  **quadros WebP** tiveram o melhor resultado medido.
- **Se a prioridade é preservar o vídeo natural e a simplicidade:** o **MP4 atual** continua adequado no
  desktop.
- **Híbrido possível** (não testado como combinação): MP4 natural no desktop e quadros WebP no celular.

## 16. Estado atual do projeto
Next.js 16 funcional com a landing do Coach Khoury:
- **Abertura cinematográfica:** agora abre só com o vídeo em tela cheia. O header entra depois da formação do
  logo, com acessibilidade por teclado e reduced-motion preservados. Verificado em execução real no Chrome
  headless.
- **Laboratório experimental** em `/hero-test`: MP4 atual, MP4 por scroll, quadros AVIF/WebP e GIF, com as
  medições acima. Está isolado do bundle da home, tem `noindex`, fica fora do sitemap e **deve ser removido
  antes de publicar**.
- **Qualidade:** typecheck, lint, 11/11 testes e build passam. A auditoria aprovou com ressalvas, e os itens
  corrigíveis foram corrigidos e verificados.
- **Ambiente:** nenhum servidor local ativo.

A tecnologia definitiva **não foi escolhida**: aguarda a decisão do usuário.

Continua valendo dos relatórios anteriores: conteúdo pendente, `noindex`, formulário sem envio, sem git e
sem deploy.
