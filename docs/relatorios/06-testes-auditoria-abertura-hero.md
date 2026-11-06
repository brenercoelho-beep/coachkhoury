# Relatório da Etapa

## 1. Objetivo
Concluir a etapa 05 (abertura cinematográfica do hero), conforme a seção 14 do relatório
`05-abertura-cinematografica-hero.md`:
- executar os testes pendentes (desktop após os ajustes, mobile, prefers-reduced-motion, botão de pausa por
  mouse e teclado, console e rolagem horizontal);
- corrigir só o necessário para estabilizar a implementação;
- rodar typecheck, lint e build;
- acionar o agente `auditor` e corrigir o que ele apontar de relevante.

Por instrução, sem novos efeitos, sem mudar a direção artística, sem a comparação MP4 × frames × GIF, sem
alterar o SVG do logo, e sem deploy, commit ou push.

## 2. Data
2026-09-25 — obtida com `Get-Date -Format yyyy-MM-dd` (PowerShell) no momento da criação deste relatório.

## 3. O que foi realizado
1. **Testes pendentes da etapa 05**, contra o build de produção (`next start -p 3210`), em Chrome headless
   controlado por CDP (scripts próprios em Node, na pasta de rascunho da sessão). Resultados na seção 10.
2. **Typecheck, lint, testes unitários e build.**
3. **Auditoria** pelo agente `auditor`. Veredito: **aprovado com ressalvas**, sem bloqueante confirmado.
   Ele apontou 5 itens relevantes (R1–R5) e 11 menores (M1–M11), todos por análise de código.
4. **Reprodução no navegador** dos achados que exigiam execução:
   - **R1 confirmado:** com Shift+Tab a partir do CTA do hero, o foco caía no botão de pausa **totalmente
     coberto** pelo conteúdo (`elementFromPoint` retornava o contêiner do hero). Violação do WCAG 2.4.11 (AA),
     tratada como bloqueante.
   - **R2 confirmado:** ao abrir `/#material-gratuito`, o MP4 era requisitado 3 vezes. A investigação mostrou
     que a página parte do topo e desce até a âncora com a rolagem suave (`scroll-behavior: smooth`, já
     existente), e o `play()` era chamado em y=15 px.
5. **Correções aplicadas** (seção 12): R1, R2, M1, M2 e M6 no código; R5 na documentação.
6. **Nova rodada completa de testes** após as correções (seção 10), com o build final.
7. **Servidores encerrados:** cada `next start` foi parado ao final do uso, e a porta 3210 foi conferida como
   livre. Não há processo pendente.

## 4. Arquivos e pastas criados
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\docs\relatorios\06-testes-auditoria-abertura-hero.md` (este relatório)

Fora do projeto, na pasta de rascunho da sessão
(`C:\Users\Brener\AppData\Local\Temp\claude\C--Users-Brener-Documents-PROJETOS-SITES-FITNESS-PREMIUM-TEMPLATE\2c9943fb-fd7b-497a-8925-4072166d1550\scratchpad\`):
- scripts de teste `pause.mjs`, `keys.mjs`, `widths.mjs`, `r1r2.mjs`, `anchor.mjs`, `reload.mjs`;
- pasta `shots2\`: capturas d/m/r antes das correções da auditoria;
- pasta `shots3\`: capturas d/m/r do build final;
- `sheet-d.png`, `sheet-m.png`, `sheet-r.png`, `sheet3-d.png`, `sheet3-m.png`, `sheet3-r.png`,
  `pause-focus.png`, `landscape.png`, `r1-before.png`, `r1-after.png`, `r1-final.png`.

A pasta `shots\` (primeira rodada, etapa 05) e os demais arquivos de captura foram mantidos. `run.mjs` e
`sheet.mjs` foram editados só para gravar em `shots2\`/`shots3\` sem sobrescrever `shots\`.

## 5. Arquivos modificados
- `src/components/media/HeroIntro.tsx`
  - **R2:** o `src` do vídeo é atribuído só quando a abertura está visível, e só se ela continuar visível
    após 800 ms. O `play()` inicial incondicional foi removido. O timer é limpo no cleanup.
  - **M1:** `canPlayType(intro.video.type)` passou a fazer parte da condição do vídeo, e o campo `type`
    deixou de ser morto.
  - **R1:** `onFocus` no botão de pausa. Se o botão estiver coberto, a página recua até o fim do espaçador,
    com o logo completo e o botão visível.
- `src/components/media/hero-intro-motion.ts`
  - **R2:** o estado inicial de visibilidade é informado logo após criar o ScrollTrigger (`onToggle` não
    dispara no estado inicial).
  - **M6:** se o espaçador tiver altura 0 com movimento permitido (navegador sem `@media (scripting)`), é
    aplicado `data-state="static"` e as timelines não são criadas.
- `src/app/globals.css` — **M2:** `transform: scale(1.06)` inicial da mídia (≥ 48rem, mesmo valor do `from`
  no GSAP), para não haver salto quando o GSAP carrega.
- `docs/arquitetura.md` — **R5 e M10:** GSAP 3.15.0 na tabela da stack, com a licença; parágrafo "Sem GSAP
  por enquanto" substituído; seção 6 renomeada e acrescida da subseção "Abertura cinematográfica
  (`hero.intro`, opcional)".

## 6. Arquivos removidos
Nenhum arquivo foi removido.

## 7. Agentes utilizados
- `auditor` — revisão independente da etapa 05 (sem alterar arquivos). Rodou typecheck, lint, `npm test` e
  `check-pending-content.mjs`, conferiu versões, assets, licença, relatórios e o código-fonte do
  ScrollTrigger. Veredito "aprovado com ressalvas". Não rodou build nem navegador; R1, R2, M2 e M6 foram
  deduzidos do código.

## 8. Skills utilizadas
- `relatorio-etapa` — modelo e numeração deste relatório.

## 9. Dependências
Nenhuma dependência foi instalada, atualizada ou removida nesta etapa. O `gsap@3.15.0` foi instalado na
etapa 05.

## 10. Verificações e testes

### Comandos (build final, depois de todas as correções)
| Comando | Resultado |
|---|---|
| `npm run typecheck` | Passou. Em rodadas intermediárias falhou duas vezes, por erros meus nas correções: `'spacer' is possibly 'undefined'` e `'element' is possibly 'null'`. Ambos corrigidos (seção 11). |
| `npm run lint` | Passou, sem erros nem avisos. |
| `npm test` | 11 de 11 passaram, 0 falhas. |
| `npm run build` | Passou; 6/6 páginas estáticas. |

### Execução real (Chrome headless via CDP, `next start`, build de produção)
**Antes das correções da auditoria** (valida os ajustes de direção da etapa 05):

| Teste | Resultado |
|---|---|
| Desktop 1440×900, sequência completa | Contraluz mais contida e logo menor (768×412 px). No `d-recede50`, o logo já está em ~15% quando o título entra, então a sobreposição da etapa 05 foi resolvida. Vídeo tocando e pausado fora da tela. |
| Mobile 390×844 (toque emulado) | Sem vídeo (`currentSrc` vazio, só o pôster), espaçador de 591 px (70svh), sequência completa legível, barra alinhada à luz do pôster. |
| prefers-reduced-motion (1440×900) | Sem vídeo, espaçador 0, sem sticky; composição final estática desde o primeiro quadro, e o conteúdo vem abaixo sem sobreposição. |
| Botão de pausa, mouse | Pausa e retoma; rótulo alterna entre "Pausar vídeo de fundo" e "Reproduzir vídeo de fundo". |
| Botão de pausa, teclado (a partir do topo) | Ordem: skip link → logo → 5 links → CTA do header → **botão**. Enter e Space alternam; anel de foco sólido de 2 px branco visível (captura `pause-focus.png`); a pausa do usuário persiste depois de sair e voltar à tela. |
| Pausa e retomada automáticas | Pausa ao sair da abertura e retoma ao voltar (sem pausa do usuário). |
| Rolagem horizontal | Nenhuma em 320×568, 375×667, 390×844, 414×896, 768×1024, 1024×768, 1280×800, 1440×900, 1920×1080 e 844×390 (paisagem). |
| Encaixe do logo | Centralizado em todas as larguras acima, inclusive em paisagem 844×390 (375×201 px). |
| Console | Único erro: `favicon.ico` 404 (pré-existente, relatório 04). Nenhuma exceção JS. |

**Reprodução dos achados do auditor:**

| Achado | Antes | Depois |
|---|---|---|
| R1 — Shift+Tab do CTA do hero para o botão | Foco no botão com `covered: true` (scrollY 2364) | Foco no botão com `covered: false`; a página recua para scrollY 1180 (fim do espaçador) |
| R2 — carga direta em `/#material-gratuito` | 3 requisições de MP4 | **0 requisições** |
| R2 — reload com scroll restaurado (y = 8452) | não medido antes | **0 requisições** |

**Depois das correções (build final), bateria repetida inteira:** desktop, mobile, reduced-motion, teclado,
mouse, pausa e retomada automáticas e as 10 larguras. Os resultados são idênticos aos da tabela acima, sem
regressão visual (capturas em `shots3\`). No desktop, o vídeo continua carregando e tocando na abertura
normal (depois do intervalo de 800 ms). Console: só o `favicon.ico` 404.

### Não verificado
- **M2 (salto de escala do pôster):** corrigido no CSS com o mesmo valor do GSAP, mas o salto não foi
  medido visualmente, nem antes nem depois.
- **M6 (navegador sem `@media (scripting)`):** a proteção foi implementada, mas não testada; não havia
  navegador sem suporte disponível.
- Contraste medido em pixels do indicador "Role para entrar" e da borda e do ícone do botão sobre o vídeo
  (WCAG 1.4.3/1.4.11).
- Core Web Vitals / Lighthouse (LCP do pôster, CLS, INP).
- Safari/iOS, Firefox, dispositivos reais, leitores de tela, zoom de 200%.
- Troca de preferência de movimento ou de largura com a página aberta (M3).

## 11. Problemas encontrados
- **R1 (bloqueante, corrigido):** foco encoberto no botão de pausa com Shift+Tab (WCAG 2.4.11).
- **R2 (relevante, corrigido):** vídeo de 4,5 MB baixado com o hero fora da tela. A causa real era a
  rolagem suave até a âncora passando pelo topo; a primeira correção (só o estado inicial de visibilidade)
  **não bastou**, e foi preciso acrescentar a confirmação de 800 ms.
- **Erros de tipo introduzidos por mim** nas correções (`spacer` possivelmente `undefined`; `element`
  possivelmente `null` dentro de uma declaração `function`, que perde o estreitamento de tipo). Pegos pelo
  typecheck e corrigidos antes do build final.
- **Teste de teclado inválido na primeira tentativa:** depois do clique do mouse, o `Tab` partiu do ponto
  de foco sequencial, não do topo, e o `Space` rolou a página em vez de acionar o botão. O teste foi refeito
  com a página recarregada.
- **Processos de servidor:** o `TaskStop` não encerra o processo `node` filho do `npx next start`. Nesta
  etapa isso aconteceu **4 vezes** (PIDs 9376, 2888, 8852, 9956). Em todas, o processo foi encerrado com
  `Stop-Process` e a porta 3210 foi conferida como livre. **Nenhum servidor ficou ativo** ao final.
- **Relatório 05 impreciso (R3):** o §3 e o §14 do relatório 05 dizem que a pendência de pausa do relatório
  04 foi atendida. Ela foi atendida só para o vídeo da abertura; o vídeo de `HeroMedia` (`kind: "video"`)
  continua sem botão de pausa (comentário `PENDENTE` em `HeroMedia.tsx`). Registrado aqui; o relatório 05
  não foi alterado (relatórios não são sobrescritos).
- **Relatório 05 desatualizado (R4):** ele dá como não verificados os itens testados nesta etapa e cita um
  servidor ativo. Este relatório é a referência atualizada.

## 12. Decisões técnicas
- **R1:** em vez de tirar o botão do palco (o que mudaria o layout), o `onFocus` confere com
  `elementFromPoint` se ele está coberto e, nesse caso, recua até o fim do espaçador. Voltar ao topo da
  abertura desfaria a montagem do logo; o fim do espaçador mostra a composição completa com o botão visível.
- **R2:** o vídeo é pedido só depois de 800 ms de visibilidade contínua. É a menor mudança que cobre a rolagem
  suave até a âncora, que já existia no site e não foi alterada. Custo: na abertura normal, o vídeo começa
  ~0,8 s depois (o pôster cobre esse intervalo).
- **M6:** proteção barata e sem efeito nos navegadores com suporte (o espaçador tem altura > 0 quando o CSS
  se aplica).
- **Não corrigidos, por mudarem critério ou não afetarem a estabilidade:**
  - M3 (reavaliar o vídeo ao mudar a preferência ou a largura; o botão de pausa segue disponível);
  - M4 (vídeo em celular em paisagem ou tablet: o critério de ≥ 768 px é o mesmo do `HeroMedia` e mudá-lo é
    decisão de produto e performance);
  - M5 (GSAP baixado também em reduced-motion: permite mudar a preferência em tempo de execução);
  - M7 (animações de entrada do h1 rodando fora da tela);
  - M8 (nome `HeroIntro` repetido entre tipo e componente, seguindo o padrão do `HeroMedia`);
  - M9 (atributos `style` inline e a CSP futura);
  - M11 (SVG de 67 KB sem compressão verificada).

## 13. O que NÃO foi realizado
- Comparação MP4 × sequência de frames WebP/AVIF × GIF (por instrução).
- Novas animações ou mudança de direção artística (por instrução).
- Alteração do SVG do logo (por instrução).
- Correção dos achados M3, M4, M5, M7, M8, M9 e M11 (seção 12).
- Botão de pausa no vídeo de `HeroMedia` (R3).
- Nova rodada do `auditor` sobre as correções.
- Lighthouse, dispositivos reais, Safari/Firefox, leitor de tela, contraste medido em pixels.
- Deploy, `git init`, commit e push.

## 14. Pendências
1. Botão de pausa para o vídeo de `HeroMedia` antes de usar `kind: "video"` (continuação da I5 do relatório 04).
2. Decidir sobre vídeo em celular em paisagem e tablet (M4) e reavaliar o vídeo ao mudar preferência ou
   largura (M3), com o agente `performance`.
3. Medir LCP/CLS/INP com Lighthouse (mobile e desktop) e conferir gzip/brotli do SVG (M11).
4. Medir o contraste do indicador de scroll e do botão sobre o vídeo.
5. Testar em Safari/iOS (inclusive < 17, para o M6), Firefox e dispositivos reais.
6. Avaliar com `conversao-cro` o h1 e os CTAs do hero abaixo da primeira dobra, principalmente no mobile.
7. Desativar ou redirecionar as animações de entrada do h1 quando houver abertura (M7).
8. Na fase de Segurança: CSP com `media-src`/`img-src 'self'` e a questão dos `style` inline (M9).
9. Pendências herdadas do relatório 04 (favicon, conteúdo do cliente, formulário, domínio etc.).

## 15. Próxima etapa
Recomendada (não executada): a comparação técnica **MP4 × sequência de frames WebP/AVIF × GIF**, já prevista,
com medição de performance (agente `performance`) sobre a abertura atual. Alternativamente, antes dela, tratar
as pendências 1 a 4 da seção 14.

## 16. Estado atual do projeto
Next.js 16 funcional com a landing do Coach Khoury e a **abertura cinematográfica por scroll concluída e
estabilizada**. O vídeo de fundo e o logo SVG real, montado em 4 camadas, usam GSAP/ScrollTrigger
carregado sob demanda.

Está verificado em execução real (Chrome headless, build de produção):
- desktop, mobile e reduced-motion;
- botão de pausa por mouse e teclado, sem foco encoberto;
- vídeo baixado só quando a abertura está na tela;
- nenhuma rolagem horizontal de 320 a 1920 px;
- console limpo, exceto o `favicon.ico` 404 pré-existente.

Typecheck, lint, 11/11 testes e build passam. A auditoria aprovou com ressalvas, e os itens relevantes de
código foram corrigidos e revalidados; os demais estão registrados como pendências. Nenhum servidor local
ficou ativo.

Continua valendo do relatório 04: conteúdo pendente, `noindex`, formulário sem envio, sem git e sem deploy.
