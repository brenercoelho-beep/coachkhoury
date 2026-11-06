# 14 — Cinematic route reveal: rota real, distância, tempo e WhatsApp

**Data:** 2026-10-07 (obtida do sistema com `date +%Y-%m-%d`).

> **Respostas diretas**
>
> | Pergunta | Resposta |
> |---|---|
> | O Google real foi testado? | **Não.** |
> | A chave (`GOOGLE_MAPS_API_KEY`) estava disponível? | **Não.** Ela não existe no ambiente. |
> | A polyline real foi recebida? | **Não**, porque sem chave não há chamada ao Google. |
> | A rota real foi desenhada? | **Não.** A cena foi validada com trajeto **sintético**, gerado só no roteiro de teste a partir das coordenadas da K30X. A decodificação de polyline foi validada com o **exemplo oficial do Google** nos testes unitários. |
> | O preço por distância foi implementado? | **Só a estrutura.** `calculateDistancePricing` e `pricing.distance` existem e são testados; a **regra comercial está pendente**, então a tela e o WhatsApp mostram "Valor a definir". |
> | Depende da regra comercial | O adicional por distância (faixas ou valor por km, mínimo, se vale por pessoa no small group, se recebe desconto) e as tabelas de preço do personal e das planilhas. |
>
> Os itens obrigatórios do modelo do CLAUDE.md §22 que não têm seção própria abaixo:
> - agentes, skills e dependências: seções 23 e 25;
> - "O que NÃO foi realizado": seção 29;
> - "Estado atual do projeto": seção 31.

## 1. Objetivo

Transformar o cálculo de rota do fluxo Personal presencial → Outro box / academia numa experiência cinematográfica:
- a origem oficial (K30X CrossFit) aparece;
- o destino aparece;
- a câmera abre;
- a rota real do Google é traçada com um ponto percorrendo;
- a distância é revelada em contagem, com o tempo de carro;
- "Sua experiência";
- WhatsApp com todas as escolhas.

Tudo sem inventar rota, distância, tempo ou preço.

## 2. Estado anterior

Etapa 13:
- busca de locais (Places Autocomplete) e cálculo de distância (Routes API) via rotas do servidor;
- fallback sem chave;
- origem pendente;
- uma linha **abstrata** entre origem e destino (não era a geometria real);
- distância com contagem;
- mensagem do WhatsApp com academia, endereço e distância.

## 3. Origem oficial K30X

Configurada **exatamente** como fornecida, num único ponto (`src/content/site.ts`, `plans.location.origin`):

| Campo | Valor |
|---|---|
| Nome | K30X CrossFit |
| Endereço | Av. Madrid, quadra 75 - lote 06 - St. Faiçalville, Goiânia - GO, 74350-730 |
| Latitude | -16.7481242 |
| Longitude | -49.3194995 |

- Não foi geocodificada nem substituída. Vai ao Routes API como `origin.location.latLng`.
- O nome aparece como origem na cena e na legenda da distância.
- Há teste que fixa os quatro valores.

**A confirmar com o cliente:** a opção do configurador continua com o rótulo "Box Khoury" (fornecido antes). O
pedido trata K30X e o box de origem como o mesmo lugar ("academia se for K30X/Box de origem"). Se o rótulo da
opção deve passar a "K30X CrossFit", é uma troca de texto em `site.ts`.

## 4. Arquivos analisados

`CLAUDE.md`; relatórios 10–13; `src/lib/{plan-builder, places, google-maps, api-guard, whatsapp, cta}.ts` e testes;
`src/components/plans/{PlanBuilder, PlacePicker, DistanceReveal, PlanResult}.tsx`; `src/content/{site, types, privacy}.ts`;
`src/app/api/places/{autocomplete,distance}/route.ts`; `src/app/globals.css`; `docs/google-maps.md`.
Documentação oficial do Google, consultada nesta etapa: Routes API `computeRoutes` (campos `polylineQuality`, que
aceita `OVERVIEW`, e `routes[].polyline.encodedPolyline`).

## 5. Arquivos criados

- `src/lib/route-geometry.ts`: decodificação da polyline, Douglas–Peucker, limite de pontos, projeção, caminho SVG e roteiro da animação.
- `src/lib/route-geometry.test.ts`: 12 testes.
- `src/components/plans/RouteScene.tsx`: a cena (SVG + CSS 3D).
- `docs/relatorios/14-cinematic-route-reveal.md` (este relatório).

## 6. Arquivos modificados

- `src/content/site.ts`:
  - origem K30X (antes `pending`);
  - textos `calculatingText`, `doneTitle`, `doneText`, `pendingText`, `durationPrefix`, `durationSuffix`, `seeResult`;
  - legenda com `{origem}`;
  - remoção de `found`, que ficou sem uso.
- `src/content/types.ts`: os mesmos rótulos.
- `src/lib/places.ts`: `RouteResult.path` e `MAX_PATH_POINTS`; `parseRouteResponse` decodifica, valida e limita a polyline.
- `src/lib/google-maps.ts`: máscara `routes.polyline.encodedPolyline` e `polylineQuality: "OVERVIEW"`.
- `src/lib/plan-builder.ts`: `PlaceSelection.path` (só para a cena; não entra na mensagem).
- `src/components/plans/PlacePicker.tsx`:
  - nova camada de rota;
  - saída da busca com desfoque;
  - cabeçalho conforme o estado;
  - cena;
  - validação do trajeto no navegador;
  - "Ver sua experiência".
- `src/components/plans/DistanceReveal.tsx`: contagem de ~1 s, "aprox. X min de carro", modo `instant`, mesmo formato numérico do resumo.
- `src/components/plans/PlanBuilder.tsx`: ajuste de props.
- `src/app/globals.css`:
  - bloco "cena da rota real";
  - título da localização limitado pela largura da tela;
  - remoção da linha abstrata e de `.pv-calculating`.
- `src/app/api/places/distance/route.ts` (comentário).
- Testes: `places.test.ts`, `google-maps.test.ts`, `plan-builder.test.ts`.

## 7. Google Places

Sem mudança de arquitetura:
- Autocomplete (New) pelo servidor;
- debounce de 300 ms, mínimo de 3 caracteres, cancelamento a cada tecla;
- teclado e ARIA do combobox;
- limite de taxa e fallback "Usar o local digitado".

A origem K30X agora existe, então a busca passa a usar `locationBias` (círculo de 50 km ao redor dela).

## 8. Google Routes

`POST routes.googleapis.com/directions/v2:computeRoutes`:
- origem K30X (`latLng`) e destino `placeId`;
- `travelMode: DRIVE`, `units: METRIC`, `polylineQuality: OVERVIEW`;
- máscara `routes.distanceMeters,routes.duration,routes.polyline.encodedPolyline`.

**Não testado contra o Google real.**

## 9. Polyline

No servidor:
- tamanho limitado a 100 mil caracteres;
- `decodePolyline` (algoritmo oficial). Rejeita caractere inválido, entrada truncada, coordenada fora do globo e menos de 2 pontos;
- `limitPath` (Douglas–Peucker com tolerância crescente e corte final por amostragem), com teto garantido de 160 pontos.

O navegador recebe só os pontos e revalida o formato.

Polyline ausente ou inválida:
- a distância e a duração continuam;
- **não há linha**;
- a cena fica com o mapa vazio, no mesmo espaço.

## 10. Cálculo de distância

`distanceMeters` → km com uma casa. Distância ausente, negativa ou não numérica → erro (nunca inventada). Formato
pt-BR igual na tela, no resumo e no WhatsApp ("12,8 km", "12 km").

## 11. Cálculo de duração

`duration` ("1500s") → minutos, exibido como "aprox. 25 min de carro" **só se o Google devolver**. É a estimativa
do Google sem trânsito em tempo real (sem `routingPreference`). Não entra na mensagem do WhatsApp nem no preço.

## 12. Experiência cinematográfica

1. A pessoa escolhe a academia. A camada de busca sai (opacidade, desfoque, leve recuo, 260 ms).
2. Entra "PERSONAL PRESENCIAL / LOCALIZAÇÃO", "Calculando sua experiência" e "Estamos traçando a rota até o
   local escolhido.". O foco vai para o título e o leitor de tela anuncia o cálculo.
3. Cena: ORIGEM K30X CrossFit (ponto branco) → DESTINO (ponto vermelho) → câmera abre → rota real traçada →
   "ROTA CALCULADA" → distância contando → "aprox. X min de carro".
4. O cabeçalho passa a "Seu treino. Seu local. Seu investimento." (o conceito do pedido anterior) e
   "A rota de carro até o local escolhido.". Aparecem "Alterar local" e "Ver sua experiência".
5. "Ver sua experiência" → a tela recua e entra "Sua experiência".

A troca para o resultado é por toque, e não automática: uma troca sem interação contaria como CLS e tiraria o
controle da pessoa.

## 13. Sensação 3D

- Sem WebGL e sem biblioteca: SVG com plano em `perspective` (CSS 3D).
- A câmera começa de frente e próxima da origem (`scale 1.5`, centrada na K30X), abre inclinando o plano
  (`rotateX` 34° no desktop, 24° no celular) e assenta (30°/20°).
- Malha de pontos discreta (em vez de linhas, para não lembrar painel ou visual "gamer"), anéis tracejados em
  volta da origem e vinheta.
- Rota em vermelho com brilho contido (`feGaussianBlur`).
- Mapa rotacionado (rotação rígida, sem deformar o trajeto): no celular a rota fica vertical, com a origem em
  cima; no desktop, horizontal.

## 14. Animação da rota

`routeTimeline`: destino em 450 ms, abertura em 850 ms, desenho de 1.350 a 3.050 ms, depois que a rota chega.
- O traço usa `pathLength=1` e fica oculto em todas as etapas anteriores ao desenho (corrigido após a auditoria:
  antes aparecia inteiro por alguns quadros).
- O desenho anima o `stroke-dashoffset` de 1 a 0 com `requestAnimationFrame`.
- Um ponto acompanha a ponta, via `getPointAtLength` na geometria real.
- Timers e rAF são cancelados ao desmontar (por exemplo, em "Alterar local").
- Enquanto o Google não responde, a cena espera só com a origem. Se a resposta for rápida, a sequência começa na hora.

## 15. Animação da distância

Contagem de 0 até o valor real em ~1 s (easing suave), iniciada só depois que a rota termina. O número animado é
`aria-hidden`; o valor final fica em `sr-only` e é anunciado ("Rota calculada: 12,8 km"). Ao voltar do resultado,
a rota e o número já aparecem prontos.

## 16. Transição para resultado

"Ver sua experiência" → a saída padrão do configurador (opacidade, desfoque, recuo) e, em seguida, "Sua
experiência" com a ficha:
- Personal presencial;
- Small group · 3 pessoas;
- Híbrido;
- 3x por semana;
- Outro box / academia;
- academia;
- distância;
- 25% de desconto;
- Investimento — Valor a definir;
- "Quero começar".

## 17. Cálculo de preço

Sem alteração de regra: `pricing.distance` continua `pending` e `calculateDistancePricing` aceita faixas ou valor
por km com mínimo opcional. A combinação "faixas + mínimo" exigiria ampliar o tipo quando a regra existir.
Enquanto a regra estiver pendente, o investimento aparece como "Valor a definir".

**Nada inventado:** nenhum preço por km, faixa, adicional, mínimo ou máximo.

## 18. WhatsApp

Reaproveita `site.contact.whatsapp`, `buildWhatsAppUrl`, `buildPlanMessage` e `planCtaHref`. O trajeto não entra
na mensagem (há teste).

Mensagem verificada no navegador (simulado):

```
Método: Personal presencial / Formato: Small group / Pessoas: 3 / Desconto: 25% OFF / Treino: Híbrido /
Frequência: 3x por semana / Local: Outro box / academia / Academia: <nome> / Endereço: <endereço> /
Distância: 12,8 km / Investimento: Valor a definir
```

## 19. Segurança

- A chave segue só no servidor. Bundle do navegador verificado: sem a variável, sem URLs do Google, sem o
  cabeçalho da chave e sem script do Google Maps.
- Mantidos: mesma origem, limite de taxa, limite de corpo, timeout de 6 s, `no-store`, validação e nenhum log.
- A resposta da rota carrega no máximo 160 pares de coordenadas.

## 20. Privacidade

- O local, o endereço, a distância e o trajeto existem só no estado da página. Sem banco, storage, cookies,
  analytics ou logs.
- A política de privacidade (Google como operador) e o aviso junto ao campo foram preservados.

## 21. Mobile

Testado (com respostas simuladas) em 320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440 e 1920 px:
- sem rolagem horizontal, sem texto cortado e sem controle abaixo de 44 px;
- rota vertical até 767 px;
- área da cena com proporção fixa (de 237×332 em 320 px a 960×499 no desktop);
- título da localização limitado a `8,2vw`, para "investimento." caber em 320 px (corrigido nesta etapa).

## 22. Acessibilidade

- A cena é `aria-hidden`; um texto `sr-only` diz origem e destino (com endereço).
- A região `aria-live`, sempre montada, anuncia "Estamos traçando a rota…" e "Rota calculada: X km", ou a
  indisponibilidade.
- Foco: título ao entrar na camada, campo de busca ao alterar o local.
- O cabeçalho reflete o estado real (corrigido após a auditoria).
- O combobox ARIA 1.2 foi preservado.
- Contraste: textos e linha atendem AA (#b3b3b3 ≈ 10:1; vermelho ≈ 5,25:1).
- No bloco de local digitado, os nomes visíveis ficaram `aria-hidden` para não serem lidos duas vezes.
- **Não verificado:** leitor de tela real.

## 23. Performance

- **Nenhuma dependência nova.** SVG e CSS, sem WebGL e sem script do Google.
- `requestAnimationFrame` só durante o desenho (~1,7 s) e a contagem (~1 s), ambos cancelados ao desmontar.
  Sem laço infinito e sem listener de scroll.
- **CLS:** a área da cena tem proporção fixa e a distância tem altura reservada. Quando o Google não devolve
  trajeto, a cena continua no mesmo espaço (corrigido após a auditoria). CLS medido nesse caso: **0**.
- **Não medido:** o custo do `feGaussianBlur` com 3D em celular real, LCP e INP.

## 24. Testes

**Unitários:** `npm run test` → **70 testes, 16 suítes, 70 passaram.** Os pedidos estão cobertos:
- 1–3. origem, latitude e longitude da K30X;
- 4. destino por `placeId` no corpo;
- 5. distância;
- 6. duração;
- 7. polyline (exemplo oficial do Google);
- 8. polyline ausente;
- 9. polyline inválida e acima de 100 mil caracteres;
- 10. decodificação;
- 11. simplificação e teto de pontos;
- 12. roteiro da animação;
- 14. movimento reduzido no roteiro;
- 17. erro da API;
- 19. preço pendente;
- 20–23. mensagem do WhatsApp com academia, endereço e distância, sem trajeto;
- 24. preservação das escolhas.

Itens 13 (cancelamento), 15–16 (troca de local e resposta antiga) e 18 (sem chave): cobertos no navegador e,
para a lógica de cancelamento, pelos testes da etapa 13.

**Navegador** (Chrome headless, build de produção):
- **Real, sem chave** (390 e 1440): busca indisponível → local digitado → nomes, sem cena e sem linha → mensagem
  sem distância.
- **Simulado** (11 larguras), com trajeto sintético:
  - saída da busca;
  - "Calculando sua experiência" com o foco no título;
  - etapas `waiting → origin → destination → open → draw → drawn`;
  - traço oculto antes do desenho (`dashoffset=1` em todas as amostras);
  - ponto percorrendo a rota;
  - geometria que começa na origem e termina no destino;
  - contagem até 12,8 e "aprox. 24 min de carro";
  - legenda com "K30X CrossFit";
  - cabeçalho final;
  - layout sem overflow.
- **Em 390 e 1440:**
  - resultado e mensagem;
  - voltar do resultado (cena e número prontos, sem repetir);
  - "Alterar local" (campo limpo e focado);
  - troca no meio do cálculo com a resposta antiga ignorada;
  - rota sem polyline (mapa sem linha, CLS 0);
  - erro da API.
- **Movimento reduzido:** tudo imediato, sem ponto, câmera ou contagem.
- **Console:** nenhum erro ou aviso de JavaScript. Nenhuma requisição a domínios externos.
- **Regressão:**
  - WhatsApp (4 CTAs + clique): sem falhas.
  - A bateria da etapa 13 tem 5 verificações com expectativas da interface anterior (linha abstrata, foco no
    rótulo "Local encontrado"). São mudanças intencionais desta etapa, e os mesmos comportamentos estão cobertos
    pela bateria nova.

## 25. Auditoria

Agente `auditor` (somente leitura). Veredito: **aprovado com ressalvas**, sem achados críticos ou altos.

| Achado | Severidade | Situação |
|---|---|---|
| 1. Rota visível por alguns quadros antes da animação | médio | **corrigido** (`pathLength=1` + oculta em todas as etapas anteriores ao desenho; verificado) |
| 2. Possível piscada no início do desenho | médio | **corrigido** (estilo inicial já oculto; o rAF só anima o offset) |
| 3. Cabeçalho "Calculando" depois do cálculo ou sem rota | médio | **corrigido** (título e texto por estado) |
| 4. CLS quando o Google não devolve trajeto | médio | **corrigido** (cena permanece; CLS medido 0) |
| 5. `limitPath` sem teto garantido | baixo | **corrigido** + teste |
| 6. Trajeto sem validação no navegador | baixo | **corrigido** |
| 7. CSS morto `.pv-calculating` | baixo | **removido** |
| 8. Comentários desatualizados ("Box Khoury", linha abstrata) | baixo | **corrigido** |
| 9. Nomes lidos duas vezes | baixo | **corrigido** |
| 10. Contagem repetida ao voltar | baixo | **corrigido** |
| 11. Formato da distância diferente | baixo | **corrigido** |
| 12. Orientação fixa ao girar o aparelho | baixo | **não corrigido**: o desenho se ajusta e não quebra; registrado |
| 13. Teste de polyline acima de 100 mil caracteres | baixo | **adicionado** |
| 14. Formato dos relatórios × modelo de 16 seções | baixo | este relatório segue as 31 seções pedidas e indica onde estão os itens obrigatórios do CLAUDE.md |

A auditoria não foi repetida depois das correções. Elas foram verificadas por testes (70), lint, typecheck,
build e pela bateria de navegador.

**Skills:** nenhuma carregada formalmente.

## 26. Problemas encontrados

- Chave do React duplicada (cabeçalho e camada com a mesma `key`), que deixava dois títulos na tela.
- Grade de linhas forte demais (visual "Tron"), trocada por malha de pontos.
- "investimento." cortado em 320 px.
- Os achados 1–11 e 13 da auditoria.

## 27. Problemas corrigidos

Todos os da seção 26. A orientação fixa ao girar (achado 12) foi apenas documentada.

## 28. Pendências

- **Chave do Google** (`GOOGLE_MAPS_API_KEY`), com Places API (New) e Routes API habilitadas e **cota e alerta de
  orçamento obrigatórios** (`docs/google-maps.md`).
- **Teste real com a chave:** polyline OVERVIEW real, desenho da rota real, tempos de resposta, custo, e um
  celular real abrindo o WhatsApp.
- **Regra comercial por distância** e tabelas de preço do personal e das planilhas.
- Confirmar se a opção "Box Khoury" deve passar a se chamar "K30X CrossFit".
- Revisão jurídica da política (Google como operador).
- Medir o desempenho do brilho com 3D em celular de entrada.
- Itens herdados: menu "Como treinar", `finalCta.text`, intenção `programs` sem uso.

## 29. O que NÃO foi realizado

- Integração real com o Google, chamadas reais e desenho de rota real: sem chave no ambiente.
- Preço por distância: sem regra comercial; não foi inventado.
- Mapa de terceiros, iframe ou WebGL: fora do escopo por decisão (SVG + CSS bastaram).
- Troca automática para o resultado: substituída por toque (CLS e controle da pessoa).
- Atualização da orientação da cena ao girar o aparelho.
- Nova auditoria após as correções.
- Commit, push e deploy.

## 30. Próximo passo

1. Configurar a chave do Google no `.env.local` ou na hospedagem, com APIs, restrições, cota e orçamento.
2. Testar com uma academia real de Goiânia: busca, rota OVERVIEW desenhada, distância, tempo e WhatsApp, no
   desktop e no celular.
3. Receber a regra de preço por distância e as tabelas de preço e cadastrar em `plans.pricing`.

## 31. Estado final

- O configurador de Planos & Valores tem a experiência de localização completa:
  - busca;
  - cena cinematográfica com a rota real do Google (quando houver chave);
  - distância e tempo;
  - ficha "Sua experiência";
  - WhatsApp com todas as escolhas.
- Sem a chave, segue funcionando com o local digitado, sem rota nem distância inventadas.
- Origem oficial K30X CrossFit configurada.
- Build, typecheck, lint e 70 testes passando.
- 20 pendências de conteúdo antes de publicar (`npm run check:content`), incluindo a regra de distância e as tabelas de preço.
- Sem commit, push ou deploy.
