# Localização e distância: configurador de planos

Usado só em **Personal presencial → Outro box / academia** (`#orcamento`). Sem serviço pago, sem chave no navegador e
sem nenhuma chamada externa durante a visita.

```
Antes (manual, `npm run academias`)                 Na visita (navegador)
 Overpass (OpenStreetMap) ─▶ academias das 4 cidades   Fuse.js sobre src/data/academias.json (carregada só na tela
 academias-manuais.json  ─▶ (manual vence)             do local) ─▶ distância de carro já gravada ─▶ preço
 openrouteservice Matrix ─▶ distância de carro          Fora da lista / sem distância / > 25 km ─▶ WhatsApp do Coach
            └──▶ src/data/academias.json + docs/academias-para-revisao.csv
```

## Base de academias (`scripts/build-academias.mjs`)

- **Cidades:** `site.plans.location.serviceArea` (Goiânia, Aparecida de Goiânia, Senador Canedo, Trindade).
- **Tags do OpenStreetMap:**
  - incluídas: `leisure=fitness_centre`, `amenity=gym`, `leisure=sports_centre` com `sport` de fitness/crossfit (ou sem
    `sport` e com nome de academia) e `sport=crossfit|fitness|…` com nome;
  - excluídas: academias ao ar livre (`fitness_station`), quadras e pistas.
- **Bairro:** tag de endereço do local ou, sem ela, o bairro do mapa mais próximo (até 2,5 km). Conferir no CSV.
- **Duplicados:** mesmo nome (sem acento/caixa) a até 300 m = um só local.
- **Manual:** `src/data/academias-manuais.json` (hoje vazio, `[]`), com os mesmos campos da base
  (`id, nome, bairro, cidade, lat, lng, fonte`). Vence o automático.
- **Distância de carro:** openrouteservice Matrix (`driving-car`), da origem (`location.origin`) até cada academia, em
  lotes de até 1.000 destinos.
  - Limites do plano gratuito (Standard): 500 pedidos/dia, 40/min, 3.500 pares por pedido. Consultados em 2026-11-06 em
    openrouteservice.org/plans e /restrictions; conferir lá se mudarem.
  - Sem rota encontrada, o local fica sem distância; nunca uma distância estimada.
- **Saídas:** `src/data/academias.json` (usado pelo site) e `docs/academias-para-revisao.csv` (nome, bairro, cidade,
  distância, faixa e adicional; separador `;`, abre no Excel).

### Como rodar

1. Coloque a chave no arquivo **`.env.local`**, na raiz do projeto (ao lado do `package.json`), numa linha:
   `ORS_API_KEY=sua-chave-aqui`. O arquivo é ignorado pelo git.
2. `npm run academias`.
3. Revise o CSV. Para acrescentar uma academia que falte, use `academias-manuais.json` (com coordenadas de fonte
   verificável) e rode de novo.
4. Gere o build e publique (a base vai junto com o site).

Sem a chave, o script ainda gera a base: mantém as distâncias já calculadas antes e deixa as novas sem distância. No
site, essas aparecem como "Valor sob consulta", com o botão do WhatsApp.

## Preço (`src/lib/plan-builder.ts`)

- Distância arredondada a 1 casa decimal antes da faixa: até 5 km R$ 0; depois, +R$ 100 a cada 5 km iniciados, até 25 km.
- **Acima de 25 km:** `site.plans.pricing.distance.aboveMax` (único lugar para mudar).
  - `"consult"` (hoje): valor sob consulta, com WhatsApp;
  - `"continue"`: segue a mesma progressão.
- Testes dos limites e do valor final de cada plano: `src/lib/plan-builder.test.ts`.

## Valor sob consulta (WhatsApp)

Três casos: academia fora da lista ("Não encontrei minha academia"), academia sem distância calculada e distância
acima de 25 km.
- A tela mostra o resumo da mensagem antes de abrir o WhatsApp.
- A mensagem traz plano, modalidade (pessoas, se já escolhidas), treino, frequência, academia (+ bairro/cidade) e, acima
  de 25 km, a distância.
- Montada por `buildConsultMessage`; link `wa.me` com `encodeURIComponent`, em que a quebra de linha vira `%0A`.

## Atribuição

"© OpenStreetMap contributors" (licença ODbL) e "Distâncias: openrouteservice" aparecem na tela do local, junto da busca
e da distância. A base `academias.json` é um banco derivado do OpenStreetMap: mantenha a atribuição se ela for
reaproveitada.
