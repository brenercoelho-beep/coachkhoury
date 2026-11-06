# Experiência Premium — Planos e Valores

**Data:** 2026-10-07 (obtida do sistema com `date +%Y-%m-%d`)
**Relatório nº:** 10

> Estrutura: as 17 seções pedidas pelo usuário para esta etapa. Os itens obrigatórios do modelo do
> CLAUDE.md §22 que não têm seção própria aqui estão em "Agentes utilizados" e "Skills utilizadas"
> (seção 14), "Dependências" (seção 13), "O que NÃO foi realizado" (seção 16) e "Estado atual do projeto"
> (seção 18).

## 1. Objetivo

Transformar a seção de planos (âncora `#treinamento`) em um configurador premium em etapas, em que a
pessoa monta o próprio acompanhamento: 01 Método → 02 Formato → 03 Treino → 04 Plano → 05 Resultado.
A estrutura comercial é a fornecida pelo cliente (Método 01 — Planilhas; Método 02 — Personal presencial),
sem preços reais ("Valor a definir"), com o cálculo por distância apenas preparado na arquitetura.

## 2. Estado encontrado antes da implementação

- Seção `TrainingPaths` (`src/components/sections/TrainingPaths.tsx`), componente de servidor, com dois
  painéis estáticos: "Personal particular" e "Programas de treino". O conteúdo era quase todo pendente
  (`pending(...)`: o que inclui o personal, como funcionam os programas, catálogo de programas).
- CTAs dos painéis: intenções `personal` e `programs` → `resolveCta`; sem WhatsApp configurado, levam a `#contato`.
- Foto editorial à direita (`khoury-performance-bw.webp`, `EditorialPhoto` variante `blend`).
- Âncora `#treinamento`, usada pelo botão "PLANOS E VALORES" da hero e pelo item "Como treinar" do menu.
- Não existia nenhuma lógica de orçamento, preço, desconto ou etapas.
- Movimento do projeto: `Reveal` (IntersectionObserver + `data-reveal`) e animações CSS, todas dentro de
  `prefers-reduced-motion: no-preference`; GSAP só na abertura da hero.

## 3. Arquivos analisados

`CLAUDE.md`; `package.json`; `tsconfig.json`; `eslint.config.mjs`; `src/app/page.tsx`; `src/app/globals.css`;
`src/brand/tokens.css`; `src/content/{types.ts, site.ts, pending.ts}`; `src/lib/{cta.ts, cta.test.ts, whatsapp.ts, site-cta.ts}`;
`src/components/sections/TrainingPaths.tsx`; `src/components/ui/{Reveal.tsx, SectionHeader.tsx, ButtonLink.tsx, Pending.tsx}`;
`src/components/media/EditorialPhoto.tsx`; `src/components/forms/LeadForm.tsx` (padrão de componente cliente);
`scripts/check-pending-content.mjs`; `node_modules/next/dist/docs/01-app/03-api-reference/01-directives/use-client.md`.

## 4. Arquivos alterados

**Criados**
- `src/lib/plan-builder.ts` — regras do configurador (fluxo, etapas, desconto, preço, resumo, link do CTA).
- `src/lib/plan-builder.test.ts` — 12 testes unitários dessas regras.
- `src/components/sections/Plans.tsx` — seção (servidor): foto editorial, cabeçalho e o configurador.
- `src/components/plans/PlanBuilder.tsx` — configurador (cliente): estado, navegação, transições, foco.
- `src/components/plans/PlanProgress.tsx` — barra de progresso das 5 etapas.
- `src/components/plans/PlanChoices.tsx` — cartões de escolha.
- `src/components/plans/PlanResult.tsx` — tela "Sua experiência".
- `docs/relatorios/10-experiencia-planos-e-valores.md` — este relatório.

**Modificados**
- `src/content/types.ts` — tipos do configurador (`PlansContent`, `PlanOptions`, `PlanPricing` etc.) no lugar
  de `Program`, `TrainingPath` e `TrainingPathsContent`; `SiteContent.trainingPaths` → `SiteContent.plans`;
  import de `PendingItem`.
- `src/content/site.ts` — bloco `plans` no lugar do bloco `trainingPaths` (nenhum outro bloco alterado).
- `src/app/page.tsx` — `TrainingPaths` → `Plans` e o comentário da jornada.
- `src/app/globals.css` — novo bloco "Planos e valores" (classes `pv-*`) no fim do arquivo.

**Removidos**
- `src/components/sections/TrainingPaths.tsx` — substituído pela nova seção. Uma cópia de segurança ficou
  fora do projeto, na pasta temporária da sessão.

## 5. Arquitetura implementada

- **Conteúdo centralizado** (`site.ts` → `plans`): textos, perguntas, opções (com ids estáveis), rótulos do
  resumo, descontos (`groupSize[].discountPercent`) e tabelas de preço. Nenhum texto comercial no JSX.
- **Preços** (`PlanPricing` em `types.ts`), todos `pending(...)` hoje:
  - `spreadsheets`: serviço (geral/personalizada) → tipo (musculação/cross/híbrida) → duração (1/4/8/12 meses);
  - `personal`: modalidade → frequência (valor do personal individual no Box Khoury);
  - `otherLocation`: regra por distância, tipada só como pendente. Quando a regra existir, ganha um tipo
    próprio (origem, faixas de distância) e a interface passa a pedir o endereço.
  - Para inserir os valores reais: trocar cada `pending(...)` pela tabela com os números (há comentário no
    `site.ts` e no tipo `PlanPricing`).
- **Locais** têm um campo `pricing: "base" | "distance"`. A regra de preço depende do tipo do local, não do id,
  o que permite regras diferentes para o Box Khoury e para outros locais.
- **Regras puras** em `lib/plan-builder.ts` (sem React), testáveis com `node --test`:
  `flowFor`, `nextScreen`, `previousScreen`, `stageStatuses`, `screenForStage`, `groupDiscount`,
  `quotePrice`, `formatPrice`, `summaryRows`, `planCtaHref`.
- **Componentes**: `Plans` (servidor) → `PlanBuilder` (cliente) → `PlanProgress`, `PlanChoices`, `PlanResult`.
- **Âncora** `#treinamento` mantida.
- **Suposição a confirmar:** no small group, `quotePrice` aplica o desconto sobre o valor do personal individual
  e arredonda para centavos. É a leitura mais direta da regra fornecida, mas precisa ser confirmada com o
  Coach ao inserir os valores (há comentário no código). Hoje não tem efeito visível, porque os valores estão
  pendentes.

## 6. Jornada do usuário

1. Entrada da seção: rótulo "Planos & experiências" → título "Escolha como você quer treinar." → descrição
   ("Você não está apenas escolhendo um plano. Você está construindo sua experiência de treino.") → barra de
   progresso → Método 01 e Método 02, em sequência.
2. Cada escolha marca o cartão, a tela sai e a próxima pergunta entra; o foco vai para a nova pergunta.
   Exceção: no número de pessoas do small group, a escolha mostra o desconto e a pessoa avança em "Continuar".
3. A barra de progresso mostra a etapa atual (vermelho) e as concluídas (traço branco, clicáveis para voltar).
4. Resultado "Sua experiência": escolhas em sequência, desconto (small group), "Valor a definir" e o CTA "Quero começar".

## 7. Método 01 — Planilhas

- 02 Formato — "Como você quer ser acompanhado?": **Planilha geral** ("Uma estrutura organizada para sua rotina
  de treino.") / **Planilha personalizada** ("Um programa estruturado individualmente para você.").
- 03 Treino — "Escolha seu treinamento": Musculação / Cross training / Híbrida (musculação + cross training).
- 04 Plano — "Por quanto tempo?": 1 mês / 4 meses / 8 meses / 12 meses.
- 05 Resultado — Método, Acompanhamento, Treinamento, Duração + "Valor a definir".

Todos os textos acima vêm do pedido do usuário. A auditoria levantou a dúvida sobre a origem deles; o pedido
foi conferido.

## 8. Método 02 — Personal presencial

- 02 Formato — "Como você quer treinar?": **Individual** ("Atendimento exclusivo.") / **Small group**
  ("Máximo de 4 pessoas.").
  - Small group → "Quantas pessoas?": 02 (20% OFF), 03 (25% OFF), 04 (30% OFF). Ao escolher, o desconto do
    cartão ganha destaque, uma linha contextual aparece ("3 pessoas · 25% de desconto", anunciada a leitores
    de tela) e o botão "Continuar" leva adiante.
- 03 Treino — "Frequência": 2x / 3x por semana; "Tipo de treino": Musculação / Cross training / Híbrido.
- 04 Plano — "Onde você vai treinar?": Box Khoury / Outro box / academia.
- 05 Resultado — Personal presencial · Small group · 3 pessoas · Híbrido · 3x por semana · Box Khoury,
  "25% DE DESCONTO", "Valor a definir". Com outro local, aparece a nota "Em outro box ou academia, o valor
  depende da localização.".
- O cartão do Método 02 informa "As planilhas estão incluídas.", conforme o pedido ("As planilhas estão
  incluídas no Método 02").

## 9. Sistema de estados e navegação

- Estado: `selection` (respostas por pergunta), `screen` (pergunta atual ou resultado), `leaving` (saída em
  curso) e `navigated` (a primeira tela entra pelo reveal; as seguintes, pela animação de troca).
- "← Alterar escolha" volta uma pergunta. A escolha anterior aparece marcada, e o botão "Continuar" segue
  sem precisar escolher de novo.
- Trocar de método mantém guardadas as respostas do outro caminho (não reinicia tudo).
- A barra de progresso permite voltar a qualquer etapa concluída e alcançável (etapas 1–4; o resultado não é atalho).
- Durante uma troca, novos cliques são ignorados (evita escolhas duplas).
- CTA "Quero começar": usa a lógica existente de WhatsApp (`buildWhatsAppUrl`) com as escolhas na mensagem.
  Como o número de WhatsApp está pendente, hoje leva a `/#contato`, o mesmo comportamento dos demais CTAs.

## 10. Animações e microinterações

- Somente CSS + o `Reveal` (IntersectionObserver) existente; nenhuma biblioteca nova e nenhum listener de scroll.
- Entrada: itens com opacidade, desfoque → nítido, deslocamento e escala de 0,985, em sequência (140 ms entre itens).
- Troca de tela: a tela sai em 240 ms (opacidade, desfoque, leve recuo); a nova entra item a item (`pv-in`, 700 ms,
  70 ms entre itens). Escolha + saída somam 480 ms, dentro da janela de 500 ms após a interação, em que o
  deslocamento não conta como CLS. CLS medido: 0 (seção 14).
- Cartões: hover (borda e −2 px), escolhido (borda vermelha, fundo levemente avermelhado, escala 1,015,
  sombra vermelha difusa), não escolhidos recuam (título em cinza e escala 0,985, sem opacidade), marcador com check.
- Desconto do small group: o "OFF" do cartão escolhido entra de desfocado/espaçado para nítido, em vermelho.
- Sem bounce, neon, partículas ou animação infinita.
- `prefers-reduced-motion: reduce`: tudo visível e estático, troca imediata (verificado).

## 11. Responsividade

- Mobile: uma pergunta por vez, cartões em 1 coluna (durações e frequência em 2; pessoas em 3 a partir de
  360 px e em 1 abaixo disso). A barra de progresso mostra só traços e números, com a legenda "02 / 05 Formato";
  o rótulo da etapa acima da pergunta some no celular para não repetir a legenda.
- Desktop (lg): composição assimétrica. À esquerda (4/12), a pergunta, "Até aqui" (escolhas já feitas) e
  "Alterar escolha"; à direita (8/12), os cartões. O Método aparece em dois cartões grandes lado a lado; as
  durações, em 2×2.
- Altura mínima do painel no desktop (22rem) para reduzir saltos entre telas.

## 12. Acessibilidade

- Os cartões são `<button aria-pressed>` dentro de `role="group"` rotulado pela pergunta. Não são rádios:
  escolher já avança, e as setas de um grupo de rádios escolheriam sem querer.
- Barra de progresso: `<nav aria-label>` + `<ol>`, `aria-current="step"` na etapa atual. As etapas concluídas
  são botões com texto para leitor de tela ("concluída, voltar para esta etapa").
- O foco vai para a pergunta nova a cada troca (`tabIndex=-1`); na primeira tela a pergunta é `sr-only`.
- Foco visível (contorno global do projeto), verificado nos cartões e botões.
- Alvos: botões de navegação com 48 px de altura; passos da barra com 44 px (inclusive a 320 px); cartões maiores.
- Contraste medido no navegador (cartão não escolhido, sobre o fundo do cartão): rótulo vermelho 5,04:1;
  título cinza 9,61:1. Corrigido após a auditoria: antes, a opacidade 0,7 deixava o rótulo vermelho em
  ≈ 2,85:1 (abaixo do mínimo de 4,5:1).
- Nada depende só de hover.

## 13. Performance

- **Dependências:** nenhuma instalada, removida ou atualizada (`package.json` inalterado).
- Bundle: um componente cliente pequeno (estado local) + CSS.
- Imagem da seção: a mesma foto editorial que já existia.
- Sem listeners de scroll; o único IntersectionObserver é o do `Reveal` existente.
- Desfoque (`filter: blur`) só durante as transições curtas.
- CLS do configurador medido com `PerformanceObserver` (layout-shift sem interação recente): **0** em todas as
  larguras testadas. Antes da correção pós-auditoria, era 0,18–0,22 abaixo de 1024 px, causado pela espera
  extra da tela de pessoas.
- LCP e INP **não medidos** (sem Lighthouse ou dados de campo nesta etapa).

## 14. Testes realizados

**Unitários** (`npm run test`): 23 testes, 23 passaram. Os 12 novos, em `plan-builder.test.ts`, cobrem:
fluxo dos dois métodos, pergunta de pessoas só no small group, avançar/voltar, troca de método preservando
respostas, etapas concluídas e atalhos, descontos 20/25/30%, preço pendente, preço por localização, preço com
valores de exemplo e desconto, resumos e link do CTA com e sem WhatsApp.

**Navegador** (Chrome headless via CDP, build de produção em `next start -p 3210`), em 1920×1080, 1440×900,
1280×800, 1024×768, 768×1024, 430×932, 414×896, 390×844, 375×812 e 320×640, com toque emulado do tablet
para baixo:
- entrada da seção: começa escondida e entra em sequência (rótulo → título → descrição, medido a cada 150 ms);
- Método 01 completo (Planilha personalizada · Híbrida · 12 meses) → resultado com "Valor a definir";
- voltar preserva "12 meses" marcado; "Continuar" retorna ao resultado;
- atalho pela barra para a etapa 01 e troca para o Método 02;
- Small group: 02 → "2 pessoas · 20% de desconto", 04 → 30%, 03 → 25%, sem avançar sozinho; "Continuar" segue;
- Método 02 completo → resumo exato "Personal presencial / Small group · 3 pessoas / Híbrido / 3x por semana /
  Box Khoury", "25% DE DESCONTO", "Valor a definir", CTA "Quero começar → /#contato";
- Outro box / academia → nota de localização;
- Individual → pula a pergunta de pessoas;
- sem rolagem horizontal, nenhum elemento fora do palco, nenhum título cortado, nenhum texto vazando dos
  cartões, nenhum botão abaixo de 44 px;
- contraste do cartão não escolhido e CLS, como nas seções 12 e 13;
- teclado (1440): Tab chega ao cartão com foco visível, Enter escolhe e o foco vai para a nova pergunta,
  Espaço escolhe;
- movimento reduzido (390): conteúdo visível sem rolar, sem animação, troca em menos de 60 ms.
- Resultado final: **nenhuma falha**.
- Console: nenhum erro do configurador. Aparecem o 404 de `/favicon.ico` (já existente) e, em algumas rodadas,
  avisos de pré-carregamento não usado do pôster da abertura da hero (`khoury-background-poster.webp`),
  que esta etapa não tocou.

**Corrigido durante os testes:**
- título "Sua experiência" invadindo a coluna dos resultados no desktop;
- durações em 4 colunas quebrando "4 / meses";
- desconto "20% / OFF" quebrando no celular;
- nome da etapa repetido no celular;
- espaço vazio excessivo no painel;
- botão "Alterar escolha" no limite de 44 px.

Também se confirmou que um bloco que parecia invisível nas capturas era efeito da própria captura (o
redimensionamento reinicia animações CSS), não do site.

**Agentes utilizados:** `auditor` (revisão da etapa, somente leitura).
- **Veredito inicial:** reprovado.
- **Achados corrigidos:**
  - contraste do rótulo vermelho nos cartões não escolhidos (crítico);
  - estrutura deste relatório (crítico);
  - grupo de pessoas a 320 px e larguras não testadas (alto);
  - CLS da tela de pessoas (médio);
  - repetição da tipografia do `eyebrow` e raio `999px` (médio);
  - ramo sem uso em `screenForStage` (baixo);
  - alvos da barra a 320 px (baixo);
  - `aria-busy` desnecessário (baixo).
- **Achados não aplicáveis:** a suspeita de textos não fornecidos. O pedido do usuário contém todos eles,
  inclusive "OFF" e "Planos & experiências".
- **Achados registrados como pendência:** unidade e regra do preço; textos desatualizados fora da seção.
- **A auditoria não foi repetida depois das correções.** As correções foram verificadas pelos testes acima.

**Skills utilizadas:** nenhuma foi carregada formalmente nesta etapa. As regras de acessibilidade, mobile,
performance e conversão do CLAUDE.md foram aplicadas diretamente.

**Não verificado:**
- celular físico;
- Safari/iOS e Firefox;
- leitor de tela real (NVDA/VoiceOver);
- LCP e INP.

## 15. Resultado do build

`npm run build` (Next.js 16.3.6, Turbopack): compilado com sucesso, TypeScript sem erros, 7 páginas geradas.
`npx tsc --noEmit` e `npm run lint` sem erros. `npm run check:content` lista as 3 novas pendências de preço
(`site.ts:251, 254, 256`), além das já existentes. É o esperado.

## 16. Pendências

**Pedidas como pendência**
- **Preços ainda não inseridos**: planilhas (geral e personalizada × tipo × duração) e personal presencial
  (modalidade × frequência). A interface mostra "Valor a definir".
- **Cálculo por distância** para outro box/academia: não implementado (só o tipo e o ponto de extensão).
- **Integração com Maps/geocoding e campo de endereço**: não implementados.
- **CTA "Quero começar"**: depende do número de WhatsApp (pendente em `contact.whatsapp`); até lá leva a `#contato`.

**A confirmar antes de publicar preços**
- Se o desconto do small group incide sobre o valor individual, por pessoa ou no total (há uma suposição
  documentada no código).
- Unidade e periodicidade do preço (por mês, por pessoa etc.). Será preciso um rótulo de unidade no conteúdo,
  para não exibir só "R$ X" (CDC).

**Fora do escopo, desatualizado**
- O item do menu "Como treinar" (aponta para `#treinamento`).
- `finalCta.text` ("acompanhamento particular ou os programas de treino").
- `docs/planejamento.md` (descreve a seção antiga).
- A intenção `programs` em `contact.messages`, que a página não usa mais (continua no tipo e no teste de `cta.ts`).

**O que NÃO foi realizado**
- Preços, regra de distância, geocoding/endereço e número de WhatsApp: conforme pedido, ou por falta de dado real.
- Commit, push e deploy: não feitos, conforme pedido.
- Nenhuma outra seção foi alterada (Hero, Objetivos, Método Khoury, Antes e Depois, demais seções, menu e rodapé).
- Nova auditoria após as correções: não realizada.

## 17. Próximo passo recomendado

1. Receber do Coach os valores reais, a unidade/periodicidade e a regra de aplicação do desconto; preencher
   `plans.pricing` em `site.ts` (e um rótulo de unidade no conteúdo).
2. Configurar o número de WhatsApp para o CTA enviar as escolhas na mensagem.
3. Decidir se o menu e os textos desatualizados devem acompanhar o novo nome da seção.
4. Validar em celular físico (iOS e Android) e com leitor de tela; medir LCP/INP.
5. Definir a regra de preço por distância antes de qualquer integração com mapas.

## 18. Estado atual do projeto

- Site do Coach Khoury em Next.js 16.3.6 + React 19.3 + Tailwind 4, uma página (`/`) e a política de privacidade.
- A seção de planos (`#treinamento`) agora é o configurador em etapas, completo e testado, com todos os preços
  pendentes ("Valor a definir").
- Build, typecheck, lint e 23 testes unitários passando.
- O conteúdo ainda tem pendências reais listadas por `npm run check:content` (21 itens: WhatsApp, CREF, prova
  social, preços etc.). O site não deve ir para produção antes de resolvê-las.
- Sem commit, push ou deploy nesta etapa.
