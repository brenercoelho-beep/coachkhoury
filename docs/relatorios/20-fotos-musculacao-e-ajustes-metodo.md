# Relatório da Etapa

## 1. Objetivo

Etapa declarada pelo usuário: "Ajustes finais de imagens e conteúdo — Coach Khoury".
1. Card **Orçamento** com a foto `khoury-musculacao-01`.
2. Card **Ferramentas** com as fotos `khoury-musculacao-02` e `khoury-musculacao-03`.
3. Card **Método Khoury** com a foto `khoury-musculacao-03` e sem o slogan "Sem enrolação. Método direto. Resultado de
   verdade.".
4. Verificar as mudanças, rodar lint, typecheck, testes e build, e registrar este relatório.

## 2. Data

2026-10-09 (comando `date +%Y-%m-%d`, Bash).

## 3. O que foi realizado

### Inspeção antes de editar
- `public/media/khoury/images/`: as fotos novas existem como **`khoury-musculacao-01.jpeg`, `-02.jpeg` e `-03.jpeg`**
  (JPEG progressivo, 1066 × 1600 px). Não existem como `.webp`, ao contrário do que o pedido citava.
- `site.ts` antes da mudança:
  - o Orçamento ainda usava `khoury-performance-bw.webp`, ou seja, a foto 01 **não estava aplicada**;
  - o Método usava `khoury-training-02.webp`;
  - Ferramentas não tinha fotos.
- As três fotos foram abertas e vistas:
  - **01:** rosca no cabo, câmera baixa, camiseta marrom, rosto em cerca de 25% da altura;
  - **02:** puxada alta de costas, "COACH KHOURY" na camiseta;
  - **03:** rosca com barra W em plano fechado, #TEAMKHOURY, rosto entre 15% e 25% da altura.

  As três têm a marca d'água "NINJA.FOTOGRAFO" no canto inferior direito.
- Componentes inspecionados: `Tools.tsx` (cabeçalho em 7 + 5 colunas, lista de 6 itens em 2 colunas, tema claro),
  `Method.tsx`, `Objectives.tsx`, `EditorialPhoto.tsx` e o CSS "Fotos editoriais" de `globals.css`.

### Alterações
- **Orçamento:** `plans.photo` passou a usar `khoury-musculacao-01.jpeg` (1066 × 1600), com recorte `40% 22%` no
  celular e `40% 28%` no desktop. Nada mais foi alterado na seção: simulador, preços, textos e animações continuam iguais.
- **Método Khoury:**
  - `method.photo` passou a usar `khoury-musculacao-03.jpeg`, com recorte `45% 14%` / `45% 22%`;
  - o manifesto saiu do conteúdo (`site.ts`), do tipo (`MethodContent.manifesto`) e do componente (`Method.tsx`, bloco
    `<p className="font-display text-title">`);
  - nenhum outro slogan entrou no lugar; o espaço até as etapas passou a `mt-14 md:mt-20`;
  - etapas, abas, animações, teclado e CREF foram preservados.
- **Ferramentas:**
  - novo campo opcional `tools.photos` (`{ main, detail }`, no formato `SectionPhoto`);
  - díptico entre o cabeçalho e a lista (`ToolsPhoto` em `Tools.tsx`, CSS "Díptico de Ferramentas" em `globals.css`):
    - foto principal **02** e foto de detalhe **03**, alinhadas pela base;
    - **celular:** duas fotos em retrato 3:4 lado a lado (7/12 e 5/12 da largura);
    - **≥ 768 px:** principal em 16:10 (8/12) e detalhe quadrado (4/12);
    - fotos decorativas (`alt=""`), mesma entrada com zoom das fotos editoriais (desligada com movimento reduzido),
      `aspect-ratio` definido (sem CLS);
  - textos, status, links e lista das ferramentas foram preservados.
- **Docs:**
  - `docs/fotos.md` reescrito com o acervo real e o uso de cada foto;
  - `docs/planejamento.md`: mapa de seções registra a remoção do manifesto; "fotos de musculação" saiu do conteúdo
    faltante.

### Auditoria
- Agente `auditor` (só leitura): **aprovado com ressalvas**, sem nada bloqueante.

## 4. Arquivos e pastas criados

- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\docs\relatorios\20-fotos-musculacao-e-ajustes-metodo.md`
  (este relatório).

As fotos `khoury-musculacao-01/02/03.jpeg` já estavam na pasta; não foram criadas nesta etapa.

## 5. Arquivos modificados

- `src/content/site.ts`: fotos do Orçamento e do Método, `tools.photos`, manifesto removido.
- `src/content/types.ts`: removido `MethodContent.manifesto`; adicionado `ToolsContent.photos?`.
- `src/components/sections/Method.tsx`: removido o bloco do manifesto.
- `src/components/sections/Tools.tsx`: díptico de fotos (`ToolsPhoto`).
- `src/app/globals.css`: seção "Díptico de Ferramentas".
- `docs/fotos.md`, `docs/planejamento.md`.
- Artefatos gerados pelo build: `.next/` e `tsconfig.tsbuildinfo`.

## 6. Arquivos removidos

Nenhum arquivo foi removido. As fotos `khoury-training-02.webp` e `khoury-performance-bw.webp` continuam na pasta,
como reserva, sem uso no site.

## 7. Agentes utilizados

- `auditor`: revisão da etapa, só leitura. Veredito: aprovado com ressalvas (ver seção 11).

## 8. Skills utilizadas

- `relatorio-etapa`: modelo deste relatório.

## 9. Dependências

Nenhuma dependência foi instalada, atualizada ou removida nesta etapa.

## 10. Verificações e testes

| Verificação | Resultado |
|---|---|
| `npm run typecheck` | passou |
| `npm run lint` | passou, sem avisos |
| `npm test` | 107 testes, 107 aprovados, 0 falhas |
| `npm run build` | passou (11 páginas/rotas geradas) |
| Busca do slogan em `src` (`manifesto`, "Sem enrolação", "Método direto", "Resultado de verdade") | nenhuma ocorrência no Método. A única ocorrência restante é o título do Contato ("Sem enrolação: o próximo passo é uma conversa."), fora do Método e fora do pedido. |

Navegador: Chrome headless via CDP, `next start` com o build final, larguras 1440, 768, 390 e 320 px.

**Foto usada em cada seção** (arquivo efetivamente carregado, `naturalWidth > 0`, nas 4 larguras):

| Seção | Foto |
|---|---|
| Orçamento | `khoury-musculacao-01.jpeg` |
| Ferramentas | `khoury-musculacao-02.jpeg` (principal) e `khoury-musculacao-03.jpeg` (detalhe) |
| Método | `khoury-musculacao-03.jpeg` |

**Tamanhos medidos**

| Largura | Ferramentas, principal | Ferramentas, detalhe | Orçamento / Método |
|---|---|---|---|
| 320 | 158×210 | 109×146 | faixa de 320×400 |
| 390 | 197×262 | 137×183 | faixa de 390×488 |
| 768 | 464×290 | 222×222 | — |
| 1440 | 826×516 | 403×403 | coluna de 605 px |

- **Método:** texto sem o manifesto nas 4 larguras; 5 abas; CREF presente.
- **Ferramentas:** 6 itens preservados.
- **Rolagem horizontal:** nenhuma (`scrollWidth` igual à largura nas 4 larguras).
- **Enquadramento** conferido nas capturas (1440: Ferramentas, Método e Orçamento; 768: Ferramentas;
  390: Ferramentas e Método; 320: Orçamento): rosto e corpo no quadro, sem corte da cabeça.
- **Imagens quebradas:** nenhuma.
  - A checagem automática marcou o logo SVG como "não carregado". Uma checagem dedicada mostrou que eram as cópias
    lazy do menu mobile fechado e do rodapé fora da tela.
  - Comportamento esperado e anterior a esta etapa.
- **Console:** só o `favicon.ico` 404, que já existia.

**Não verificado:**
- larguras 375, 414, 1024 e 1280 px;
- aparelhos reais;
- Lighthouse/Core Web Vitals;
- nitidez em telas 2x da foto principal de Ferramentas no desktop: o arquivo tem 1066 px de largura e a foto aparece
  com cerca de 826 px de CSS, então pode ficar levemente suave em telas de alta densidade.

## 11. Problemas encontrados

- **Pedido × arquivos reais:**
  - as fotos são `.jpeg`, não `.webp`. Foram referenciadas pelo nome real; o `next/image` entrega WebP/AVIF ao
    navegador;
  - o pedido dizia "manter" a foto 01 no Orçamento, mas ela **não estava aplicada**; foi aplicada nesta etapa.
- **Correção de registro (auditoria):**
  - o relatório 19 cita os nomes **sugeridos** `khoury-musculacao-0X.webp`, nas seções 7 e 16 e no resumo de fotos;
  - os arquivos entregues depois são `.jpeg`;
  - o relatório 19 não foi alterado (regra de não sobrescrever) e a correção fica registrada aqui.
- **Marca d'água do fotógrafo:** com os recortes atuais, ela pode ficar fora do quadro. Se o crédito precisar
  aparecer, combinar com o cliente onde exibi-lo.
- **Ressalvas do auditor** (sugestões, sem correção obrigatória):
  - a foto 03 se repete no Método e em Ferramentas, por pedido do cliente; vale confirmar visualmente se a repetição
    agrada;
  - `ToolsPhoto` repete cerca de 6 linhas de `EditorialPhoto`; extrair um componente comum se surgir um terceiro uso.

## 12. Decisões técnicas

- **Usar os `.jpeg` sem converter:**
  - converter exigiria uma ferramenta de imagem fora do fluxo e criaria novos arquivos;
  - o `next/image` já otimiza o formato e o tamanho;
  - as dimensões reais (1066 × 1600) foram declaradas no conteúdo.
- **Díptico em vez de foto de fundo em Ferramentas:**
  - a seção é clara e com uma lista em grade, então uma foto de fundo lateral (como nas outras seções) brigaria com
    a lista;
  - o díptico entre o cabeçalho e a lista dá ritmo sem criar seção nova e sem mexer em textos e itens;
  - fotos de tamanhos diferentes, alinhadas pela base, evitam o "grid de cards" genérico.
- **Recortes:** 16:10 para a 02 no desktop (mantém cabeça, barra e "COACH KHOURY" visíveis) e quadrado para a 03
  (rosto e tronco).
- **Remoção do manifesto do modelo** (`types.ts`), não só da tela: evita campo sem uso (código morto).

## 13. O que NÃO foi realizado

- Conversão das fotos para WebP.
- Alteração do título do Contato ("Sem enrolação: o próximo passo é uma conversa."): está fora do Método e fora do
  pedido.
- Remoção das fotos de Cross Training que deixaram de ser usadas.
- Commit, push e deploy (não há git; não solicitados).

## 14. Pendências

- Confirmar com o cliente se a repetição da foto 03 (Método e Ferramentas) ficou boa visualmente e se o crédito do
  fotógrafo precisa aparecer.
- Fotos em resolução maior (≥ 1600 px de largura), se houver, para mais nitidez em telas 2x.
- Pendências anteriores continuam: PDF da planilha, armazenamento de contatos, conteúdo da planilha, dados legais,
  favicon e testes em aparelhos reais (ver relatório 19).

## 15. Próxima etapa

Revisão visual pelo cliente das seções Orçamento, Método e Ferramentas. Depois disso, seguir as pendências do
relatório 19 (PDF e armazenamento de contatos). Não foi executada automaticamente.

## 16. Estado atual do projeto

- **Fotos por seção:**
  - Orçamento: musculação 01;
  - Método: musculação 03;
  - Ferramentas: díptico com musculação 02 e 03;
  - Objetivos e Contato: fotos de Cross Training (`khoury-training-01.webp`, `khoury-coach.webp`).
- **Método:** sem o manifesto, com as cinco etapas interativas e o CREF.
- **Verificações:** typecheck, lint, 107 testes e build passando; verificação em navegador em 320/390/768/1440.
- **Material gratuito:** segue "em preparação" (sem PDF) e sem armazenamento de contatos.
- **Auditoria:** aprovada com ressalvas (sugestões).
- Google desligado e preservado. Sem commit, push ou deploy.
