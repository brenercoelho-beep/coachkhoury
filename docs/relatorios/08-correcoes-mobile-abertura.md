# Relatório da Etapa

## 1. Objetivo
Etapa declarada pelo usuário: corrigir a abertura cinematográfica a partir de problemas vistos no **teste
real em celular**, em dois pedidos consecutivos.

1. **Abertura quebrada no celular.**
   - Sintomas: fundo parado, logo sem animação e scroll indo direto ao primeiro card; no desktop funcionava.
   - Pedido: auditar o fluxo mobile, achar a causa raiz e aplicar a correção mínima.
2. **Dois ajustes de comportamento.**
   - (a) Limitar a velocidade visual da montagem do logo quando o swipe é rápido, sem mudar a timeline, as
     camadas nem o espaço de scroll.
   - (b) Fazer o vídeo de fundo tocar também no celular: reprodução natural, mudo, em loop, `playsInline`,
     sem controles, independente da logo.

Restrições: não trocar a tecnologia de mídia, não remover o `/hero-test`, não alterar a timeline visual nem as
seções abaixo do hero.

## 2. Data
2026-09-26 — obtida com `Get-Date -Format yyyy-MM-dd` (PowerShell) no momento da criação deste relatório. Os
trabalhos descritos aconteceram entre 2026-09-25 e 2026-09-26.

## 3. O que foi realizado

### 3.1 Abertura quebrada no celular (auditoria e correção)
- **Diagnóstico com celular emulado, acessando pelo IP da rede** (`192.168.1.188`), como no teste real:
  - **Build de produção (`next start`):** hidratou; espaçador de 591 px; GSAP ativo. Funcionava.
  - **`next dev` do usuário (porta 3000, PID 18136), pelo IP:** o HTML chegava, mas o **React não hidratava**
    e o GSAP não rodava. Pelo mesmo servidor em `localhost`, funcionava.
  - O log do dev (`.next/dev/logs/next-development.log`) registrou:
    `Blocked cross-origin request to Next.js dev resource /_next/hmr from "192.168.1.188"`.
- **Causa raiz:**
  - O Next 16 bloqueia, em modo dev, recursos de desenvolvimento pedidos por hosts diferentes de `localhost`.
    O celular acessou o `next dev` pelo IP e ficou sem JavaScript.
  - Isso expôs um **defeito de robustez**: os estados iniciais escondidos da abertura dependiam de
    `@media (scripting: enabled)`, que só indica que o JS está ligado, não que rodou. Com o JS falhando, a
    página travava: logo invisível, 591 px de scroll vazio e o **header (com o menu) invisível para sempre**.
- **Itens da lista do usuário descartados como causa:**
  - reduced-motion: detectado como `false`;
  - espaçador: 591 px, não 0;
  - nenhuma condição de viewport, toque ou pointer pula a animação;
  - a abertura não era marcada como concluída antes do scroll;
  - o ScrollTrigger não inicializava só porque nenhum JS rodava.
- **Correções:**
  - **Rede de segurança:** o GSAP marca `data-state="animated"` ao assumir a abertura (e desmarca na
    limpeza). Uma animação em CSS puro (`intro-failsafe`, disparada aos 6 s) revela o logo completo e o header
    enquanto essa marca não existir.
  - **Ambiente de dev:** o `next.config.ts` passou a declarar `allowedDevOrigins` com os IPv4 da própria
    máquina, lidos com `os.networkInterfaces()` (sem IP fixo). Só afeta o `next dev`.

### 3.2 Limite de velocidade da montagem do logo
- **Causa:** o `scrub` do GSAP alcança o scroll num tempo fixo (0,5 s no celular, 0,9 s no desktop),
  qualquer que seja a distância. Um swipe rápido formava o logo em ~0,17 s.
- **Correção**, na mesma timeline e com os mesmos tweens:
  - a timeline ficou pausada (`paused: true`);
  - um `ScrollTrigger` no mesmo espaçador e no mesmo intervalo (`top bottom` → `bottom bottom`) só define o
    progresso-alvo;
  - uma função no `gsap.ticker` faz o progresso visual perseguir o alvo, com suavização exponencial (0,2 s no
    celular, 0,3 s no desktop) e teto de velocidade `MAX_RATE = 0.5` (fração da timeline por segundo). A
    formação nunca leva menos de ~1,6 s;
  - o intervalo de tempo por quadro é limitado a 100 ms, para uma aba em segundo plano não gerar salto;
  - quem chega já rolado (reload) recebe o progresso certo na hora.
- **Regressão encontrada e corrigida na mesma etapa:** chegando por âncora (`/#metodo`), a rolagem suave
  passa pela abertura e o header ficava escondido ~2 s esperando a montagem. Solução: um `ScrollTrigger` com
  `onEnter` no topo do conteúdo leva a timeline direto ao fim quando o conteúdo cobre o palco.
- O header continua ligado ao fim da formação **visual** (`build.time() >= formedAt`).

### 3.3 Vídeo de fundo no celular
- **Causa:** não era falha de `play()`, de preload nem de configuração do `<video>`. O vídeo era desligado de
  propósito abaixo de 768 px (`videoAllowed` exigia `(min-width: 48rem)`), seguindo o CLAUDE.md §9. O
  `HeroMedia` não participa da abertura (a mídia dele continua pendente).
- **Correção:**
  - condição de largura removida; mantidos reduced-motion, economia de dados (`saveData`) e formato suportado;
  - antes do `play()`: `muted = true` e `setAttribute("muted", "")`. O iOS só permite autoplay de vídeo mudo,
    e o React não escreve esse atributo no HTML;
  - **fallback de autoplay bloqueado:** listeners passivos, de uma vez só (`touchend`, `pointerup`), tentam
    reproduzir de novo no próximo gesto, se a abertura estiver visível e o usuário não tiver pausado. Os
    listeners são removidos no cleanup;
  - mantidos: carregamento só com a abertura visível (após 800 ms), pausa fora da tela, `loop`,
    `playsInline`, sem controles, botão de pausa (WCAG 2.2.2), que agora aparece também no celular.

### 3.4 Documentação
`docs/arquitetura.md` (seção 6) e o comentário de `HeroIntro.video` em `src/content/types.ts` foram
atualizados: vídeo também no celular, fallback de autoplay e condução com velocidade máxima.

## 4. Arquivos e pastas criados
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\docs\relatorios\08-correcoes-mobile-abertura.md`
  (este relatório)

Fora do projeto (pasta de rascunho da sessão,
`C:\Users\Brener\AppData\Local\Temp\claude\C--Users-Brener-Documents-PROJETOS-SITES-FITNESS-PREMIUM-TEMPLATE\2c9943fb-fd7b-497a-8925-4072166d1550\scratchpad\`):
scripts `lan.mjs`, `mobilefix.mjs`, `swipe.mjs`, `mvideo.mjs`, `blocked.mjs`, `anchor2.mjs` e a captura
`failsafe-mobile.png`.

## 5. Arquivos modificados
- `src/components/media/hero-intro-motion.ts`:
  - `data-state="animated"` e sua limpeza;
  - constantes `MAX_RATE` e `SMOOTHING`;
  - timeline pausada, conduzida por `ScrollTrigger` + `gsap.ticker`;
  - salto ao fim quando o conteúdo cobre o palco;
  - `ticker.remove` no cleanup.
- `src/components/media/HeroIntro.tsx`: vídeo sem restrição de largura, `muted` como propriedade e atributo,
  fallback de autoplay por gesto e remoção dos listeners no cleanup.
- `src/app/globals.css`: rede de segurança (`intro-failsafe`) para as camadas do logo e o header.
- `next.config.ts`: `allowedDevOrigins` com os IPv4 da máquina.
- `src/content/types.ts`: comentário de `HeroIntro.video`.
- `docs/arquitetura.md`: seção 6 (Movimento e Vídeo).

## 6. Arquivos removidos
Nenhum arquivo foi removido.

## 7. Agentes utilizados
Nenhum agente especializado foi utilizado nesta etapa. O `auditor` **não foi acionado** (ver seções 13 e 14).

## 8. Skills utilizadas
- `relatorio-etapa` — modelo e numeração deste relatório.

## 9. Dependências
Nenhuma dependência foi instalada, atualizada ou removida nesta etapa.

## 10. Verificações e testes
Todos executados de fato, com os comandos pedidos pelo usuário, depois de cada correção.

| Comando | Resultado (estado final) |
|---|---|
| `npm.cmd run typecheck` | passou |
| `npm.cmd run lint` | passou |
| `npm.cmd test -- --runInBand` | 11/11. `--runInBand` é opção do Jest; o executor do projeto (`node --test`) a ignorou |
| `npm.cmd run build` | passou (`/` estático, `/hero-test` dinâmico) |

### Execução real
Chrome headless via CDP, contra o build de produção (`next start -p 3210`).

**Abertura no celular (3.1)**
| Teste | Resultado |
|---|---|
| Produção pelo IP da rede, 390×844 | `data-state="animated"`; montagem progressiva (barra de 30 a 50%, COACH em 70%, contorno em 85%); header oculto até 85% e visível em 95%; palco de 844 px; 0 erros de JS |
| JS bloqueado (`Network.setBlockedURLs` nos chunks), celular | aos 2,5 s tudo oculto; aos 7,5 s logo completo e header visíveis (captura `failsafe-mobile.png`) |
| JS bloqueado, desktop | contorno e header com opacidade 0 aos 3 s e 1 aos 7,5 s |
| `next dev` do usuário pelo IP (antes da correção) | reproduzido: sem hidratação e sem GSAP |

**Velocidade da montagem (3.2)**
Gestos sintéticos percorrendo todo o espaçador. Tempos a partir do início do gesto.

| Perfil | Gesto | Scroll no fim | Contorno completo antes | Contorno completo depois | Header depois |
|---|---|---|---|---|---|
| celular | lento 400 px/s | 1,50 s | 1,28 s | 1,73 s | 1,95 s |
| celular | médio 1.500 px/s | 0,41 s | 0,41 s | 1,62 s | 1,85 s |
| celular | muito rápido 8.000 px/s | 0,11 s | 0,17 s | 1,61 s | 1,83 s |
| celular | salto instantâneo | 0,003 s | 0,13 s | 1,59 s | 1,81 s |
| desktop | lento 400 px/s | 2,95 s | 2,51 s | 2,66 s | 2,97 s |
| desktop | médio 1.500 px/s | 0,79 s | 0,77 s | 1,67 s | 1,92 s |
| desktop | muito rápido 8.000 px/s | 0,16 s | 0,31 s | 1,62 s | 1,86 s |
| desktop | salto instantâneo | 0,007 s | 0,22 s | 1,60 s | 1,84 s |

A repetição no celular após a correção da âncora deu valores equivalentes: lento, contorno em 1,73 s; muito
rápido, em 1,61 s.

**Chegada por âncora `/#metodo`**
Depois da correção, o header estava visível aos 0,8 s (opacidade 0,96 no celular, 0,93 no desktop) e com
opacidade 1 aos 1,5 s.

**Vídeo (3.3)**
| Teste | Resultado |
|---|---|
| Celular normal | vídeo carregado e tocando, `muted` (propriedade e atributo), `loop`, `playsinline`, sem `controls`, fade aplicado, botão "Pausar vídeo de fundo" presente; continua tocando durante o scroll da formação; header ainda oculto nesse trecho |
| Autoplay bloqueado (política do Chrome) | **não reproduziu o bloqueio**: o Chrome permite autoplay de vídeo mudo mesmo com `--autoplay-policy=document-user-activation-required` |
| Autoplay bloqueado (simulado: `play()` rejeitado até haver gesto do usuário) | 1 recusa; pôster mantido; vídeo invisível; logo **continuou seguindo o scroll**; após um toque, o vídeo tocou, apareceu e o botão de pausa surgiu; 0 erros de JS |
| Reduced-motion (celular) | sem vídeo (`src` vazio), sem botão, composição estática |
| Desktop (regressão) | vídeo tocando e pausado fora da abertura; botão por mouse funcionando; retomada automática ao voltar |
| Reduced-motion (desktop) | header visível e layout estático, como antes |

### Não verificado
- **Celular físico** (iOS e Android): autoplay real, Modo de Pouca Energia, inércia do dedo. O gesto de toque
  sintético não rola a página no Chrome headless, então os swipes foram simulados com gesto de mouse no
  viewport de celular.
- **A correção do `allowedDevOrigins` no `next dev`:** o servidor dev do usuário estava ativo na mesma pasta
  (o Next não permite dois) e não foi encerrado. Precisa reiniciar o `next dev` e testar pelo IP.
- **Tempo de carregamento do vídeo no celular** depois desta mudança: não medido nesta etapa. Na etapa 07, o
  mesmo arquivo levou ~18,5 s para tocar em rede 4G lenta emulada.
- Safari/iOS e Firefox, leitores de tela, Lighthouse.
- **Rota `/hero-test`:** os fundos experimentais continuam usando `scrub` (`intro-progress.ts`) e não seguem o
  novo limite de velocidade. A rota não foi retestada depois das mudanças.

## 11. Problemas encontrados
- **`next dev` inacessível pelo IP da rede** (bloqueio de origem cruzada do Next 16): causa do sintoma no
  celular real.
- **Defeito de robustez:** abertura e header podiam ficar invisíveis para sempre se o JS falhasse. Corrigido
  com a rede de segurança.
- **`scrub` sem limite de velocidade:** logo montado em ~0,17 s com swipe rápido. Corrigido.
- **Regressão introduzida por mim e corrigida:** header escondido ~2 s na chegada por âncora, depois do limite
  de velocidade.
- **Teste de autoplay bloqueado inválido na primeira tentativa** (a política do Chrome não bloqueia vídeo
  mudo). Refeito com simulação da recusa do `play()`.
- **Script de diagnóstico** (`lan.mjs`) quebrou na primeira execução contra o dev, porque o `.intro` não
  existia no momento da leitura. Ajustado.
- **Segundo `next dev` impossível** enquanto o do usuário estava ativo ("Another next dev server is already
  running"). Usado apenas para leitura.
- **Processos de servidor:** cada `next start` de teste foi encerrado ao final (`TaskStop` + `Stop-Process`),
  e a porta 3210 foi conferida como livre. O `next dev` do usuário (porta 3000) **continua ativo**, sem
  interferência.

## 12. Decisões técnicas
- **Rede de segurança em CSS puro, e não em JS:** precisa funcionar justamente quando o JS falha. Os 6 s são
  um compromisso: curto o bastante para não deixar o visitante travado, longo o bastante para uma rede lenta
  carregar o GSAP sem piscar a composição. Se o GSAP chegar depois disso, ele assume e o logo volta ao estado
  do scroll.
- **`allowedDevOrigins` com os IPs da própria máquina:** é o host que o celular digita. Evita IP fixo no
  template e não abre para origens arbitrárias. Só vale no `next dev`.
- **Velocidade máxima em vez de `scrub` ou de espaçador maior:** o pedido era controlar a velocidade visual
  sem mudar o espaço de scroll. Com teto de velocidade mais suavização, o scroll lento fica próximo do
  anterior (+0,15 s no desktop, +0,45 s no celular para concluir) e o rápido nunca passa de ~1,6 s por
  formação. Os valores (`MAX_RATE`, `SMOOTHING`) ficaram em constantes no topo do módulo, para ajuste fino.
- **O teto é o mesmo no celular e no desktop:** o espaçador do celular é menor (591 px), então 400 px/s já
  aciona o limite nele.
- **Vídeo no celular a pedido explícito do usuário**, contrariando a orientação do CLAUDE.md §9 ("evitar no
  mobile"). O custo (4,4 MB; `moov` no fim do arquivo; trilha de áudio; um único keyframe) fica registrado.
  As proteções de reduced-motion e economia de dados foram mantidas.
- **Fallback de autoplay por gesto:** o scroll por toque não conta como gesto de ativação para mídia; o
  `touchend` e o `pointerup` contam. Listeners passivos e de uso único, para não afetar o scroll.

## 13. O que NÃO foi realizado
- Troca da tecnologia de mídia, reencodação ou otimização do MP4 (por instrução).
- Alterações na timeline visual, nas camadas do logo ou nas seções abaixo do hero (por instrução).
- Remoção ou atualização do `/hero-test`.
- Auditoria pelo agente `auditor`.
- Teste em celular físico e reinício do `next dev` do usuário.
- Deploy, `git init`, commit e push.

## 14. Pendências
1. **Usuário:** reiniciar o `next dev` e testar no celular pelo IP. Conferir a montagem com swipes reais, o
   autoplay do vídeo (inclusive em Modo de Pouca Energia no iOS) e o botão de pausa.
2. Acionar o `auditor` para esta etapa (exigido pelo CLAUDE.md §20 para fechar uma fase).
3. Medir o carregamento do vídeo no celular (Lighthouse / rede lenta) e avaliar mitigações (faststart, sem
   trilha de áudio, versão menor para o celular) na etapa de decisão da mídia.
4. Registrar no CLAUDE.md ou na documentação a exceção à regra "evitar vídeo no mobile", se ela for mantida.
5. Se o laboratório continuar em uso: alinhar `intro-progress.ts` ao novo limite de velocidade.
6. Pendências herdadas dos relatórios 04 a 07 (decisão da tecnologia de mídia, remoção do laboratório antes de
   publicar, indicador "Role para entrar", favicon, conteúdo do cliente etc.).

## 15. Próxima etapa
Recomendada (não executada): o teste do usuário no celular real e, em seguida, a auditoria desta etapa. Depois,
a decisão da tecnologia de mídia, pendente desde o relatório 07.

## 16. Estado atual do projeto
Next.js 16 funcional com a landing do Coach Khoury:
- **Abertura cinematográfica:**
  - vídeo de fundo em reprodução natural, agora também no celular, com fallback de autoplay;
  - logo montado pelo scroll com velocidade máxima de formação (~1,6 s no mínimo);
  - header entrando só com o logo formado;
  - rede de segurança que impede a página de travar invisível se o JS falhar.
- **Verificado em execução real** no Chrome headless (celular emulado e desktop). **Não verificado em celular
  físico.**
- **Qualidade:** typecheck, lint, 11/11 testes e build passam.
- **Laboratório `/hero-test`:** continua disponível e deve ser removido antes de publicar.
- **Ambiente:** nenhum servidor de teste meu ativo. O `next dev` do usuário (porta 3000) continua rodando.

Continua valendo dos relatórios anteriores: conteúdo pendente, `noindex`, formulário sem envio, sem git e
sem deploy.
