# Google Maps — busca de locais e distância (configurador de planos)

> **Estado atual: desativado.** O configurador usa hoje Nominatim (OpenStreetMap) + distância em linha reta,
> sem chave e sem faturamento — ver [`docs/localizacao.md`](localizacao.md). Este documento descreve a
> integração futura: os arquivos (`lib/places.ts`, `lib/google-maps.ts`, `lib/api-guard.ts`,
> `app/api/places/*`) foram preservados, mas a interface atual não os chama. Para ativar, implementar
> `GeocodingProvider`/`DistanceProvider` com o Google (`lib/location/providers.ts`) e trocá-los em
> `app/api/location/search/route.ts`.

Usado só no fluxo **Personal presencial → Outro box / academia** do configurador (`#orcamento`, menu "Orçamento").
A página não carrega nenhum script do Google: o navegador conversa apenas com as rotas do próprio site,
e só elas chamam o Google, com a chave guardada no servidor.

```
Navegador (PlacePicker)                       Servidor (Next.js)                       Google
 digita "Academia X"  ─POST /api/places/autocomplete─▶  valida, limita, usa a chave ─▶  Places API (New) · Autocomplete
 escolhe a sugestão   ─POST /api/places/distance────▶  origem (site.ts) + placeId  ─▶  Routes API · computeRoutes (DRIVE)
```

## 1. APIs a habilitar no Google Cloud

No projeto do Google Cloud do cliente, em **APIs e serviços → Biblioteca**:

| API | Para quê | Endpoint usado |
|---|---|---|
| **Places API (New)** | sugestões de academias e endereços enquanto a pessoa digita | `POST https://places.googleapis.com/v1/places:autocomplete` |
| **Routes API** | distância, duração e trajeto (polyline) de carro entre a K30X CrossFit e o local escolhido | `POST https://routes.googleapis.com/directions/v2:computeRoutes` |

Não é preciso habilitar a Maps JavaScript API: nenhum mapa é exibido. A conta precisa ter faturamento
ativo, que o Google exige mesmo dentro da cota gratuita.

## 2. Variável de ambiente

| Variável | Onde | Observação |
|---|---|---|
| `GOOGLE_MAPS_API_KEY` | servidor | **Segredo.** Nunca usar o prefixo `NEXT_PUBLIC_` (iria para o navegador). |

- **Local:** criar `.env.local` na raiz (já ignorado pelo git) com `GOOGLE_MAPS_API_KEY=<a chave>`. Com
  `npm run dev`, basta reiniciar; com `npm run start`, é preciso `npm run build` antes (a página é estática).
- **Hospedagem** (Vercel, etc.): cadastrar a variável no painel do projeto, nos ambientes de produção e prévia.
- **Nunca:** colocar a chave em `site.ts`, em componentes, em documentação, em relatórios ou em commits.

Ao ativar o Google, atualizar o aviso junto ao campo de endereço (`site.plans.location.labels.privacyNotice`) e a
Política de Privacidade (`src/content/privacy.ts`), que hoje citam o OpenStreetMap (textos a revisar pelo jurídico).

**Modo atual: sem Google.** A interface não usa mais o Google nem lê a chave: a localização passa por
`/api/location/search` (Nominatim + distância em linha reta), descrita em `docs/localizacao.md`. As rotas
`/api/places/*` continuam no projeto, sem chamadas da interface; sem a chave, respondem `503 not-configured`.

**Para ativar no futuro:**
1. Configurar `GOOGLE_MAPS_API_KEY`, habilitar as APIs e definir as restrições, a cota e o orçamento (seções 1 a 3).
2. Implementar `GeocodingProvider` (Places) e `DistanceProvider` (Routes, `kind: "road"`, com `path`) em
   `src/lib/location/` usando `src/lib/google-maps.ts`, e trocá-los em `src/app/api/location/search/route.ts`.
3. Confirmar com o cliente se a tabela de distância vale para a distância por estrada (seção 6).
4. Testar a busca e a rota reais e gerar o build/deploy de novo.

## 3. Restrições da chave (obrigatórias antes de ativar)

- **Cota diária por API e alerta de orçamento: OBRIGATÓRIOS.** As rotas são públicas (o site não tem login);
  as checagens de origem só barram outros sites no navegador e podem ser forjadas por scripts. O teto real de
  custo é a cota e o orçamento no Google Cloud.
- **Restrição de API:** só *Places API (New)* e *Routes API*.
- **Restrição de aplicativo:** como as chamadas saem do servidor, não use "sites (HTTP referrers)". Se a
  hospedagem tiver IP de saída fixo, restrinja por IP; se não tiver (comum em serverless), deixe sem restrição
  de aplicativo e conte com as camadas abaixo.
- **Cotas e orçamento:** em *Cotas*, limite as requisições por dia de cada API. Em *Faturamento → Orçamentos*,
  crie um alerta de gasto.
- Uma chave exclusiva para este site, separada de outras integrações.

## 4. Proteções já implementadas nas rotas (`src/lib/api-guard.ts`)

- Só aceitam `POST` vindo do próprio site (`Origin` igual ao host e, quando enviado, `Sec-Fetch-Site: same-origin`).
  Isso impede o uso por outros sites através do navegador dos visitantes; não impede scripts (ver cota acima).
- Corpo JSON de no máximo 2 KB; busca de 3 a 120 caracteres; `placeId` e token de sessão validados.
- Limite por IP: 40 buscas e 15 cálculos de rota por minuto. É em memória: em hospedagem com várias instâncias,
  cada instância conta separado, então a cota real é a do Google Cloud. O IP vem de `x-real-ip`/`x-forwarded-for`;
  a premissa é que a hospedagem (ex.: Vercel) define esses cabeçalhos. Atrás de proxy próprio, configure-o para
  sobrescrevê-los, senão o limite pode ser burlado; sem eles, todos os visitantes dividem o mesmo limite.
  O mapa de contagem tem teto de 5.000 chaves.
- Respostas com `Cache-Control: no-store`.
- Nada é gravado: o texto digitado, o local e a distância não são registrados em log, banco ou analytics; existem só no
  estado da página durante a visita e, se a pessoa quiser, na mensagem que ela mesma envia pelo WhatsApp.

## 5. Origem do cálculo (configurada)

A rota parte de `site.plans.location.origin` (`src/content/site.ts`): **K30X CrossFit**, Av. Madrid, quadra 75 -
lote 06 - St. Faiçalville, Goiânia - GO, 74350-730, latitude -16.7481242, longitude -49.3194995 (fornecido pelo
cliente; não geocodificar). Dado público, não é segredo. Num template novo sem origem (`pending(...)`), a busca
funciona sem preferência por proximidade e a rota responde `503 origin-pending`.

## 6. Regra de preço por distância (definida pelo cliente)

A regra não depende do Google: vale para qualquer `DistanceProvider` (hoje, linha reta; ver `docs/localizacao.md`).
Fica em `site.plans.pricing.distance` (`DistanceSurchargeRule` em `src/content/types.ts`):
`{ freeUpToKm: 5, stepKm: 5, stepAmount: 100 }` → até 5 km sem acréscimo; acima, `ceil((d − 5) / 5) × R$ 100`.

Ordem do cálculo (`quotePlan` em `src/lib/plan-builder.ts`): frequência → tabela do local → acréscimo de
distância → valor individual → × pessoas → desconto do small group sobre o total → valor por pessoa.
Ou seja, o desconto do grupo incide sobre (base + acréscimo).

Com um fornecedor de rotas (Google Routes), a distância passaria a ser por estrada (maior que a linha reta):
confirmar com o cliente se a mesma tabela continua valendo antes de trocar.

## 7. Custo (referência)

O Autocomplete é chamado com debounce (300 ms) e a partir de 3 caracteres. O token de sessão é enviado,
mas como não há chamada de Place Details a sessão não se fecha: cada requisição é cobrada individualmente
(o token não reduz o custo neste desenho). "Alterar local" reabre a busca vazia, sem nova chamada. Uma escolha de local gera uma
chamada à Routes API. Consulte a tabela de preços vigente do Google Maps Platform antes de publicar.
