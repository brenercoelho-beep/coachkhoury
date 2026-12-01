# Relatório da Etapa

## 1. Objetivo
Aplicar as alterações de texto pedidas pelo Coach Khoury no hero, na seção Objetivos, na seção de planos (simulador)
e na chamada final, sem mudar layout, cores, animações ou outras seções. Atualizar a meta description, verificar
(check, build, navegador em 1440/390/360 px) e fazer o commit "Textos novos pedidos pelo Coach", sem push.

## 2. Data
2026-12-01 (obtida com `date +%Y-%m-%d`, Bash).

## 3. O que foi realizado
- Antes de alterar, cada trecho foi localizado em `src/content/site.ts` e uma tabela ANTES → DEPOIS foi apresentada ao usuário.
- **Hero:** título "Coach Khoury" e slogan mantidos. Texto de apoio (`hero.lead`) trocado pelo texto novo. Novo campo
  `hero.quote` com a frase "Objetivo, certeiro e sem enrolação…", exibida em itálico, entre aspas, com filete
  vermelho (componente novo `Quote`). Botão secundário "PLANOS E VALORES" → "PLANOS E EXPERIÊNCIAS" (link `/#orcamento` mantido).
  Os respiros verticais do hero encolhem no mobile (`mt-6`/`mt-5`/`mt-8`; os valores de antes continuam a partir de `md`),
  para os botões continuarem na primeira tela.
- **Objetivos:** o título grande "É a saúde. A estética é uma consequência." saiu. "Objetivos" passou a ser o h2 da
  seção, com o mesmo visual de rótulo. Entraram o parágrafo de introdução do Coach (`intro`) e a citação "Não se engane!…" (`quote`).
  Textos novos dos cards 01 Saúde e 03 Estética. O card 02 Grupos especiais virou lista com 5 marcadores, dividida nos
  ";" originais, sem mudar nenhuma palavra nem a pontuação.
- **Planos:** título "Orçamento" → "Planos e experiências". Rótulo "Orçamento" logo abaixo do título, via
  `eyebrowPlacement: "below"`. Texto de abertura novo. O menu usa "Orçamento" (não usava "Planos e valores") e não foi alterado.
- **Chamada final:** título em 3 linhas (`titleLines`), com "OU" em `<em>` (itálico) na terceira. Texto novo em caixa
  normal (não foi colocado em caixa alta via CSS). Botão de WhatsApp mantido.
- **SEO:** `seo.description` atualizada (usava a ideia do texto antigo do hero).
- Primeiro teste no navegador: o título da chamada final quebrou feio em 1440 px (8 linhas, com quebras "USE-/A" e
  "USE-/O" no hífen). Correção: o título passou do token `text-title` para `text-hero` (o mesmo do slogan do hero) e
  ganhou `mt-3` entre as 3 frases. Palavras com hífen ficam inteiras (`whitespace-nowrap`) e há um respiro de 0,08em depois do "OU".
- Commit `d4a98ae` "Textos novos pedidos pelo Coach" (8 arquivos), **sem push**.

## 4. Arquivos e pastas criados
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\ui\Quote.tsx`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\docs\relatorios\28-textos-novos-do-coach.md` (este relatório)
- Fora do projeto (temporário): script de teste `e2e-textos.mjs` e capturas no scratchpad da sessão.

## 5. Arquivos modificados
- `src/content/site.ts`: textos do hero, objetivos, planos, chamada final e meta description.
- `src/content/types.ts`: `HeroContent.quote`; `SectionIntro.quote` e `eyebrowPlacement`; `ObjectiveItem.description: string | string[]`;
  `ObjectivesContent.title` opcional; `FinalCtaContent.titleLines` com o tipo `TitleSegment` (no lugar de `title`).
- `src/components/ui/SectionHeader.tsx`: título opcional (sem título, o rótulo vira o h2), rótulo acima ou abaixo e citação opcional.
- `src/components/sections/Hero.tsx`: citação e respiros menores no mobile.
- `src/components/sections/Objectives.tsx`: passa `quote`; descrição em lista quando for um array.
- `src/components/sections/Plans.tsx`: passa `eyebrowPlacement`; comentário atualizado.
- `src/components/sections/FinalCta.tsx`: título em linhas com itálico, `text-hero` e sem quebra no hífen.

## 6. Arquivos removidos
Nenhum arquivo foi removido.

## 7. Agentes utilizados
Nenhum agente especializado foi utilizado (tarefa de texto pontual, resolvida na sessão principal).

## 8. Skills utilizadas
- `relatorio-etapa` (este relatório).

## 9. Dependências
Nenhuma dependência foi instalada, atualizada ou removida nesta etapa.

## 10. Verificações e testes
- `npm run check` (typecheck + lint + testes): ok, sem erros nem avisos, **115/115 testes**. Rodado após cada rodada de ajustes.
- `npm run check:content`: "Nenhum conteúdo pendente encontrado."
- `npm run build`: ok (export estático, 9 rotas).
- HTML gerado (`out/index.html`): a meta description nova está presente e os links `/#orcamento` foram mantidos.
- **Chrome headless (CDP) sobre `out/`, em 1440, 390 e 360 px**, com `prefers-reduced-motion: reduce`:
  - rolagem horizontal: 0 nas três larguras;
  - hero:
    - a 360 px (viewport 740 px), do topo do título até o fim do 2º botão são 611 px;
    - pela captura, os dois botões aparecem inteiros na primeira tela do conteúdo, abaixo do menu fixo;
    - o mesmo vale a 390 px e a 1440 px;
  - objetivos:
    - h2 = "Objetivos";
    - altura dos cards (1440 px): 283 / 549 / 231 px; o 02 é mais alto por ser uma lista, mas fica legível e alinhado
      na grade, sem quebra feia;
  - planos:
    - ordem confirmada no DOM: h2 "Planos e experiências", depois o rótulo "Orçamento", depois o texto de abertura;
  - chamada final:
    - "OU" com `font-style: italic`;
    - depois da correção, cada frase ocupa no máximo 2 linhas a 1440 px e até 3 linhas a 360 px;
    - nenhuma quebra no hífen.
  - Inspeção visual das capturas: hero (360, 390, 1440), objetivos (360, 1440), cabeçalho de planos (390, 1440) e chamada final (360, 1440).
- **Não verificado:** Safari/iOS e Android reais; leitor de tela real; a animação de entrada do hero sem movimento
  reduzido (as capturas usaram movimento reduzido); site publicado (sem push nem deploy).

## 11. Problemas encontrados
- Título da chamada final quebrado em 8 linhas, com quebra no hífen, a 1440 px. Corrigido (ver seção 3).
- Pontos de conteúdo para o Coach ou o responsável confirmar (aplicados como pedidos, sem alteração):
  - "Reabilitação ortopédica e cardíaca" e "tirando o aluno da dor": linguagem próxima de resultado terapêutico. O
    texto de 2026-11-06 tinha sido ajustado para evitar isso (CLAUDE.md, seção 13). Vale o profissional confirmar que
    está dentro da sua atribuição e das normas CONFEF/CREF.
  - "Não existe essa tal de MOTIVAÇÃO!" e trechos em caixa alta vêm do próprio Coach e foram mantidos.

## 12. Decisões técnicas
- **Citação como componente (`Quote`)**: o mesmo estilo no hero e em Objetivos, como pedido. Usa `<p>` com aspas
  tipográficas, e não `<blockquote>`, porque é a fala do próprio Coach e não uma citação de terceiros.
- **Objetivos sem título grande**: o h2 continua existindo, agora com o texto "Objetivos", para manter a hierarquia de títulos
  (WCAG). Um parágrafo longo no h2 seria pior.
- **Rótulo abaixo do título (planos)**: feito com uma opção de conteúdo (`eyebrowPlacement`), sem mudar as outras seções.
- **Card 02 em lista**: o texto corrido ficava desproporcional; a lista usa as palavras e os ";" exatos.
- **Título da chamada final em caixa alta no código**: segue o padrão do slogan do hero. O texto corrido ficou em
  caixa normal, sem caixa alta via CSS, por legibilidade (CLAUDE.md, seção 17).
- **`text-hero` na chamada final**: token já existente; com `text-title` as frases longas viravam 8 linhas.

## 13. O que NÃO foi realizado
- Push e deploy (não pedidos).
- Caixa alta via CSS no texto da chamada final (opcional no pedido; não aplicada).
- Auditoria pelo agente `auditor` (não pedida para esta alteração de texto).
- Commit deste relatório. Ele foi criado depois do commit `d4a98ae`, como pedido, e fica fora de commit.

## 14. Pendências
- Coach ou responsável confirmar a redação de saúde citada na seção 11.
- Publicar (push + deploy no Cloudflare Pages) quando o usuário pedir.
- Commitar este relatório junto com a próxima alteração.

## 15. Próxima etapa
Revisão dos textos pelo Coach no site publicado em pré-visualização e, aprovado, push + deploy. Não executar automaticamente.

## 16. Estado atual do projeto
Site estático (Next.js 16, export para `out/`, Cloudflare Pages) com os textos novos do Coach no hero, nos objetivos,
nos planos e na chamada final, e com a meta description atualizada. Check (115 testes), check:content e build passam.
Os testes no Chrome headless a 1440, 390 e 360 px não encontraram rolagem horizontal nem quebra feia depois da correção da chamada final.
Commit `d4a98ae` em `main`, sem push; ainda não publicado. Este relatório não está em commit.
