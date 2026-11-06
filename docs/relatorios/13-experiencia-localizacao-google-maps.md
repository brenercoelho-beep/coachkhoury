# 13 — Experiência de localização + cálculo de distância + WhatsApp inteligente

**Data:** 2026-10-07 (obtida do sistema com `date +%Y-%m-%d`).

> **Resumo do que foi e do que não foi testado**
> - **Integração real com o Google: NÃO testada.** O ambiente não tem `GOOGLE_MAPS_API_KEY` nem a localização
>   oficial do Box Khoury. A chamada ao Google foi implementada conforme a documentação oficial (conferida nesta
>   etapa) e testada com `fetch` simulado nos testes unitários.
> - **Testado de verdade, neste ambiente:**
>   - as rotas do site sem chave (403, 503, 405, 429, `no-store`);
>   - a interface sem chave (busca indisponível → local digitado → resultado → WhatsApp);
>   - a ausência de chave e de URLs do Google no bundle do navegador.
> - **Validado estruturalmente:** a interface com sugestões, cálculo, distância, troca de local e erros, usando
>   respostas simuladas **só no roteiro de teste** (o Chrome intercepta `/api/places/*`).
> - **Depende de dados do cliente:**
>   - distância: depende da localização oficial do Box Khoury;
>   - preço com deslocamento: depende da regra comercial por distância e das tabelas de preço;
>   - busca real: depende da chave do Google.

## 1. Objetivo

No fluxo **Método 02 — Personal presencial → Outro box / academia**, criar uma experiência premium para informar
o local do treino:
- buscar a academia ou o endereço com sugestões do Google;
- calcular a distância de deslocamento a partir do Box Khoury e exibi-la em destaque;
- preparar a regra comercial por distância;
- levar academia, endereço e distância ao resumo e à mensagem do WhatsApp.

Tudo isso sem inventar preço, origem ou dados, e sem expor a chave do Google.

## 2. Estado encontrado

- Configurador (relatórios 10–12):
  - fluxo e regras em `src/lib/plan-builder.ts`;
  - "Outro box / academia" levava direto ao resultado, com o preço pendente por localização;
  - `buildPlanMessage` já aceitava dados de local opcionais, mas a interface nunca os enviava.
- WhatsApp oficial centralizado em `site.contact.whatsapp`, com `buildWhatsAppUrl` e `planCtaHref`.
- `pricing.otherLocation` só como `pending`, sem estrutura de regra.
- **Não existe** endereço nem coordenada do Box Khoury em nenhum arquivo do projeto (busca em `src/content` e `docs`).
- Nenhuma rota de API, nenhuma variável do Google; `.env.example` só com `NEXT_PUBLIC_SITE_URL`.
- `next.config.ts` com cabeçalhos de segurança e CSP parcial (sem `connect-src`).

## 3. Arquivos analisados

`CLAUDE.md`; relatórios 10, 11 e 12; `src/lib/{plan-builder.ts, plan-builder.test.ts, whatsapp.ts, cta.ts, site-cta.ts}`;
`src/content/{site.ts, types.ts, privacy.ts, pending.ts}`; `src/components/plans/{PlanBuilder, PlanChoices, PlanResult, PlanProgress}.tsx`;
`src/components/sections/Plans.tsx`; `src/app/globals.css`; `.env.example`; `.gitignore`; `next.config.ts`;
`node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/route.md`.
Documentação oficial do Google, consultada nesta etapa: Places API (New) Autocomplete e Routes API `computeRoutes`.

## 4. Arquivos criados

- `src/lib/places.ts`: contrato navegador ↔ rotas, validação de entrada, leitura das respostas do Google e `formatDistance`.
- `src/lib/google-maps.ts`: chamadas ao Google (só servidor), com timeout e `fetch` injetável.
- `src/lib/api-guard.ts`: limite de taxa, mesma origem, corpo JSON ≤ 2 KB e respostas `no-store`.
- `src/app/api/places/autocomplete/route.ts` e `src/app/api/places/distance/route.ts`: rotas do servidor.
- `src/components/plans/PlacePicker.tsx`: a experiência "Onde vamos treinar?".
- `src/components/plans/DistanceReveal.tsx`: "Rota calculada" e a contagem da distância.
- `src/lib/places.test.ts`, `src/lib/google-maps.test.ts`, `src/lib/api-guard.test.ts`.
- `docs/google-maps.md`: APIs, variável, restrições da chave, proteções, origem, regra de preço e custo.
- `docs/relatorios/13-experiencia-localizacao-google-maps.md` (este relatório).

## 5. Arquivos modificados

- `src/lib/plan-builder.ts`:
  - `PlaceSelection` dentro de `PlanSelection`;
  - passo `place` (subetapa da etapa 04);
  - `calculateDistancePricing`;
  - `quotePrice` com o adicional de deslocamento;
  - `summaryRows` com Academia e Distância;
  - `buildPlanMessage` com Academia, Endereço, Distância e Investimento;
  - `formatDistance` agora vem de `places.ts`.
- `src/lib/plan-builder.test.ts`: reescrito para os 20 cenários pedidos.
- `src/content/types.ts`:
  - `DistancePricingRule`, `PlanOrigin`, `PlanLocationLabels` e `PlansContent.location`;
  - `pricing.otherLocation` → `pricing.distance`;
  - novos rótulos (`investment`, `academy`, `summaryLabels.academy/distance`).
- `src/content/site.ts`: bloco `plans.location` (origem pendente + textos), `pricing.distance` pendente e novos rótulos.
- `src/content/privacy.ts`: local informado no configurador e o Google (Maps Platform) como operador
  (correção da auditoria; texto a revisar pelo jurídico).
- `src/components/plans/PlanBuilder.tsx`: tela `place`, `confirmPlace`, "Alterar local" e nome da origem.
- `src/components/plans/PlanResult.tsx`: rótulo "Investimento" e botão "Alterar local".
- `src/app/globals.css`: bloco "Planos e valores: localização".
- `.env.example`: `GOOGLE_MAPS_API_KEY=` (vazia, com aviso).

## 6. Arquivos removidos

Nenhum.

## 7. Arquitetura da integração

```
PlacePicker (navegador) ──POST /api/places/autocomplete──▶ rota (servidor) ──▶ Places API (New) Autocomplete
                         ──POST /api/places/distance─────▶ rota (servidor) ──▶ Routes API computeRoutes (DRIVE)
                                                             │ origem: site.plans.location.origin (pendente)
                                                             │ chave:  process.env.GOOGLE_MAPS_API_KEY
plan-builder (puro): place → resumo, preço (calculateDistancePricing) e mensagem do WhatsApp
```

- **Sem script do Google na página:** sem Maps JavaScript API e sem mapa. A integração é "sob demanda" por
  natureza, porque a primeira chamada só acontece quando a pessoa digita na tela de localização.
- **Sem dependência nova.**
- **Distância de deslocamento** (`travelMode: DRIVE`), não linha reta.
- **Preço por distância:** `DistancePricingRule` aceita faixas (`tiers`) ou valor por km (`perKm`, com mínimo
  opcional). `calculateDistancePricing` é pura e testada. O adicional é somado uma vez ao valor do personal já
  com desconto; essa suposição está documentada para confirmar com o Coach.

## 8. Google Maps / Places / Routes

- **Autocomplete:** `POST https://places.googleapis.com/v1/places:autocomplete`.
  - Cabeçalhos `X-Goog-Api-Key` e `X-Goog-FieldMask` (`suggestions.placePrediction.placeId,text,structuredFormat`).
  - Corpo: `input`, `sessionToken`, `languageCode: pt-BR`, `includedRegionCodes: ["br"]` e `locationBias.circle`
    (50 km), este só quando a origem existir.
  - Até 5 sugestões, cada uma com nome principal e endereço secundário.
- **Rota:** `POST https://routes.googleapis.com/directions/v2:computeRoutes`.
  - Máscara de campos `routes.distanceMeters,routes.duration`.
  - Origem em `latLng`, destino por `placeId`, `DRIVE`, `METRIC`.
- **Erros:**
  - sem resposta ou timeout de 6 s → `upstream` (502);
  - HTTP não ok ou JSON inválido → `upstream`;
  - sem rota → `no-route` (404);
  - sem chave → `not-configured` (503);
  - sem origem → `origin-pending` (503).
- Nenhum formato foi validado contra o Google real (não há chave).

## 9. Segurança e variáveis de ambiente

- `GOOGLE_MAPS_API_KEY`: só no servidor, nunca com `NEXT_PUBLIC_`, nunca em `site.ts`, nos documentos ou nos
  relatórios. `.env.local` já é ignorado pelo git.
- **Verificado:** o bundle do navegador (`.next/static`) não contém a variável, as URLs do Google nem o cabeçalho da chave.
- **Rotas:**
  - só `POST`;
  - mesma origem (`Origin` = host e `Sec-Fetch-Site: same-origin` quando enviado);
  - corpo ≤ 2 KB (`content-length` e bytes);
  - busca de 3 a 120 caracteres; `placeId` e token validados;
  - limite por IP de 40 buscas e 15 rotas por minuto, com teto de 5.000 chaves;
  - `Cache-Control: no-store`;
  - nenhum log.
- A checagem de origem barra outros sites no navegador, não scripts. Por isso **cota diária e alerta de
  orçamento no Google Cloud são obrigatórios** antes de ativar a chave (`docs/google-maps.md` §3).
- Premissa de IP: a hospedagem define `x-real-ip`/`x-forwarded-for` (documentado).

## 10. Experiência cinematográfica

- Escolher "Outro box / academia" faz a tela atual sair (opacidade, desfoque, recuo) e a nova camada entrar
  item a item:
  - "PERSONAL PRESENCIAL / LOCALIZAÇÃO";
  - "Onde vamos treinar?" em tamanho de título;
  - o texto explicativo;
  - a busca.
- **Busca:** campo como uma linha só (que engrossa e acende em vermelho no foco), ícone discreto e sugestões
  num painel sóbrio, cada uma com nome, endereço e ícone de local.
- **Local escolhido:**
  - "LOCAL ENCONTRADO";
  - rota abstrata Origem ●───● Destino (vertical no celular, horizontal do tablet em diante);
  - "CALCULANDO SUA EXPERIÊNCIA" enquanto a linha se desenha uma vez;
  - "ROTA CALCULADA" e o número contando de 0 até o valor (1,1 s, easing suave);
  - "KM", a legenda e o tempo estimado de carro, quando o Google o devolve.
- Sem mapa, neon, partículas ou animação infinita.

## 11. Fluxo de localização

- **Subetapa da etapa 04 (Plano):** a barra continua com 5 etapas.
- **Sem chave, ou com a busca indisponível:** a pessoa segue com o local digitado ("Local informado"), sem distância.
- **Erro no cálculo:** "Não foi possível calcular a distância agora. Ela será confirmada no atendimento." A
  pessoa continua.
- **"Alterar local":** existe na camada da rota e no resultado. Volta à busca vazia e preserva método, formato,
  pessoas, treino e frequência. Um novo local recalcula a distância, e uma resposta antiga em andamento é descartada.
- **Voltar do resultado:** volta à localização já calculada. Trocar para Box Khoury faz academia e distância
  saírem do resumo e da mensagem.
- **Privacidade:** o local existe só no estado da página. Nada é guardado (sem storage, cookies, logs ou analytics).

## 12. Integração com cálculo de distância

`quotePrice`:
- outro box sem distância calculada, ou com a regra pendente → `pending` (`reason: location`);
- regra cadastrada e distância presente → valor do personal com desconto + `calculateDistancePricing`.

Hoje (regra e tabelas pendentes), o resumo mostra "Investimento — Valor a definir" e a nota "Em outro box ou
academia, o valor depende da localização."

## 13. Integração com WhatsApp

Reaproveita `site.contact.whatsapp`, `buildWhatsAppUrl` e `planCtaHref`, sem sistema paralelo. A mensagem é
montada por `buildPlanMessage` com o estado atual do configurador.

Regras:
- Pessoas e Desconto só no small group;
- Academia e Endereço só com outro box/academia;
- Distância só se calculada;
- "Investimento estimado: R$ X" só com preço real;
- sem preço, no personal, "Investimento: Valor a definir";
- nas planilhas sem preço, sem linha de valor, conforme o formato pedido para o Método 01.

## 14. Mensagens geradas (exemplos verificados nos testes)

```
Olá, Khoury! Quero começar meu acompanhamento.

MINHA EXPERIÊNCIA

Método: Personal presencial
Formato: Small group
Pessoas: 3
Desconto: 25% OFF
Treino: Híbrido
Frequência: 3x por semana
Local: Outro box / academia
Academia: <nome escolhido>
Endereço: <endereço do Google>
Distância: 3,2 km
Investimento: Valor a definir

Gostaria de saber mais detalhes e finalizar meu atendimento.
```

- **Sem distância** (local digitado ou rota indisponível): sem as linhas Endereço e Distância.
- **Box Khoury:** "Local: Box Khoury", sem Academia, Endereço ou Distância.
- **Planilhas:** Método, Formato, Treino e Duração.

## 15. Responsividade

Testado (com respostas simuladas) em 320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440 e 1920 px:
- sem rolagem horizontal, sem elementos fora do palco e sem texto cortado;
- nenhum controle abaixo de 44 px;
- nome de academia longo quebra de forma equilibrada;
- distância de 4 dígitos ("1.234,5 km") cabe em 320 px.

No celular: rota vertical, campo de 60 px, sugestões de 56 px. No desktop, a coluna do destino é mais larga.

## 16. Acessibilidade

- **Combobox ARIA 1.2:** `role=combobox`, `aria-expanded`, `aria-controls`, `aria-activedescendant`,
  `listbox`/`option` com `aria-selected`. Setas, Enter e Esc testados pelo teclado.
- **Contagem de resultados** anunciada por `role=status`.
- **Foco:**
  - ao trocar de camada, vai para "Local encontrado"/"Local informado";
  - ao alterar o local, volta ao campo;
  - entre telas, vai para o título (correção A1 da auditoria).
- **Anúncios:** região `aria-live` sempre montada anuncia "Calculando…", "Rota calculada: X km" ou
  "Não foi possível calcular…". O número animado é `aria-hidden`; o valor final fica em `sr-only`.
- **Indicador de foco do campo:** a linha muda de 2 px cinza para 4 px vermelho, não só de cor (correção M4).
- **Movimento reduzido:** sem desenho da linha nem contagem; a distância aparece direto (testado).
- **Não verificado:** leitores de tela reais (NVDA/VoiceOver) e zoom de 200–400%.

## 17. Performance

- Nenhum script do Google na página. Nenhuma requisição saiu do navegador para domínios externos durante os testes.
- **Busca:** debounce de 300 ms, mínimo de 3 caracteres e cancelamento do pedido anterior a cada tecla.
  "Alterar local" não refaz a busca sozinho.
- **Animações:** curtas e de execução única. A área da distância tem altura reservada, para não deslocar a página.
- **Nenhuma dependência nova.** LCP e INP não medidos.

## 18. Testes

**Unitários** (`npm run test`): **56 testes, 11 suítes, 56 passaram**. Cobrem os 20 cenários pedidos:
1. Método 01 sem localização;
2. Individual + Box Khoury;
3. Individual + outro box;
4. Small group + outro box;
5. Small group com 2 pessoas;
6. Small group com 3 pessoas;
7. Small group com 4 pessoas;
8. localização ausente;
9. distância válida;
10. distância inválida;
11. API sem resposta;
12. erro da API;
13. alteração de local;
14. mensagem sem localização;
15. mensagem com localização;
16. mensagem com distância;
17. preço pendente;
18. preço futuro calculado (com valores de exemplo marcados como tal);
19. nenhum dado inventado;
20. preservação das escolhas.

Também cobrem `calculateDistancePricing`, a validação de entrada, o limite de taxa, a mesma origem e o
tamanho do corpo.

**Rotas reais (curl, servidor de produção, sem chave):**
- sem `Origin` ou de outro site → 403;
- mesmo site → 503 `not-configured`;
- GET → 405;
- `Cache-Control: no-store`;
- 429 depois do limite.

**Navegador** (Chrome headless via CDP, build de produção):
- **Real, sem chave** (390 e 1440): busca indisponível → "Usar o local digitado" → resultado → mensagem com
  "Academia: Smart Fit Setor Bueno", sem distância e com "Investimento: Valor a definir".
- **Simulado** (11 larguras):
  - abertura da camada;
  - debounce (1 chamada para "Academia", nenhuma abaixo de 3 caracteres);
  - teclado ↓↓ Enter;
  - estado "calculando";
  - contagem (ex.: 2,1 → 2,7 → 3,1 → 3,2);
  - resultado e mensagem completos;
  - "Alterar local" (recalcula para 27,4 km, preserva o resto);
  - erro da rota;
  - troca para Box Khoury.
- **Correções da auditoria** (320 e 1440): foco, anúncio, aviso de privacidade, "Alterar local" sem nova chamada,
  descarte da resposta antiga, distância longa e "Local informado".
- **Movimento reduzido** (390): distância imediata, sem animação.
- **Regressão:**
  - WhatsApp: os 4 CTAs no número oficial; o clique abre o WhatsApp com a mensagem.
  - Configurador:
    - passaram planilhas, voltar, atalho pela barra, descontos, resultado do personal, CLS 0, teclado e
      movimento reduzido;
    - dois passos do roteiro antigo falharam por expectativa desatualizada ("Outro box" agora abre a
      localização em vez do resultado). O novo fluxo está coberto pela bateria de localização.
- **Console:** sem erros de JavaScript. Só aparecem os registros de rede das respostas 503 (sem chave) e 502
  (erro simulado), esperados.

**Não testado:** Google real, celular físico, Safari/iOS e Firefox, leitor de tela real.

## 19. Auditoria

Agente `auditor` (somente leitura). Veredito: **aprovado com ressalvas**, sem achados críticos.

| Achado | Severidade | Situação |
|---|---|---|
| A1 Foco perdido ao escolher o local; `aria-live` montado junto com o conteúdo | alto | **corrigido** |
| A2 Envio ao Google não informado (interface e política) | alto | **corrigido** (aviso junto ao campo + `privacy.ts`; revisão jurídica pendente) |
| M1 Mesma origem não barra scripts | médio | **mitigado**: `Sec-Fetch-Site`; cota e orçamento documentados como obrigatórios |
| M2 IP do limite forjável; mapa sem teto | médio | **corrigido/documentado**: `x-real-ip` primeiro, teto de 5.000 chaves, premissa de hospedagem |
| M3 Resposta de rota antiga sobrescrevendo a nova | médio | **corrigido** (`AbortController`, testado no navegador) |
| M4 Indicador de foco do campo só por cor | médio | **corrigido** (linha de 2 → 4 px) |
| B1 `randomUUID` fora do `try` (contexto inseguro) | baixo | **corrigido** (fallback com `getRandomValues`) |
| B2 "Alterar local" refazia a busca cobrada | baixo | **corrigido** |
| B3 "Local encontrado" para local digitado | baixo | **corrigido** ("Local informado") |
| B4 Corpo lido antes de checar o tamanho; contagem em UTF-16 | baixo | **corrigido** |
| B5 `PlanOrigin.name/address` sem uso | baixo | **corrigido** (`name` exibido; `address` documentado como referência) |
| B6 Distância longa em 320 px | baixo | **corrigido e verificado** |
| B7 Adicional somado uma vez | baixo | **documentado** para confirmar com o Coach |
| B8 Token de sessão sem economia | baixo | **documentado** |

A auditoria não foi repetida depois das correções. Elas foram verificadas por testes unitários (56), lint,
typecheck, build e pela bateria no navegador.

## 20. Problemas encontrados

- Node roda os testes só removendo os tipos e não aceita propriedade declarada no parâmetro do construtor.
  Ajustado em `GoogleMapsError`.
- A regra de lint `react-hooks/set-state-in-effect` acusou `setState` dentro de efeito em `PlacePicker` e
  `DistanceReveal`. Ajustado.
- Um nome de academia longo ocupava 5 linhas no desktop. Ajustado o tamanho e a coluna do destino.
- Os 6 achados de severidade alta e média da auditoria (seção 19).

## 21. Problemas corrigidos

Todos os da seção 20, mais os achados A1, A2, M2, M3, M4 e B1–B6 da auditoria. M1 foi mitigado e documentado;
B7 e B8 foram documentados.

## 22. Pendências

- **Chave do Google** (`GOOGLE_MAPS_API_KEY`) + APIs habilitadas + **cota e alerta de orçamento** (obrigatórios),
  conforme `docs/google-maps.md`.
- **Localização oficial do Box Khoury** (nome, endereço, latitude, longitude) em `site.plans.location.origin`.
  Sem ela, não há cálculo de distância.
- **Regra comercial por distância** (`pricing.distance`): faixas ou valor por km, mínimo e se vale por pessoa no
  small group. Também se o adicional recebe desconto.
- Tabelas de preço das planilhas e do personal (desde o relatório 10).
- Revisão jurídica do novo texto da política (Google como operador).
- Teste real com a chave: formatos de resposta, `includedRegionCodes`, custo, e um celular real abrindo o WhatsApp.
- Itens herdados: menu "Como treinar", `finalCta.text`, intenção `programs` sem uso.

## 23. O que NÃO foi realizado

- Integração real com o Google (sem chave): só preparada e validada estruturalmente.
- Cálculo de distância real (sem origem) e preço por distância (sem regra), conforme pedido, sem valores fictícios.
- Mapa visual (opcional no pedido; usada uma rota abstrata).
- Place Details (desnecessário: nome e endereço vêm do Autocomplete).
- Testes das rotas `route.ts` montadas (testadas por curl e pelas partes: guard, places, google-maps).
- Nova auditoria após as correções.
- Commit, push e deploy.

## 24. Próximo passo

1. Criar a chave no Google Cloud do cliente, com Places API (New) e Routes API, restrições, cota e orçamento.
   Cadastrar `GOOGLE_MAPS_API_KEY` no `.env.local` ou na hospedagem.
2. Preencher a origem oficial do Box Khoury.
3. Testar com a chave (busca e rota reais) e em celular físico.
4. Receber e cadastrar a regra comercial por distância e as tabelas de preço.

## 25. Estado final do projeto

- Configurador de Planos & Valores com a localização integrada: busca, rota, distância, resumo e WhatsApp
  inteligente. Funciona de ponta a ponta sem chave (local digitado, sem distância) e fica pronto para a busca
  e o cálculo reais assim que a chave e a origem forem configuradas.
- Build, typecheck, lint e 56 testes passando. Duas rotas de API dinâmicas novas
  (`/api/places/autocomplete`, `/api/places/distance`).
- 21 pendências de conteúdo antes de publicar (`npm run check:content`), incluindo a origem e a regra de distância.
- Sem commit, push ou deploy.
