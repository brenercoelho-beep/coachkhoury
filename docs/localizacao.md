# Localização e adicional de deslocamento: configurador de planos

Usado só em **Personal presencial → Outro box / academia** (`#orcamento`). Sem serviço pago, sem chave de API e
sem nenhuma chamada externa durante a visita.

## Como funciona hoje (cálculo automático DESLIGADO)

Decisão do cliente em 2026-11-06: **o site não calcula distância**.
`site.plans.pricing.distance.automatic` está `false` (`src/content/site.ts`).

| Local | O que aparece no resultado | Botão |
|---|---|---|
| **K30X CrossFit** (box do Khoury) | Valor final do plano, sem adicional | "Quero começar" (WhatsApp) |
| **Outra academia** (da lista ou digitada em "Não encontrei minha academia") | Valor-base da tabela + "+ adicional de deslocamento, calculado pelo Coach Khoury conforme a distância", a tabela de adicionais (discreta) e a prévia da mensagem | "Finalizar orçamento no WhatsApp" |

- **Busca:** local (Fuse.js sobre `src/data/academias.json`, carregada só nessa tela). Aceita erro de digitação,
  acento e caixa. Buscar "K30X" oferece a opção do box do Khoury.
- **"Não encontrei minha academia":**
  - campos: nome (obrigatório) e bairro/cidade (opcional);
  - "Continuar com esta academia" segue o fluxo normalmente.
- **Small group:** o desconto do grupo é aplicado sobre o valor-base.
- **Mensagem do WhatsApp:** montada por `buildBaseQuoteMessage` (`src/lib/plan-builder.ts`), por exemplo:
  ```
  Olá, Coach Khoury! Fiz a simulação no site e quero um orçamento.
  • Plano: Personal presencial
  • Treino: Musculação
  • Modalidade: Em grupo, com 3 pessoas
  • Frequência semanal: 3x por semana
  • Academia: Bodytech — Setor Marista · Goiânia
  • Valor-base: R$ 3.150/mês para o grupo, R$ 1.050/mês por pessoa (sem o adicional de deslocamento)
  Pode calcular o adicional de deslocamento para essa academia?
  ```
  O link é `wa.me` com `encodeURIComponent`, e as quebras de linha viram `%0A`.
- **Tabela de adicionais (referência, `pricing.distance`):**
  - até 5 km: R$ 0;
  - +R$ 100 a cada 5 km iniciados, até 25 km;
  - acima de 25 km: sob consulta.

## Ligar o cálculo automático no futuro

A lógica continua no código e coberta por testes (`src/lib/plan-builder.test.ts`, que roda as regras de distância
com o cálculo ligado). Para ligar:

1. **Distâncias de carro:**
   - cada academia de `src/data/academias.json` precisa de `distanciaKm`, da K30X até ela;
   - hoje todas estão `null`;
   - opções: o script `npm run academias` (já preparado para o openrouteservice, se um dia houver chave em
     `.env.local`) ou outro provedor, como o Google Maps, gerando o mesmo campo.
   - Prefira sempre o cálculo **antes** (no script). Assim, a visita continua sem chamadas externas e sem chave
     no navegador.
2. **Ligar a flag:** mudar `pricing.distance.automatic` para `true`. O resultado passa a somar o adicional pela
   tabela.
3. **Casos sem preço automático:** academia fora da lista, sem distância ou acima de 25 km
   (`aboveMax: "consult"`) ficam como "Valor sob consulta", com a mensagem de `buildConsultMessage`.
4. **Revisar o texto:** atualizar a política de privacidade se o provedor de distâncias for chamado durante a visita.
   Hoje não é.

## Base de academias (`scripts/build-academias.mjs`)

- **Cidades:** `site.plans.location.serviceArea` (Goiânia, Aparecida de Goiânia, Senador Canedo, Trindade).
- **Fonte:** Overpass (OpenStreetMap).
  - Tags incluídas: `leisure=fitness_centre`, `amenity=gym`, `leisure=sports_centre` de fitness/crossfit e
    `sport=crossfit|fitness|…` com nome.
  - Ficam de fora: academias ao ar livre, quadras e pistas.
- **Bairro:** vem da tag de endereço ou, sem ela, do bairro do mapa mais próximo (até 2,5 km).
- **Manual:** `src/data/academias-manuais.json` (hoje `[]`), com os mesmos campos da base
  (`id, nome, bairro, cidade, lat, lng, fonte`). Vence o automático; mesmo nome a até 300 m conta como um só local.
- **Saídas:** `src/data/academias.json` (usado pelo site) e `docs/academias-para-revisao.csv` (separador `;`).
- **Rodar:** `npm run academias`, revisar o CSV e gerar o build. Sem chave, as distâncias ficam `null`, o que não
  afeta o modo atual.
- **Cobertura:** em 2026-11-06 eram 28 academias com nome nas 4 cidades. Academias que faltarem entram pelo
  arquivo manual ou pelo "Não encontrei minha academia".

## Atribuição

"© OpenStreetMap contributors" (licença ODbL) aparece na tela de busca. A base `academias.json` é um banco derivado do
OpenStreetMap: mantenha a atribuição se ela for reaproveitada. Com o cálculo automático ligado, aparece também a
atribuição do provedor de distâncias.
