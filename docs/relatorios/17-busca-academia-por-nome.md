# 17 — Busca da academia pelo nome (UX da localização)

## 1. Objetivo

Ajustar **somente a experiência de entrada da localização** do simulador (Personal presencial → Outro box / academia):
a pessoa passa a procurar pelo **nome** do box ou academia, sem precisar informar rua, número, bairro ou CEP. O
endereço vira informação de resultado. Sem Google, mantendo Nominatim/OpenStreetMap no servidor, Haversine, regras
comerciais, Small Group, WhatsApp e animações.

## 2. Data

2026-10-08 (obtida do sistema com `date +%Y-%m-%d`).

## 3. O que foi realizado

### 3.1 Problema da UX anterior

A tela pedia "Nome do box / academia" **e** "Endereço" (obrigatório). O nome servia só para exibição; a busca era
pelo endereço. Quem só sabe o nome da academia ("Smart Fit") precisava descobrir e digitar a rua.

### 3.2 Nova experiência

1. Em "Outro box / academia": **ONDE VAMOS TREINAR?** / "Seu treino. Seu local. Seu investimento."
2. Campo único: rótulo "Digite o nome do box ou academia", placeholder "Ex.: Smart Fit, K30X, Bluefit...", ícone de
   busca, botão **BUSCAR ACADEMIA**. Nenhum campo de endereço na entrada.
3. Ao tocar no botão (ou Enter): uma linha de luz varre a área dos resultados enquanto busca; os resultados entram em
   sequência (desfocado → nítido). Com `prefers-reduced-motion`, sem animação.
4. Lista premium com até 5 locais: **NOME** (caixa alta), endereço curto "Rua · Bairro · Cidade/UF", **DISTÂNCIA
   ESTIMADA** e **SELECIONAR →** (o cartão inteiro é um botão). Várias unidades: "Escolha a unidade certa", nada é
   escolhido automaticamente. Um único resultado: "Encontramos este local", com o cartão destacado.
5. Ao selecionar: a cena existente (linha reta entre a K30X e o local) e a revelação **LOCAL DEFINIDO / nome /
   endereço curto / DISTÂNCIA ESTIMADA / "Distância geográfica em linha reta a partir da K30X CrossFit." /
   investimento**. Daí em diante, o fluxo não mudou (Continuar → pessoas, se Small Group → resultado → WhatsApp).
6. **Não encontrado:** "NÃO ENCONTRAMOS ESSE LOCAL" / "Confira o nome da academia ou tente uma busca mais
   específica." / **TENTAR NOVAMENTE** (foco volta ao campo) e, como alternativa opcional, **Buscar pelo endereço da
   academia** (para academias que não estão cadastradas no OpenStreetMap). No modo endereço, "Buscar pelo nome" volta.
7. **"K30X" digitado:** não vai ao servidor; aparece "A K30X CrossFit é o box do Khoury: escolha essa opção, sem
   acréscimo de deslocamento." com o botão **Treinar na K30X CrossFit**, que marca a opção K30X (cartão com Box do
   Khoury, Av. Madrid, quadra 75 - lote 06, St. Faiçalville, Goiânia - GO; 2x R$ 720 / 3x R$ 1.240 / 4x R$ 1.620).
   Os nomes que disparam esse atalho ficam no conteúdo (`location.originAliases: ["K30X"]`).

### 3.3 Busca por nome no Nominatim (servidor)

- `POST /api/location/search` com `{ query, kind }`: `kind` `"establishment"` (padrão; nome com 3–120 caracteres) ou
  `"address"` (alternativa; 5–200). Outro valor → 400.
- Nome: 1ª busca só dentro de uma caixa de ~65 km em torno da K30X (`viewbox` + `bounded=1`), o que prioriza Goiânia
  e região sem a pessoa digitar cidade; se vazia, 2ª busca no Brasil todo (`countrycodes=br`).
- `addressdetails=1`: cada resultado traz o nome cadastrado e o endereço curto montado de rua, número, bairro,
  cidade e UF (`shortAddress`).
- Mantidos: User-Agent, fila de 1 pedido/s (agora reservando 2 vagas para a busca por nome), espera máxima de 5 s,
  junção de buscas iguais, cache de 24 h (chave por tipo de busca), rate limit por IP, mesma origem, atribuição OSM.
- Navegador: busca só no envio do formulário, nunca por tecla; cache por tipo durante a visita; tempo limite de 15 s
  com `setTimeout` (compatível com Safari do iOS 16).

### 3.4 Auditoria (agente `auditor`) e correções

Veredito: **aprovado com ressalvas**, nada crítico ou alto. Corrigidos:
- `AbortSignal.any` (não existe no Safari < 17.4) → `setTimeout` + `abort()`, distinguindo tempo esgotado de cancelamento;
- modo endereço sem volta → botão "Buscar pelo nome"; "Tentar novamente" foca o campo do modo atual;
- detecção da K30X pela primeira palavra do nome da origem (frágil em outro cliente) → `originAliases` no conteúdo;
- `kind` inválido aceito em silêncio → 400;
- fila contava 1 pedido por busca de nome (pode ser 2) → reserva 2 vagas;
- nome salvo no modo endereço podia mudar após a busca → guardado no momento da busca;
- política de privacidade: inclui o nome buscado no cache e o IP mantido só em memória (~1 min) para o limite de
  pedidos; aviso do campo: "Não enviamos nada que identifique você." (em vez de "nenhum dado pessoal");
- comentários e documentação desatualizados; classe sem CSS (`pv-place-head`) removida;
- sugestões aplicadas: "(abre em nova aba)" para leitor de tela no link de atribuição; "Buscar pelo endereço" só em
  "não encontrado" (não em erro de rede).
- Não aplicado (baixo): mover o foco pós-busca para um `useEffect` em vez de `requestAnimationFrame` — funciona nos testes.

## 4. Arquivos e pastas criados

- `docs/relatorios/17-busca-academia-por-nome.md` (este relatório).

## 5. Arquivos modificados

- `src/components/plans/PlacePicker.tsx` — entrada reescrita (nome, resultados, não encontrado, alternativa por endereço, atalho K30X); cena e revelação mantidas (+ endereço curto na revelação).
- `src/components/plans/PlanBuilder.tsx` — `chooseOrigin` (atalho para a K30X) e novas props do `PlacePicker`.
- `src/lib/location/providers.ts` — `GeocodingKind`, `name` e `address` em `GeocodedPlace`.
- `src/lib/location/nominatim.ts` — busca por nome (região → Brasil), `addressdetails`, `shortAddress`, fila com 2 vagas.
- `src/lib/location/location.test.ts` — testes de nome/endereço curto e da busca em duas etapas.
- `src/app/api/location/search/route.ts` — `kind` (nome/endereço), validação.
- `src/content/types.ts`, `src/content/site.ts` — textos da nova entrada, `originAliases`, legenda da distância.
- `src/content/privacy.ts` — texto do configurador e do Nominatim.
- `src/app/globals.css` — lista de resultados, varredura, aviso, empilhamento em telas estreitas; removido CSS sem uso (`.pv-suggestion*`, `.pv-scene-address`, `.pv-search-status`).
- `docs/localizacao.md` — busca por nome, cobertura do OSM, cache de resultado vazio.

## 6. Arquivos removidos

Nenhum.

## 7. Agentes utilizados

- `auditor` — revisão da etapa (somente leitura); achados tratados na seção 3.4.

## 8. Skills utilizadas

Nenhuma carregada explicitamente.

## 9. Dependências

Nenhuma instalada, removida ou atualizada. Sem Google, sem mapa, sem biblioteca nova.

## 10. Verificações e testes

- `npx tsc --noEmit`: sem erros. `npm run lint`: sem erros. `npm test`: **85/85**. `npm run build`: sucesso.
- Sondagem direta do Nominatim antes de implementar (5 chamadas, ≥ 1,5 s entre elas), para conhecer a cobertura real.
- Navegador (Chrome headless via CDP, servidor de produção local, build final), script `name-check.mjs` no scratchpad:
  - **Buscas reais** (Nominatim, via servidor), 390 px:
    - "Smart Fit" → 1 local: Smart fit · Avenida T-4 · Serrinha · Goiânia/GO · 6,3 km ("Encontramos este local");
    - "Bluefit" (várias unidades) → 3: Jardim Europa 4,3 km; Setor Oeste 8,5 km; Setor Central 11,4 km — nada
      escolhido automaticamente; escolhida a 2ª: revelação com nome, endereço, 8,5 km, legenda exata e
      **R$ 1.000/mês** (R$ 900 + R$ 100, 2x); WhatsApp com academia, endereço e "(linha reta)";
    - nome inexistente → "Não encontramos esse local" + texto + "Tentar novamente" (foco no aviso; depois no campo);
    - "K30X" → **nenhuma chamada ao servidor**; atalho marca a K30X; resultado **R$ 720/mês** (2x).
  - **Digitar letra a letra "Smart Fit" (com pausas): 0 chamadas;** 1 chamada só após "Buscar academia", com
    `kind: "establishment"`.
  - **Simuladas** (resposta de teste com 7 e 12 km) em 390 e 1280 px: 2x a 7 km = R$ 1.000; Small Group 01–04 =
    R$ 1.000 / 800 / 750 / 700 por pessoa; WhatsApp com academia, "7 km (linha reta)" e "R$ 700/mês"; CLS 0,000.
  - Alternativa por endereço: abre o campo com foco; "Buscar pelo nome" volta ao campo do nome.
  - **Layout** em 320, 375, 430, 768 e 1440 px (entrada, resultados, local definido): sem rolagem horizontal, nada
    fora do palco, alvos ≥ 44 px. Ajustes feitos a partir das capturas: "11,4 km" não quebra mais; aviso de
    privacidade afastado da lista; em < 384 px, distância e "Selecionar" empilhados.
  - Navegador não chamou nenhum host externo; console limpo.
- Não verificado: leitor de tela real, Safari/iOS real, aparelhos físicos.

## 11. Problemas encontrados

- **Cobertura do OpenStreetMap em Goiânia é parcial:** "Smart Fit" tem só 1 unidade cadastrada (a rede tem mais na
  cidade) e "K30X" não está cadastrada. Academias ausentes do OSM não aparecem pelo nome — por isso existe a
  alternativa por endereço. Não é possível corrigir isso no código sem outro fornecedor.
- Edição por shell perdeu barras de regex de novo (falhou sem alterar arquivos) e uma regex ficou com caracteres
  combinantes literais; refeito com Edit/script em arquivo.
- Em 320 px, "12 km" encostava em "Selecionar" (não detectado pela checagem automática; visto na captura) → empilhado.
- O link de atribuição ficava com altura no limite de 44 px (arredondamento) → 48 px.

## 12. Decisões técnicas

- **Região primeiro, Brasil depois:** prioriza Goiânia sem obrigar a cidade e sem descartar quem treina fora; a
  alternativa (anexar ", Goiânia" ao texto) quebraria buscas como "Smart Fit Aparecida de Goiânia".
- **Botão, sem autocomplete:** exigência da política do Nominatim e do pedido.
- **Atalho da K30X no navegador:** a K30X não está no OSM e tem preço próprio; buscá-la em "Outro box" levaria a um
  "não encontrado" ou a cobrar deslocamento indevido.
- **Endereço só como alternativa:** mantém o fluxo funcionando para academias não cadastradas sem voltar a exigir rua.
- **Nome exibido = nome cadastrado no OSM** (ex.: "Smart fit"), não o texto digitado, para identificar a unidade.

## 13. O que NÃO foi realizado

- Nenhuma alteração em preços, regras de distância, Small Group, K30X, WhatsApp, Google (preservado e desligado).
- Teste em Safari/iOS real e com leitor de tela.
- Nenhum commit, push ou deploy.

## 14. Pendências

- **Cobertura do OSM:** para o cliente, vale cadastrar a K30X e conferir academias parceiras em openstreetmap.org; ou,
  no futuro, um fornecedor com base comercial (ex.: Google Places, já preparado) — decisão de custo do cliente.
- Distância máxima de atendimento (pendência do relatório 16) continua em aberto: a 2ª busca (Brasil todo) pode trazer
  locais distantes com valor extrapolado pela regra.
- Revisão jurídica do texto de privacidade (inclui agora a menção ao IP em memória).
- O servidor da porta 3000 (iniciado fora desta sessão, PID 42780) continua com o build anterior em memória e precisa
  ser reiniciado para mostrar esta versão.

## 15. Próxima etapa

Conferência visual pelo cliente; decidir raio máximo de atendimento e cobertura de academias. Não iniciada automaticamente.

## 16. Estado atual do projeto

- Simulador de Planos e Valores completo; a localização agora é buscada pelo **nome** da academia (Nominatim no
  servidor, região de Goiânia primeiro), com endereço como resultado e alternativa por endereço.
- Typecheck, lint, 85 testes e build passando; verificação de navegador completa no build final (buscas reais,
  simuladas e layout de 320 a 1440 px).
- Google desligado e preservado. Sem commit, push ou deploy. Servidor de teste (3210) encerrado.
