# Relatório da Etapa

## 1. Objetivo
Aplicar, antes do deploy, os ajustes pedidos pelo usuário a partir da auditoria do relatório 25:
1. Contraste do rótulo "Em breve".
2. Página 404 em pt-BR, com título e robots corretos.
3. Tipo de treino na mensagem do WhatsApp do simulador.
4. Texto de saúde em "Grupos especiais".
5. Política de privacidade: e-mail como link, dados lidos de `site.legal` e aviso sobre a mensagem pré-preenchida.
6. Limpeza menor:
   - código do Google em `lib/places.ts`;
   - CSS e comentário do antigo `LeadForm`;
   - textos do antigo formulário de e-mail;
   - metadados C2PA do SVG;
   - pasta vazia `material-gratuito/`;
   - `docs/fotos.md`.
7. `check`, `build`, teste no navegador, commit "Ajustes da auditoria" e este relatório.

## 2. Data
2026-11-06, obtida com `date +%Y-%m-%d` (Bash).

## 3. O que foi realizado
1. **Contraste do "Em breve"** (`src/components/sections/LeadMagnet.tsx`):
   - o texto passou de vermelho (`text-accent-text`, 4,48:1 sobre `#171717`) para `text-fg`, branco, com 17,93:1
     medido no navegador;
   - o ponto pulsante continua vermelho: é elemento gráfico decorativo, e 4,48:1 está acima do mínimo de 3:1.
2. **Página 404** (`src/app/not-found.tsx`, novo):
   - visual do site: tema escuro, rótulo "Erro 404", h1 "Página não encontrada", texto "O endereço que você abriu não
     existe ou mudou de lugar." e botão "Voltar ao início" (`ButtonLink`, para `/`);
   - os textos ficam em `site.notFound` (tipo `NotFoundContent`);
   - metadata própria: título "Página não encontrada | Coach Khoury", sem canonical, sem Open Graph/Twitter de página
     e `robots: null`. Assim fica só o `noindex` que o Next injeta na 404.
   - Resultado no HTML: **1 título** e **1 robots (`noindex`)**. Antes, eram 2 títulos e 2 robots conflitantes.
3. **Mensagem do simulador:**
   - a linha "• Treino: …" entra logo depois de "• Plano", tanto em `buildBaseQuoteMessage` (modo atual) quanto em
     `buildConsultMessage` (modo com cálculo automático, para manter a mesma ordem);
   - novo rótulo `baseQuote.labels.training`;
   - testes e o exemplo de `docs/localizacao.md` foram atualizados.
4. **Texto de saúde** (`site.ts`, "Grupos especiais"):
   - antes: "Reabilitação ortopédica, reabilitação cardíaca, gestantes, idosos e pessoas que buscam uma recuperação mais
     rápida de suas lesões, com segurança e sem colocar a saúde em risco."
   - depois: "Reabilitação ortopédica, treino seguro para quem tem restrições cardíacas, com liberação médica,
     gestantes, idosos e treino adaptado para quem está voltando de lesão, com segurança e sem colocar a saúde em
     risco."
   - Um comentário no código registra que o texto ainda deve ser confirmado com o Coach. O pedido trazia
     "[ajustar conforme o Coach decidir]"; essa marcação não foi para a página.
5. **Política de privacidade:**
   - `src/content/privacy.ts` passou a ler nome, CREF e e-mail de `site.legal` (função `withLegal`). Se algum desses
     dados ficar pendente, o parágrafo vira o bloco de pendência. O nome de atendimento vem de `site.brand.name`.
   - O e-mail aparece como link `mailto:` nas 3 ocorrências. O marcador `{email}` é trocado na página
     (`politica-de-privacidade/page.tsx`, componente `Paragraph`).
   - Novo trecho em "Com quem compartilhamos":

     > WhatsApp (Meta): é o nosso canal de atendimento. Ao tocar num botão do site que abre o WhatsApp, a mensagem
     > pré-preenchida já é carregada no app do WhatsApp antes do envio: você pode revisar, editar ou desistir. O que
     > você enviar segue os termos e a política de privacidade do WhatsApp.
6. **Limpeza:**
   - `src/lib/places.ts` ficou só com `normalizeQuery`, `QUERY_MIN`/`QUERY_MAX` e `formatDistance`.
     - Saíram `isPlacesEnabled`, `normalizeAddress`, `isPlaceId`, `isSessionToken`, `parseAutocompleteResponse`,
       `parseRouteResponse`, `MAX_PATH_POINTS`, `PlacesErrorCode`, `PlaceSuggestion` e `RouteResult`.
     - `places.test.ts` foi reduzido aos testes das funções que ficaram.
   - `globals.css`: removida a regra morta `.lead-preparing`; o comentário que citava `LeadForm.tsx` agora cita
     `LeadMagnet.tsx`.
   - `site.ts` e `types.ts`: removidos `purposeNotice`, `marketingConsentLabel`, o `submitLabel` antigo e o bloco
     `labels` do antigo formulário de e-mail (preparingTitle, successNotStored, marketingRecorded, rateLimited etc.),
     que nenhum componente lia.
   - SVG da logo: o bloco `<metadata>` C2PA e o `xmlns:c2pa` foram removidos, e o arquivo foi de 78.534 para 70.760
     bytes. A renderização antes/depois foi comparada lado a lado no Chrome, sem diferença visível.
   - Removida a pasta vazia `public/material-gratuito/`.
   - `docs/fotos.md`: avisa que, com `images.unoptimized`, não há conversão automática e a foto nova deve entrar já
     leve; as duas fotos de reserva saíram da tabela, com indicação de onde estão no backup.

## 4. Arquivos e pastas criados
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\app\not-found.tsx`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\docs\relatorios\26-ajustes-da-auditoria.md` (este relatório)

## 5. Arquivos modificados
- `src/components/sections/LeadMagnet.tsx`
- `src/app/globals.css`
- `src/app/politica-de-privacidade/page.tsx`
- `src/content/site.ts`
- `src/content/types.ts`
- `src/content/privacy.ts`
- `src/lib/plan-builder.ts`
- `src/lib/plan-builder.test.ts`
- `src/lib/places.ts`
- `src/lib/places.test.ts`
- `public/brand/logo-coach-khoury-halteres-vermelhos.svg`
- `docs/localizacao.md`
- `docs/fotos.md`

## 6. Arquivos removidos
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\public\material-gratuito\`: pasta vazia, nunca
  versionada.

Também foi removido o código morto citado na seção 3. A versão anterior continua no histórico do Git (commit
`ed51256`).

## 7. Agentes utilizados
Nenhum agente especializado foi utilizado nesta etapa. Ela aplica os achados da auditoria do relatório 25.

## 8. Skills utilizadas
`relatorio-etapa` (este relatório).

## 9. Dependências
Nenhuma dependência foi instalada, atualizada ou removida nesta etapa.

## 10. Verificações e testes
- **`npm run check`:** 109 testes, 109 aprovados, 0 falhas.
  - Antes eram 116: saíram 7 testes das funções do Google removidas de `places.ts`.
  - Durante a etapa, 2 testes falharam e foram corrigidos (seção 11).
- **`npm run build`:** passou, com 11 rotas estáticas.
- **`out/`:** 72 arquivos, 83.119.938 bytes (cerca de 80 MB), nenhum acima de 25 MB.
- **`npm run check:content`:** 1 item, `[CONTEÚDO DA PLANILHA DE 14 DIAS …]`, que não aparece na página.
- **Navegador** (Chrome headless sobre `out/`, 1440 e 390 px):
  - **404** (`/pagina-que-nao-existe`):
    - 1 título ("Página não encontrada | Coach Khoury");
    - 1 robots (`noindex`);
    - sem canonical;
    - 1 h1;
    - botão "Voltar ao início → /";
    - `lang="pt-BR"`;
    - sem rolagem horizontal.
  - **"Em breve":** branco sobre `rgb(23,23,23)`, contraste 17,93:1.
  - **"Grupos especiais":** texto novo exibido.
  - **Simulador** (Cross training, 2x, "Não encontrei" → "Academia Teste"):
    ```
    Olá, Coach Khoury! Fiz a simulação no site e quero um orçamento.
    • Plano: Personal presencial
    • Treino: Cross training
    • Modalidade: Individual
    • Frequência semanal: 2x por semana
    • Academia: Academia Teste
    • Valor-base: R$ 900/mês (sem o adicional de deslocamento)
    Pode calcular o adicional de deslocamento para essa academia?
    ```
  - **Política:**
    - 3 links `mailto:khoury.personal@gmail.com`;
    - nome, CREF e "Coach Khoury" lidos da configuração;
    - trecho novo do WhatsApp presente;
    - nenhum `{email}` sobrando;
    - sem rolagem horizontal em 390 px.
  - **Console:** nenhum erro ou aviso.
- **Não verificado:**
  - celular real;
  - deploy no Cloudflare, inclusive se a 404 sai com status HTTP 404;
  - leitor de tela;
  - revisão jurídica do texto da política e do texto de saúde.

## 11. Problemas encontrados
- **Robots duplicado na 404:** a primeira versão usava `robots: { index: false }` e gerava dois robots, o meu e o do
  Next. Com `robots: null` ficou só o do Next.
- **Teste errado ao incluir o "Treino":** minha substituição atingiu o teste da mensagem "sob consulta" (modo
  automático) em vez do teste do modo atual, e houve 2 falhas. Corrigi os dois testes e alinhei a ordem
  (Plano → Treino) também em `buildConsultMessage`.
- **Comparação do SVG:** a comparação automática pixel a pixel deu diferença por causa do arredondamento do recorte
  (altura fracionária). A conferência foi visual, lado a lado, sem diferença.

## 12. Decisões técnicas
- **"Em breve" em branco:** em vez de criar um vermelho mais claro (cor fora da paleta oficial), o texto ficou
  branco e o ponto vermelho manteve a marca.
- **404 com `not-found.tsx`:** usa o layout do site (cabeçalho e rodapé). Não foi preciso o `global-not-found`
  experimental.
- **Política lendo `site.legal`:** os dados do responsável têm uma única fonte. O e-mail vira link na página por um
  marcador, sem misturar JSX no conteúdo.
- **Treino nas duas mensagens:** o pedido valia para a mensagem do simulador; apliquei a mesma ordem à mensagem do
  modo automático (desligado), para quando ele for ligado.
- **`route-geometry.ts` mantido:** `decodePolyline`/`limitPath` agora só são usados pelos próprios testes. Ficaram
  porque o pedido citava só `lib/places.ts`.

## 13. O que NÃO foi realizado
- Itens menores da auditoria 25 que não foram pedidos agora:
  - Open Graph próprio da página da política;
  - JSON-LD;
  - confirmação do HSTS com `includeSubDomains`;
  - `out/downloads/.gitkeep` publicado;
  - funções sem uso em `route-geometry.ts`;
  - observação sobre o tom de "o tão desejado shape" e do slogan em caixa alta.
- Push e deploy (não pedidos).

## 14. Pendências
- **Texto "Grupos especiais":** a confirmar com o Coach.
- **Planilha de 14 dias:** placeholder restante, não visível, `leadMagnet.bullets` (conteúdo da planilha), junto com
  o PDF.
- **Revisão jurídica** da política.
- **Publicação no Cloudflare Pages:**
  - Framework preset None;
  - `npm run build`;
  - saída `out`;
  - `NODE_VERSION=22`;
  - domínio coachkhoury.com.
- **Teste em celular real** após publicar.

## 15. Próxima etapa
Publicar no Cloudflare Pages e testar no celular real (404, simulador, formulário do material gratuito, vídeos). Não
executado automaticamente.

## 16. Estado atual do projeto
- **Site:** estático, Next.js 16.3.6 com `output: "export"`; `npm run build` gera `out/` com 72 arquivos e cerca de
  80 MB, nenhum acima de 25 MB.
- **Testes:** `npm run check` passa com 109 testes.
- **Indexação:** ligada.
- **Páginas:** 404 própria em pt-BR; política com dados lidos de `site.legal` e e-mail clicável.
- **Simulador:** sem cálculo de distância e com o tipo de treino na mensagem.
- **Acessibilidade:** sem o problema de contraste apontado pela auditoria.
- **Código:** sem o código morto do Google e do antigo formulário de e-mail.
- **Git:** commit "Ajustes da auditoria" na branch `main`, com este relatório. Sem push e sem deploy.
