# 16 — Simulador final de Planos e Valores

## 1. Objetivo

Implementar a versão completa e final do simulador de Planos e Valores (`#treinamento`), com os preços reais
fornecidos pelo cliente, regra de distância, desconto de Small Group, localização **sem Google** (Nominatim /
OpenStreetMap + distância geográfica em linha reta), resultado "Sua experiência" e mensagem de WhatsApp com
todas as escolhas e valores. A integração com o Google fica preservada para o futuro, desligada, sem chave e
sem faturamento.

## 2. Data

2026-10-08 (obtida do sistema com `date +%Y-%m-%d`).

## 3. O que foi realizado

### 3.1 Regras comerciais (tabela fornecida pelo cliente, em `src/content/site.ts`)

| Método | Opção | Valor |
|---|---|---|
| Planilhas — Planilha geral | 4 meses | R$ 99 (plano) |
| | 8 meses | R$ 129 (plano) |
| Planilhas — Personalizada individual | Mensal | R$ 300/mês |
| | Trimestral | R$ 275/mês |
| | Semestral | R$ 250/mês |
| Personal — K30X CrossFit | 2x / 3x / 4x | R$ 720 / R$ 1.240 / R$ 1.620 por mês |
| Personal — Outro box/academia (até 5 km) | 2x / 3x / 4x | R$ 900 / R$ 1.400 / R$ 1.850 por mês |

- A modalidade (Musculação, Cross Training, Híbrida/Híbrido) não altera o preço.
- Cada tipo de planilha mostra só os próprios planos (geral: 4 e 8 meses; personalizada: mensal, trimestral, semestral).
- Acréscimo por distância (outro box): `base + ceil((d − 5) / 5) × R$ 100`, calculado em décimos de km sobre a
  distância arredondada a 0,1 km (sem erro de ponto flutuante nas bordas): 4,8/5,0 → 0; 5,1/7/10 → +100;
  10,1/12/15 → +200; 15,1 → +300.
- K30X: sem cobrança de distância, sem pedir endereço; exibe "K30X CrossFit / Box do Khoury / Av. Madrid,
  quadra 75 - lote 06 - St. Faiçalville, Goiânia - GO, 74350-730 / Distância: Local do Khoury".
- Small Group: 1 → 0%, 2 → 20%, 3 → 25%, 4 → 30% (máx. 4). Bruto = individual × pessoas; total = bruto × (1 − desconto);
  por pessoa = total ÷ pessoas. Ordem: frequência → local → base → acréscimo → individual → pessoas → desconto → total → por pessoa.
  Ex.: 2x, 7 km, 4 pessoas → R$ 1.000 × 4 = R$ 4.000 − 30% = R$ 2.800 → R$ 700/pessoa.

### 3.2 Fluxo (5 etapas, voltar sem apagar escolhas)

- **Planilhas:** 01 Método → 02 Formato (Geral / Personalizada individual) → 03 Treino → 04 Plano → 05 Resultado.
- **Personal presencial:** 01 Método → 02 Formato (Individual / Small Group) → 03 Treino → 04 Plano
  (Frequência → Local [K30X | Outro] → [Endereço, se outro] → [Pessoas, se Small Group]) → 05 Resultado.
- `applyChoice` descarta só o que a nova escolha invalida (ex.: trocar de planilha geral para personalizada
  apaga "8 meses", que não existe no novo tipo); as demais respostas ficam guardadas, inclusive as do outro método.
- Barra de progresso com atalho para etapas já alcançáveis; "Alterar escolha" em cada tela; "Editar experiência"
  no resultado (volta à etapa 01 com tudo marcado); "Alterar local" no resultado quando o local é externo.
- Cartões mostram o preço: planos com o valor; frequência "a partir de"; local com o valor da frequência escolhida
  ("+ deslocamento" no outro box).

### 3.3 Localização sem Google

- Tela "ONDE VAMOS TREINAR?" / "Seu treino. Seu local. Seu investimento.", campos "Nome do box / academia" e
  "Endereço", botão "Localizar endereço" (sem autocomplete).
- O navegador chama só `POST /api/location/search` (mesmo site). O servidor geocodifica no Nominatim e devolve até
  5 endereços, cada um já com a distância estimada a partir da K30X (Haversine, 1 casa decimal). A pessoa confirma
  o endereço certo na lista (cada um mostra sua distância).
- Revelação: cena com origem e destino reais ligados por **linha reta**, com a legenda "Linha reta entre os dois
  pontos · não representa o trajeto"; depois "LOCAL DEFINIDO [nome]", "DISTÂNCIA ESTIMADA XX km" (contagem animada)
  com "Distância geográfica em linha reta a partir da K30X CrossFit, não o trajeto de carro." e o investimento
  (em Small Group, rotulado "Valor individual base"), com "R$ base + R$ acréscimo de deslocamento" quando há acréscimo.
- Nunca aparece tempo de viagem, "distância de carro" ou rota de estrada.
- Atribuição "Dados de endereço © colaboradores do OpenStreetMap" com link para `openstreetmap.org/copyright`.

### 3.4 Camada de fornecedores (troca futura pelo Google sem mudar a interface)

- `src/lib/location/providers.ts`: interfaces `GeocodingProvider` e `DistanceProvider`, `haversineKm`, `roundKm`,
  `straightLineDistance` (`kind: "straight-line"`; `"road"` reservado a um fornecedor de rotas), `LocationError`.
- `src/lib/location/nominatim.ts`: só no servidor; User-Agent identificando o site (nome derivado de `site.brand.name`,
  URL de `NEXT_PUBLIC_SITE_URL`, e-mail opcional `GEOCODING_CONTACT_EMAIL`); fila única com intervalo de 1,1 s
  (≤ 1 req/s); espera máxima de 5 s na fila (acima disso responde "busy" → `rate-limited`); buscas iguais simultâneas
  compartilham um pedido; cache em memória de 24 h / 500 buscas; `countrycodes=br`; preferência (não exclusão) pela
  região da K30X; timeout de 8 s; erros viram `LocationError("upstream")` sem detalhes.
- `src/app/api/location/search/route.ts`: same-origin, limite de 10 buscas/min por IP, corpo ≤ 2 KB, endereço de
  5 a 200 caracteres, `no-store`, sem logs.
- Google preservado sem alteração de comportamento: `lib/places.ts`, `lib/google-maps.ts`, `lib/api-guard.ts`,
  `app/api/places/*`. A interface não lê mais `isPlacesEnabled` nem a chave; `GOOGLE_MAPS_API_KEY` não é necessária.

### 3.5 Small Group (tela de pessoas e resultado)

- `GroupPricing.tsx`: progressão 01–04, decomposição "Valor individual base / Valor bruto · N pessoas / Desconto do
  grupo / Valor final do grupo / Valor por pessoa". Ao trocar 1→2→3→4, o cálculo anterior desfoca e recua (200 ms)
  e o novo entra linha a linha (blur → nítido, translateY, scale 0,92 → 1), com o percentual em destaque.
  Com `prefers-reduced-motion`, troca imediata e sem animação.
- Anúncio para leitores de tela por uma região `aria-live` sempre montada no `PlanBuilder`.

### 3.6 Resultado e WhatsApp

- "Sua experiência" lista Método, Formato, Treino, Frequência, Local, Academia, Endereço, Distância estimada, Pessoas
  (personal) ou Método, Formato, Treino, Plano (planilhas, sem distância); bloco de investimento (decomposição do grupo
  no Small Group); CTA "Quero começar" (personal) ou "Quero esse plano" (planilhas), via `wa.me/5562981278294`.
- A mensagem traz todas as escolhas e valores; distância como "Distância estimada: X km (linha reta)"; sem
  coordenadas e sem tempo de viagem.

### 3.7 Auditoria e correções

O agente `auditor` revisou a etapa: **aprovado com ressalvas**, nenhum achado crítico ou alto. Corrigidos:
- privacidade: texto da política e aviso do campo agora descrevem o cache temporário de 24 h no servidor (antes diziam "não guardamos");
- fila do Nominatim sem teto → espera máxima, junção de pedidos iguais e timeout de 15 s no navegador;
- `docs/google-maps.md` desatualizado (seção 6 e modo sem Google) → reescrito, apontando para `docs/localizacao.md`;
- botão "Continuar" da localização inserido depois da revelação (risco de CLS) → sempre no layout, invisível e `inert` até a revelação;
- foco perdido durante a busca → `aria-disabled` no botão; foco vai à lista de resultados ou volta ao campo de endereço;
- regiões `aria-live` montadas já com texto → uma região sempre montada no `PlanBuilder`;
- resumo/mensagem com "outro box" sem endereço caíam no ramo da K30X → condicionado ao tipo de local (teste novo);
- `placeSearch` não era reiniciado em toda navegação → reiniciado em `goTo` quando o destino não é a localização;
- marca fixa no User-Agent → derivada de `site.brand.name`;
- código morto (`durationMinutes`, `path` em `PlaceSelection`, `definedText`) e comentários sobre Google atualizados;
- testes de `normalizeAddress`, da fila (busy/junção) e do resumo sem endereço;
- sugestões aplicadas: atribuição como link, rótulo "Valor individual base" no Small Group, endereço não lido em dobro, foco na lista vinda do cache.

## 4. Arquivos e pastas criados

- `src/lib/location/providers.ts`
- `src/lib/location/nominatim.ts`
- `src/lib/location/location.test.ts`
- `src/app/api/location/search/route.ts`
- `src/components/plans/GroupPricing.tsx`
- `docs/localizacao.md`
- `docs/relatorios/16-simulador-final-planos-e-valores.md` (este relatório)

## 5. Arquivos modificados

- `src/content/types.ts` — bloco de tipos de planos reescrito (DurationId, GroupSizeId 1–4, FrequencyId com 4x, `PlanPricing`, `DistanceSurchargeRule`, `PlanLocationLabels`, rótulos novos).
- `src/content/site.ts` — bloco `plans` com preços reais, opções, textos da localização e mensagem.
- `src/content/privacy.ts` — configurador: Nominatim e cache temporário no lugar do Google.
- `src/lib/plan-builder.ts` — fluxo, `applyChoice`, `durationOptions`, `distanceSurcharge`, `personalPrice`, `groupPrice`, `quotePlan`, `formatMoney`, `priceNote`, resumo e mensagem.
- `src/lib/plan-builder.test.ts` — reescrito para a tabela real.
- `src/lib/places.ts` (+ `normalizeAddress`, comentário), `src/lib/places.test.ts`, `src/lib/api-guard.ts` (comentários).
- `src/components/plans/PlanBuilder.tsx`, `PlacePicker.tsx` (reescrito), `PlanResult.tsx` (reescrito), `PlanChoices.tsx`, `RouteScene.tsx` (linha reta + legenda), `DistanceReveal.tsx` (sem tempo de viagem).
- `src/components/sections/Plans.tsx` — sem `placesEnabled`.
- `src/app/globals.css` — estilos novos (preço nos cartões, Small Group, K30X, endereços, revelação, linha reta) e remoção de CSS morto.
- `.env.example` — `GEOCODING_CONTACT_EMAIL` (opcional); Google marcado como desativado.
- `docs/google-maps.md` — estado atual, ativação futura via providers, regra de distância.

## 6. Arquivos removidos

Nenhum.

## 7. Agentes utilizados

- `auditor` — revisão da etapa (somente leitura). Achados corrigidos conforme a seção 3.7.

## 8. Skills utilizadas

Nenhuma skill foi carregada explicitamente nesta etapa; as regras do CLAUDE.md (WCAG, LGPD, conversão ética, mobile) foram seguidas diretamente.

## 9. Dependências

Nenhuma dependência instalada, removida ou atualizada. Sem Google, sem bibliotecas de mapa, sem WebGL.

## 10. Verificações e testes

- `npx tsc --noEmit`: sem erros.
- `npm run lint`: sem erros nem avisos.
- `npm test`: **83 testes, 83 passaram** (inclui preços, bordas de distância 4,8/5/5,1/7/10/10,1/12/15/15,1/20/20,1,
  exemplos 2x 7 km → R$ 1.000, 4x 12 km → R$ 2.050, 2x 7 km 4 pessoas → 4.000/2.800/700, Haversine, Nominatim com
  fetch simulado: User-Agent, `countrycodes=br`, cache, intervalo ≥ 1 s, fila cheia, junção, falhas).
- `npm run check:content`: só pendências antigas e explícitas (CREF, responsável, envio do formulário etc.); nenhuma desta etapa.
- `npm run build`: sucesso; `/` estática, `ƒ /api/location/search` dinâmica.
- Rota real (servidor de produção local): busca real ao Nominatim com corpo UTF-8 devolveu 5 endereços de Goiânia com
  distância e `distanceKind: "straight-line"`; repetição veio do cache (~0,09 s); corpo inválido → 400; outra origem → 403.
- Navegador (Chrome headless via CDP, script no scratchpad; a busca foi **simulada no teste** com distâncias fixas de
  7 e 12 km para conferir preços, exceto na passada real):
  - **build anterior à auditoria:** 320, 375, 390, 414, 430, 768, 1024, 1280 e 1440 px + movimento reduzido +
    Nominatim real em 390 px ("Avenida T-63, Goiânia" → 5 endereços, 4 km, R$ 1.400/mês em 3x): **todas as
    verificações passaram**; CLS 0,000 (0,029 em 768 px); nenhum host externo chamado pelo navegador; console limpo
    exceto um aviso já existente do Hero (preload do pôster do vídeo).
  - verificado: preços nos cartões, resumo e CTA das planilhas, troca geral → personalizada descartando o plano, K30X
    (cartão, sem endereço, R$ 1.620 em 4x), validações (nome/endereço vazios sem chamar o servidor, erro de
    geocodificação com a mensagem pedida, "não encontrado"), atribuição OSM, cache do navegador, 4x 12 km → R$ 2.050,
    Small Group 1→4 (R$ 1.000 / 800 / 750 / 700 por pessoa, total R$ 2.800, progressão 01–04), resumo e mensagem do
    WhatsApp, voltar preservando escolhas, sem rolagem horizontal, sem alvos < 44 px.
  - encontrado e corrigido no navegador: a linha da cena era reiniciada a cada renderização (trajeto recriado) e
    sumia; após a correção, nova checagem "linha desenhada e estável" passou de 320 a 768 px.
  - **build final (após as correções da auditoria):** 320 e 375 px passaram inteiros (CLS 0,000, console limpo). As
    demais larguras **não foram reverificadas** nesse build: a primeira tentativa travou por instabilidade do Chrome headless e, em seguida, o
    sistema encerrou o servidor e a bateria por **falta de memória**. Não reiniciei por conta própria.
- Não verificado: leitor de tela real, dispositivos físicos, Core Web Vitals de campo.

## 11. Problemas encontrados

- O `curl` do Git Bash no Windows enviou "Goiânia" em Latin-1, e a busca voltou vazia — problema do teste, não do
  código (confirmado com log temporário, já removido); repetido com corpo UTF-8 e funcionou.
- Edições por shell perderam barras invertidas em regex (`/\s+/`, `\b`) duas vezes; detectado e corrigido com o Edit.
- Linha da cena reiniciando (ver seção 10), corrigida com `useMemo`.
- Chrome headless não abria com perfil em caminho relativo; resolvido com caminho absoluto.
- Pouca memória na máquina: servidor de teste e bateria final encerrados pelo sistema.
- O Nominatim é textual: para "Avenida T-63, Setor Bueno" devolveu ruas próximas, não a T-63 — por isso a pessoa
  confirma o endereço na lista, vendo a distância de cada um.

## 12. Decisões técnicas

- **Nominatim no servidor, não no navegador:** exigência da política (User-Agent, cache, limite) e privacidade
  (o navegador só fala com o próprio site). Alternativa (chamar do navegador) violaria a política.
- **Busca por botão, sem autocomplete:** a política proíbe autocomplete no serviço público.
- **Distância em linha reta (Haversine):** sem custo e sem chave; rotulada como estimativa em todo lugar. Alternativa
  (OSRM público) também tem limites de uso e não foi pedida.
- **Arredondar a 0,1 km antes de cobrar:** o valor exibido é o valor cobrado.
- **Linha reta na cena, não trajeto:** atende à proibição de rota falsa; a legenda diz que não é o caminho.
- **Desconto do grupo sobre (base + acréscimo):** conforme a ordem definida pelo cliente.
- **Providers trocáveis:** o Google entra no futuro implementando as mesmas interfaces na rota `/api/location/search`.

## 13. O que NÃO foi realizado

- Reverificação de todas as larguras no build final (só 320 e 375 px), por falta de memória (seção 10).
- Teste com leitor de tela e em aparelhos reais.
- Teste automatizado da rota `/api/location/search` (só verificação manual com `curl`).
- Nenhum commit, push ou deploy. Nenhuma alteração no Hero, Objetivos, Método Khoury, número do WhatsApp ou origem K30X.

## 14. Pendências

- **Distância máxima de atendimento (decisão do cliente):** a busca aceita todo o Brasil; um endereço muito distante
  geraria um valor extrapolado pela regra (ex.: ~900 km → ~R$ 18.900/mês). Definir um raio máximo e o que mostrar
  acima dele ("fora da área / consultar"). Não implementado para não inventar regra.
- Revisão jurídica dos textos de privacidade (envio ao Nominatim/OSMF, possível transferência internacional, cache de 24 h).
- Definir `NEXT_PUBLIC_SITE_URL` e, de preferência, `GEOCODING_CONTACT_EMAIL` no ambiente de produção (User-Agent do Nominatim).
- Para tráfego alto ou hospedagem com muitas instâncias: considerar fornecedor de geocodificação pago/instância própria
  ou cache/limitador compartilhado (ver `docs/localizacao.md`).
- Reexecutar a bateria de navegador em todas as larguras no build final quando houver memória livre.
- Opcionais do auditor ainda não feitos: remover o estágio "waiting"/prop `settled` da `RouteScene`; `isComplete` só é usado em testes.

## 15. Próxima etapa

Aguardar o cliente sobre o raio máximo de atendimento; depois, reexecutar a verificação visual completa e seguir para a
próxima fase do fluxo (SEO / Performance / Mobile QA, conforme `docs/fluxo-de-trabalho.md`). Não iniciada automaticamente.

## 16. Estado atual do projeto

- Site Coach Khoury em Next.js 16.3.6 com Hero, Objetivos, Método, Antes e Depois e o **simulador final de Planos e
  Valores** com preços reais, Small Group, localização via Nominatim + linha reta e WhatsApp dinâmico.
- Google desligado e preservado para o futuro; nenhuma chave necessária.
- Typecheck, lint, 83 testes e build passando. Verificação de navegador completa no build anterior à auditoria e em
  320 e 375 px no build final.
- Servidores de teste encerrados (pelo sistema, por memória). Para ver o site: `npm run start` (após `npm run build`).
- Sem commit, push ou deploy.
