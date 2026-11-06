# 15 — Google pendente, sem faturamento

## 1. Objetivo

Deixar o configurador de Planos & Valores 100% apresentável e funcional **sem** `GOOGLE_MAPS_API_KEY` e sem
qualquer gasto com Google Cloud, mantendo a integração com o Google pronta para uma ativação futura (bastando
configurar a chave e gerar o build de novo). Sem chave, não pode haver:
- chamada ao Google;
- erro no console;
- mensagem técnica;
- distância, tempo ou rota inventados.

## 2. Data

2026-10-07 (obtida do sistema com `date +%Y-%m-%d`).

## 3. O que foi realizado

### Comportamento sem Google (estado atual do site)

- **Decisão no servidor:** `Plans.tsx` calcula `isPlacesEnabled(process.env)` e passa **só um booleano** ao
  configurador. Sem chave, o navegador **não faz nenhuma requisição** de localização: nem a `/api/places/*`,
  nem ao Google.
- **"Outro box / academia" → "Onde vamos treinar?":** formulário no mesmo estilo da busca (linha sublinhada) com:
  - "Nome da academia ou box", obrigatório, com a dica "Obrigatório, com pelo menos 3 letras.";
  - "Endereço (opcional)";
  - o botão "Confirmar local".
  - Se o nome faltar, aparece uma mensagem acessível (`role=alert`, `aria-invalid`, linha em vermelho) e o
    foco volta ao campo. Enter envia o formulário.
- **Confirmação do local:**
  - a camada sai com desfoque e entra a cena cinematográfica;
  - **K30X CrossFit** é a origem, um ponto real no centro do mapa, com os anéis;
  - o destino aparece pelo nome, com o endereço logo abaixo, **sem posição inventada e sem nenhuma linha**;
  - a câmera abre e assenta;
  - o cabeçalho passa a "Seu treino. Seu local. Seu investimento." e "O deslocamento até o local escolhido entra
    na finalização do seu atendimento.";
  - a composição final é "LOCAL DEFINIDO / DISTÂNCIA / **Calculada na finalização**";
  - **não há tempo de deslocamento.**
- **Sua experiência:**
  - Personal presencial;
  - Small group · N pessoas (ou Individual);
  - modalidade e frequência;
  - Outro box / academia;
  - Academia;
  - **Endereço** (linha nova);
  - **Distância: Calculada na finalização**;
  - X% de desconto;
  - Investimento — Valor a definir.
- **WhatsApp** (sem mudança em `buildWhatsAppUrl`, `buildPlanMessage`, `planCtaHref` nem no número):
  - Método, Formato, Pessoas e Desconto (quando aplicáveis), Treino, Frequência, Local, Academia, Endereço e
    "Investimento: Valor a definir";
  - **sem a linha de distância.**
- **Alterar local:** volta ao formulário vazio, com o foco no nome, e preserva todas as outras escolhas.
- **Movimento reduzido:** tudo direto, sem transição de câmera.
- **Texto da política de privacidade:** o envio ao Google agora só é citado "quando a busca automática estiver
  ativa"; sem ela, o local fica só na página e na mensagem que a pessoa envia.

### Comportamento com Google ativo (preservado)

Com a chave configurada no build, tudo continua como nos relatórios 13 e 14:
- busca automática (Places Autocomplete);
- rota real (Routes API) com polyline;
- desenho da rota;
- distância com contagem;
- tempo "aprox. X min de carro";
- mensagem com a distância.

Se o Google falhar na hora (fora do ar, cota esgotada), a pessoa segue com o local digitado e vê a mesma
composição "Calculada na finalização", sem mensagem técnica.

**Validado com valor fictício só no ambiente do comando de teste e a API interceptada no navegador: nenhuma
chamada ao Google.**

### Fallback criado

| Situação | Busca | Cena | Distância | WhatsApp |
|---|---|---|---|---|
| Sem chave (atual) | formulário nome + endereço | K30X + destino pelo nome, sem linha | "Calculada na finalização" | sem distância |
| Com chave, rota com trajeto | Google | rota real desenhada | valor real + tempo | com distância |
| Com chave, sem trajeto ou falha | Google ou local digitado | sem linha | valor real se houver; senão "Calculada na finalização" | com distância só se real |

### Ativação futura

Os passos estão em `docs/google-maps.md` e no `.env.example`:
1. configurar `GOOGLE_MAPS_API_KEY` (só no servidor);
2. habilitar Places API (New) e Routes API, com cota e alerta de orçamento;
3. **gerar o build/deploy de novo**, porque a página é estática e a presença da chave é lida no build.

## 4. Arquivos e pastas criados

- `docs/relatorios/15-google-pendente-sem-faturamento.md` (este relatório).

## 5. Arquivos modificados

- `src/lib/places.ts`: `isPlacesEnabled(env)` e o comentário de `origin-pending`.
- `src/components/sections/Plans.tsx`: passa `placesEnabled` (booleano) ao configurador.
- `src/components/plans/PlanBuilder.tsx`: repassa `placesEnabled`.
- `src/components/plans/PlacePicker.tsx`:
  - formulário sem Google;
  - `definePlace` e `confirmManual`;
  - status `pending` (no lugar de `unavailable`);
  - cena sempre presente;
  - composição "Calculada na finalização";
  - cabeçalho conforme o estado;
  - nenhuma requisição sem chave.
- `src/components/plans/RouteScene.tsx`: sem trajeto, faz a sequência sem desenho; a origem fica no centro; o destino aparece só pelo nome.
- `src/lib/plan-builder.ts`: `summaryRows` com a linha Endereço e com Distância "Calculada na finalização" quando não há valor.
- `src/content/site.ts`, `src/content/types.ts`:
  - novos rótulos;
  - `summaryLabels.address`;
  - removidos `routeUnavailable`, `pendingText` e `typed`.
- `src/content/privacy.ts`: texto condicionado à busca automática.
- `src/app/api/places/{autocomplete,distance}/route.ts`: a mesma regra de chave da página (`isPlacesEnabled`).
- `src/app/globals.css`:
  - estilos do formulário e da composição;
  - erro na linha do campo;
  - quebra de texto longo no resumo e no endereço;
  - removido o CSS `.pv-route*`, que ficou sem uso.
- `src/lib/places.test.ts`, `src/lib/plan-builder.test.ts`: testes novos.
- `docs/google-maps.md`, `.env.example`: modo sem Google, rebuild ao ativar, origem K30X configurada.

**Não alterados:**
- Hero, Objetivos, Método Khoury e demais seções;
- preços e estrutura comercial;
- número do WhatsApp e a lógica de mensagem e link;
- origem K30X CrossFit;
- rotas e cliente do Google (só a checagem da chave).

## 6. Arquivos removidos

Nenhum.

## 7. Agentes utilizados

`auditor` (somente leitura). Veredito: **aprovado com ressalvas**, sem achados críticos ou altos.

## 8. Skills utilizadas

Nenhuma carregada formalmente.

## 9. Dependências

Nenhuma instalada, removida ou atualizada.

## 10. Verificações e testes

**Comandos** (os 4 scripts pedidos existem no `package.json`):

| Comando | Resultado |
|---|---|
| `npm run test` | **72 testes, 17 suítes, 72 passaram** |
| `npm run lint` | sem erros nem avisos |
| `npm run typecheck` | sem erros |
| `npm run build` | compilado, 9 rotas |

Build final **sem chave**: `placesEnabled: false` no HTML gerado. Nenhum valor de chave, URL do Google ou o
valor fictício de teste no build.

**Testes unitários novos:**
- sem chave (ausente, vazia ou só espaços) → modo sem Google; uma variável `NEXT_PUBLIC_` não ativa;
- local informado sem Google:
  - resumo com Academia, Endereço e "Distância = Calculada na finalização";
  - mensagem com Academia, Endereço e "Investimento: Valor a definir", **sem distância, "km" ou "min"**;
  - escolhas preservadas.

**Navegador, modo sem Google REAL** (este ambiente, sem simulação), em 320, 360, 375, 390, 414, 430, 768, 1024,
1440 e 1920:
- **zero** requisições a `/api/places` e a domínios externos;
- console **limpo** (nem erro de rede);
- nenhum texto técnico (Google, API, chave, configuração, erro);
- formulário e validação, com o foco no campo;
- sequência da cena `origin → destination → open → drawn`, **sem etapa de desenho**;
- sem linha, sem ponto percorrendo e sem ponto de destino;
- origem "K30X CrossFit", destino e endereço;
- composição "LOCAL DEFINIDO | DISTÂNCIA | Calculada na finalização", sem número nem tempo;
- anúncio para leitor de tela e foco no título;
- CLS < 0,01;
- sem overflow, sem texto cortado, sem controle abaixo de 44 px.

**Em 390 e 1440:**
- resultado e mensagem completos;
- voltar do resultado;
- "Alterar local" com o formulário limpo e as escolhas preservadas;
- Box Khoury sem academia.

**Casos extras:**
- texto longo sem espaços a 320 px, sem vazar;
- movimento reduzido, com tudo imediato;
- regressão do WhatsApp (4 CTAs + clique no número oficial), sem falhas.

**Navegador, modo com chave (estrutural):** build temporário com valor fictício **só no ambiente do comando**,
API do site interceptada no navegador e nenhuma chamada ao Google. Em 375 e 1280:
- busca;
- "Calculando sua experiência";
- rota desenhada da origem ao destino;
- contagem até 12,8 km;
- "aprox. 24 min de carro".

Depois, o build foi refeito **sem** chave.

**Não verificado:** Google real (sem chave, por decisão), celular físico, leitor de tela real.

## 11. Problemas encontrados

- Edições pelo shell perderam a barra invertida de uma expressão regular: o endereço ficava "Rua de **Te te**"
  (a letra "s" era removida). O teste de navegador detectou o problema. Corrigido e conferido nos demais pontos
  editados.
- Dois roteiros de teste quebraram com `\n` convertido em quebra de linha. Corrigidos.
- Achados da auditoria (seção 12).

## 12. Decisões técnicas

- **Disponibilidade decidida no build** (servidor → booleano), e não por uma chamada de "status" do navegador.
  Assim não há requisição nem erro de console sem a chave. Em troca, ativar ou desativar a chave exige um novo
  build/deploy (documentado).
- **Sem Google, a cena continua**, mas sem linha: a origem é um ponto real; o destino não ganha posição
  inventada.
- **"Calculada na finalização"** em todo caso sem distância real, inclusive com o Google ativo e falha na hora,
  para não haver mensagem técnica.
- **Endereço opcional e livre** (só espaços normalizados), e nome obrigatório.

**Achados da auditoria e correções:**
1. `docs/google-maps.md` desatualizado (origem pendente, "reiniciar basta", texto do modo sem chave) → **corrigido**.
2. Campo obrigatório e opcional sem indicação → **corrigido** ("Endereço (opcional)" e dica no nome).
3. Endereço curto descartado → **corrigido** (aceita qualquer texto).
4. Texto longo sem espaços poderia vazar → **corrigido** e verificado a 320 px.
5. Checagem da chave diferente entre rotas e página → **unificada** (`isPlacesEnabled`).
6. Cabeçalho incoerente com distância real sem trajeto → **corrigido**.
7. Comentário do `.env.example` → **corrigido**.
8. Erro só na cor do cursor → **corrigido** (a linha do campo fica vermelha).

A auditoria não foi repetida depois das correções. Elas foram verificadas pelos testes (72), lint, typecheck,
build e pela bateria de navegador.

## 13. O que NÃO foi realizado

- Ativação do Google Cloud, faturamento ou chave: por decisão do usuário.
- Teste com o Google real.
- Nenhuma mudança na estrutura comercial, nos preços ou nas outras seções.
- Nova auditoria após as correções.
- Commit, push e deploy.

## 14. Pendências

- Quando quiser ativar o Google: chave, APIs, cota e orçamento, **novo build/deploy** e teste real (busca, rota,
  distância, tempo, WhatsApp) em desktop e celular.
- Regra comercial de preço por distância e tabelas de preço (desde os relatórios 10 e 13).
- Confirmar se a opção "Box Khoury" deve se chamar "K30X CrossFit".
- Revisão jurídica da política de privacidade.
- Itens herdados: menu "Como treinar", `finalCta.text`, intenção `programs` sem uso.

## 15. Próxima etapa

Definida pelo usuário. Sugestões:
- validação em celular físico do fluxo sem Google;
- cadastro dos preços;
- ativação do Google quando houver decisão.

## 16. Estado atual do projeto

- Site do Coach Khoury **apresentável e funcional sem gasto com Google**:
  - o configurador de Planos & Valores funciona de ponta a ponta com o local informado pela pessoa;
  - a cena cinematográfica parte da K30X CrossFit;
  - a distância aparece como "Calculada na finalização";
  - o resultado é completo e o WhatsApp leva todas as escolhas.
- A integração com o Google (busca, Routes, polyline, rota animada) segue no código, pronta para ativar com a chave
  e um novo build.
- 72 testes, lint, typecheck e build passando.
- 20 pendências de conteúdo antes de publicar (`npm run check:content`).
- Sem commit, push ou deploy.
