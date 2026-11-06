# 18 — Locais prioritários e localização a confirmar (academias ausentes no OpenStreetMap)

## 1. Objetivo

Permitir encontrar academias que não estão no Nominatim/OpenStreetMap, começando pela WeGym (Goiânia), sem inventar
coordenadas, sem Google e sem alterar preços nem a arquitetura. Combinar cadastro próprio + Nominatim, restringir a
Goiânia/GO e Aparecida de Goiânia/GO e oferecer "Não encontrou sua academia?" sem calcular nada a partir de texto.

## 2. Data

2026-10-08 (obtida do sistema com `date +%Y-%m-%d`).

## 3. O que foi realizado

### 3.1 Pesquisa de coordenadas da WeGym

- Nominatim/OpenStreetMap: "WeGym", "We Gym" e "WeGym Goiânia" → **0 resultados**.
- Imprensa (buscas na web): inauguração em 25/07/2026; localização "entre a BR-153 e o Shopping Flamboyant"
  (maisgoias.com.br, 26/07/2026); "próximo ao Shopping Flamboyant" (gr6.com.br); uma matéria cita "Vila Redenção".
  Nenhuma traz endereço completo, CEP ou coordenadas.
- Decisão: **WeGym cadastrada sem coordenadas** → aparece como "Localização a confirmar", sem distância e sem preço.
  As coordenadas do Shopping Flamboyant (que existem no OSM) **não** foram usadas como aproximação.

### 3.2 Cadastro de locais prioritários (`site.plans.location.knownPlaces`)

- WeGym: `aliases` "WeGym", "We Gym", "WeGym Goiânia", "Academia da Virgínia"; Goiânia/GO; referência
  "Entre a BR-153 e o Shopping Flamboyant · Goiânia/GO"; sem `coordinates`. Fonte registrada em comentário.
- `coordinates: { latitude, longitude, source }` só entra com fonte verificável (documentado em `docs/localizacao.md`).

### 3.3 Busca combinada (servidor)

`src/lib/location/place-search.ts` (puro, testado) + `src/app/api/location/search/route.ts`:
1. `matchKnownPlaces`: reconhece nome/variações ignorando maiúsculas, acentos e espaços; o texto precisa conter a
   variação inteira ("academia" sozinho não traz a WeGym).
2. Nominatim: busca o nome só na caixa de ~65 km em torno da K30X (`bounded=1`), pedindo 10 resultados
   (antes do filtro de cidade); a busca no Brasil todo foi removida (seria descartada pelo filtro).
3. `inServiceArea` (`site.plans.location.serviceArea`): só Goiânia/GO e Aparecida de Goiânia/GO; outra cidade, outra
   UF ou cidade desconhecida **nunca** passam.
4. `combineResults`: sem duplicados; cadastro com coordenadas vence o mesmo local do OSM (mesmo nome, ≤ 300 m);
   cadastro sem coordenadas cede ao OSM **só com mesmo nome e mesma cidade**; até 5 resultados.
5. Com coordenadas: distância Haversine (inalterada). Sem: `needsConfirmation: true`, sem distância.
6. Se o Nominatim falhar e o cadastro reconhecer o nome, a busca responde com o cadastro.

### 3.4 "Não encontrou sua academia?"

- Aparece em "Não encontramos esse local" e abaixo de qualquer lista de resultados.
- Nome (pré-preenchido com o buscado) + "Endereço ou referência" → botão **"Usar este local"**. Nada é enviado a
  servidor ou serviço de mapa; o local vira "localização a confirmar" e segue na mensagem do WhatsApp.
- A busca por endereço da etapa 17 (que geocodificava texto) foi **substituída** por este pedido; a rota agora só
  aceita busca por nome.

### 3.5 Localização a confirmar no fluxo

- Tela "LOCAL DEFINIDO / nome / referência / LOCALIZAÇÃO A CONFIRMAR" (sem cena, sem distância, sem valor) +
  Continuar.
- Small Group: cartões de pessoas com o desconto; no lugar do cálculo, aviso de que o valor do grupo é calculado após
  a confirmação.
- Resultado: "Distância estimada: A confirmar"; "Investimento: A confirmar" + explicação.
- WhatsApp: academia, endereço/referência, "Distância estimada: a confirmar (localização ainda não confirmada)",
  pessoas e desconto (se Small Group), "Investimento: a confirmar após a confirmação da localização"; nenhum "R$".
- `personalPrice` devolve `undefined` para local "a confirmar", mesmo que traga distância (defesa extra).

### 3.6 Auditoria (agente `auditor`) e correções

Veredito: **aprovado com ressalvas**; confirmou que nenhum caminho mostra ou envia preço/distância de local sem
coordenadas. Corrigidos:
- **Política de privacidade** dizia que nome/endereço do pedido eram usados para localizar e ficavam no cache →
  separado: só o nome buscado vai ao Nominatim (cache 24 h); o pedido fica na página e no WhatsApp, se enviado.
- **"Solicitar confirmação"** sugeria envio → "Usar este local" + textos explicando que a confirmação é pelo WhatsApp.
- **Homônimo do OSM em outra cidade** podia substituir o cadastro → exige mesma cidade (teste novo).
- Sugestões aplicadas: limite 10 antes do filtro; JSDoc no lugar certo; comentário do tipo `address` (não usado pela
  rota, mantido para fornecedor futuro); erro do campo de nome some ao digitar; formulário do pedido com nome
  acessível (`aria-labelledby`); um alerta por vez no pedido; aviso de privacidade diz que endereços não são enviados;
  fonte da WeGym registrada e referência literal da imprensa; classe sem CSS removida.
- Não aplicados (registrados): aliases extras ("academia virginia" sem "da", "virginia fonseca") — dependem do
  cliente; "WeGym Anápolis" ainda reconhece a WeGym de Goiânia (ela continua marcada como Goiânia/GO); teste de
  integração da rota com geocodificador simulado.

## 4. Arquivos e pastas criados

- `src/lib/location/place-search.ts`
- `src/lib/location/place-search.test.ts`
- `docs/relatorios/18-locais-prioritarios-e-localizacao-a-confirmar.md` (este relatório)

## 5. Arquivos modificados

- `src/content/types.ts` (`KnownPlace`, `ServiceArea`, textos novos), `src/content/site.ts` (`knownPlaces`, `serviceArea`, textos), `src/content/privacy.ts`.
- `src/lib/location/nominatim.ts` (`cityOf`, busca por nome só na região, limite 10), `src/lib/location/providers.ts` (`city`, `state`), `src/lib/location/location.test.ts`.
- `src/app/api/location/search/route.ts` (busca combinada, só por nome).
- `src/lib/plan-builder.ts` (`confirmation`, `isLocationPending`, resumo/mensagem), `src/lib/plan-builder.test.ts`.
- `src/components/plans/PlacePicker.tsx` (dois formulários, pedido de confirmação, tela a confirmar), `PlanBuilder.tsx` (aviso no Small Group), `PlanResult.tsx` (valor a confirmar).
- `src/app/globals.css` (bloco "locais a confirmar"; removida `.pv-address-fallback`).
- `docs/localizacao.md`.

## 6. Arquivos removidos

Nenhum.

## 7. Agentes utilizados

- `auditor` — revisão da etapa (somente leitura).

## 8. Skills utilizadas

Nenhuma carregada explicitamente.

## 9. Dependências

Nenhuma. Sem Google, sem chave, sem billing.

## 10. Verificações e testes

- `npx tsc --noEmit`: sem erros. `npm run lint`: sem erros. `npm test`: **98/98** (inclui variações da WeGym,
  falsos positivos, área de atendimento, duplicados, homônimo em outra cidade, local a confirmar sem preço).
- `npm run build`: sucesso.
- Navegador (Chrome headless via CDP, servidor de produção local, build final), 390 px, buscas **reais**:
  - "WeGym", "we gym", "academia da Virgínia" → WeGym · "Entre a BR-153 e o Shopping Flamboyant · Goiânia/GO" ·
    **Localização a confirmar** (sem km); selecionada: tela sem cena, sem "R$", sem km; resultado "A confirmar";
    WhatsApp com "a confirmar" e nenhum "R$".
  - "Smart Fit" → 1 local (Serrinha, 6,3 km); "Bluefit" → 3 unidades (4,3 / 8,5 / 11,4 km), todas em Goiânia/GO;
    preço 3x conferido com a regra (R$ 1.400 + acréscimo).
  - Nome inexistente → "Não encontramos esse local" → "Não encontrou sua academia?" (foco no nome, pré-preenchido);
    endereço obrigatório; "Usar este local" **não chama o servidor**; Small Group 3 pessoas: aviso no lugar do
    cálculo, sem `.pv-calc`; WhatsApp com endereço informado, "Pessoas: 3", "Desconto: 25%", investimento a
    confirmar, nenhum "R$".
  - "K30X" → nenhuma chamada ao servidor; atalho da K30X.
  - Digitar letra a letra: 0 chamadas.
- Layout (resposta simulada com um local a confirmar e um com 12 km) em 320, 375, 430, 768 e 1440 px: sem rolagem
  horizontal, nada fora do palco, alvos ≥ 44 px.
- Regressão (etapa 17, respostas simuladas, 390 e 1280 px): 2x a 7 km = R$ 1.000; Small Group 1–4 = R$ 1.000 / 800 /
  750 / 700 por pessoa; WhatsApp correto; CLS 0,000.
- O navegador não chamou nenhum host externo; console limpo.
- Não verificado: leitor de tela real, aparelhos físicos.

## 11. Problemas encontrados

- **Não há coordenadas públicas verificáveis da WeGym**; ela não está no OpenStreetMap. Resolvido como "a confirmar".
- Script de teste com porta de depuração antiga (9348) não conectava ao Chrome; corrigido no script (não afeta o site).
- Uma inserção de texto caiu em dois lugares do `site.ts` ("Valor por pessoa" aparece duas vezes) e foi corrigida
  antes do teste; aspas retas dentro de string no `privacy.ts` quebraram a compilação e foram trocadas por tipográficas.

## 12. Decisões técnicas

- **Sem coordenadas aproximadas:** usar o Shopping Flamboyant como ponto daria distância e preço plausíveis, mas
  inventados; a regra do projeto e do pedido proíbe.
- **Filtro de cidade no servidor, com dados do conteúdo:** a área de atendimento é regra de negócio do cliente.
- **Endereço digitado não é geocodificado:** cumpre "não calcular a partir de endereço textual"; a confirmação vai
  para o atendimento pelo WhatsApp, sem perder o lead.
- **Cadastro com coordenadas vence o OSM; sem coordenadas, cede ao OSM na mesma cidade:** prioriza o dado verificado.

## 13. O que NÃO foi realizado

- Coordenadas da WeGym (não há fonte verificável).
- Teste de integração automatizado da rota.
- Nenhuma alteração em preços, distância, Small Group, K30X ou Google. Nenhum commit, push ou deploy.

## 14. Pendências

- **WeGym:** obter coordenadas verificáveis (ex.: fornecidas pela própria academia ou cadastro dela no OpenStreetMap)
  e preencher `coordinates` com a fonte; até lá, fica "a confirmar".
- Confirmar com o cliente aliases adicionais (ex.: "Academia Virgínia", "Virginia Fonseca").
- Cadastrar outras academias importantes ausentes do OSM, sempre com fonte.
- Revisão jurídica do texto de privacidade.
- Distância máxima de atendimento (relatório 16) — agora mitigada pela restrição a Goiânia e Aparecida de Goiânia.

## 15. Próxima etapa

Conferência visual pelo cliente e decisão sobre a WeGym (coordenadas) e outros locais prioritários. Não iniciada.

## 16. Estado atual do projeto

- Busca por nome combina cadastro de locais prioritários e OpenStreetMap, só em Goiânia/GO e Aparecida de Goiânia/GO;
  locais sem coordenadas verificadas seguem como "a confirmar", sem distância nem preço, até o WhatsApp.
- Typecheck, lint, 98 testes e build passando; verificação de navegador no build final (buscas reais, layout e regressão).
- Google desligado e preservado. Sem commit, push ou deploy.
