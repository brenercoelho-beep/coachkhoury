# Relatório da Etapa

## 1. Objetivo

Etapa declarada pelo usuário ("Atualizações de conteúdo, experiência e captação"), com sete frentes:
1. trocar "Como treinar" por **Orçamento** no menu e no título da seção, com âncora estável;
2. reformular o **Método Khoury** em cinco etapas interativas;
3. criar o **slogan final** revelado pelo scroll;
4. preparar o **Material gratuito** (planilha de 14 dias) com download hospedado no site, captura de nome/e-mail e
   consentimento de marketing separado, **sem** PDF fictício e sem integração inventada;
5. corrigir o link do **Instagram**;
6. exibir o **CREF**;
7. inspecionar as **fotos** e preparar o site para receber fotos de musculação.

Observação sobre a numeração: o pedido dizia "depois do relatório 16", mas já existiam o 17 e o 18. Pela regra do
CLAUDE.md (seção 22), este relatório recebe o próximo número livre: **19**.

## 2. Data

2026-10-09 (comando `Get-Date -Format yyyy-MM-dd`, PowerShell).

## 3. O que foi realizado

### Arquivos analisados antes de alterar
`package.json`, `CLAUDE.md`, relatório 18, `src/content/site.ts`, `src/content/types.ts`, `src/content/privacy.ts`,
`src/app/page.tsx`, `src/app/globals.css`, `src/brand/tokens.css`, `next.config.ts`, `.env.example`, `.gitignore`,
`src/components/sections/{Method,LeadMagnet,FinalCta,Plans}.tsx`, `src/components/forms/LeadForm.tsx`,
`src/components/layout/{SiteHeader,MobileMenu,SiteFooter}.tsx`, `src/components/ui/{Reveal,SectionHeader}.tsx`,
`src/components/media/EditorialPhoto.tsx`, `src/components/plans/PlanBuilder.tsx` (trechos),
`src/lib/{lead-validation,api-guard}.ts` e testes, `src/app/api/location/search/route.ts`,
`scripts/check-pending-content.mjs`, `docs/{arquitetura,planejamento,identidade-visual,google-maps,localizacao}.md`,
as quatro fotos de `public/media/khoury/images/` (abertas e vistas uma a uma) e a documentação do Next instalada
(`node_modules/next/dist/docs/.../output.md`, sobre `outputFileTracingIncludes`).

### 1. Orçamento
- Menu: "Como treinar" → **"Orçamento"**, `href: "/#orcamento"` (desktop e menu mobile leem a mesma lista).
- Seção de planos: `id` `treinamento` → **`orcamento`** (único na página), título → **"Orçamento"**. O eyebrow
  "Planos & experiências" e a introdução foram mantidos.
- O botão "PLANOS E VALORES" do Hero passou a apontar para `/#orcamento` (só o `href` mudou no conteúdo; nenhum
  arquivo do Hero foi alterado).
- O título não pergunta mais "Escolha como você quer treinar.". Por isso o `h3` da primeira tela do configurador,
  que tinha esse texto e era só para leitores de tela, ficou **visível**, com espaço abaixo dele.
- O cabeçalho fixo não cobre o destino, graças à regra global existente `[id] { scroll-margin-top }` e ao scroll suave
  já existente (desligado com movimento reduzido).
- Referências atualizadas: `src/lib/cta.test.ts`, `docs/google-maps.md`, `docs/localizacao.md`, `docs/planejamento.md`.

### 2. Método Khoury — cinco etapas interativas
- As cinco etapas fornecidas foram registradas em `site.ts`: Questionário de anamnese, Avaliação biomecânica,
  Avaliação de dados médicos, Estruturação do programa e Aplicação das aulas. A 03 termina com "Não substitui
  avaliação nem diagnóstico médico.".
- Novo `MethodSteps.tsx`, baseado no padrão de **abas da WAI-ARIA**:
  - cada aba mostra um número e um segmento de barra; juntos, os segmentos indicam o progresso
    (etapas anteriores em preto, a atual em vermelho);
  - os títulos aparecem nas abas a partir de 768 px; no celular as abas mostram só o número e o nome continua
    disponível para leitores de tela;
  - o painel ativo traz o número grande em vermelho, o título e a explicação;
  - teclado: setas (com volta ao início), Home e End;
  - botões "Etapa anterior"/"Próxima etapa" de 44×44 px com `aria-disabled`, para não perder o foco;
  - o contador "Etapa 02 de 05" é uma região `aria-live` (ajuste da auditoria).
- Transição só em CSS: a etapa que sai perde opacidade e desce; a que entra sobe com uma escala leve (0,985 → 1), e o
  número chega antes do texto. Todos os painéis ocupam a mesma célula do grid, então a troca não move a página (CLS).
  Com movimento reduzido, a troca é imediata.
- Introdução do Método atualizada ("Cinco etapas, da primeira conversa às aulas. Cada uma orienta a seguinte.").
  O manifesto existente foi mantido.

### 3. Slogan final
- Nova seção `#encerramento` (`Closing.tsx`), **depois** do CTA vermelho de contato e antes do rodapé, sem CTA próprio:
  a chamada final já existe na seção anterior.
- O slogan exato aparece em quatro linhas intencionais: VENHA POR / **METAS** (em vermelho) / E NÃO POR / NECESSIDADE!
- O texto complementar entra depois, com **"liberdade de escolha"** em destaque e um sublinhado vermelho que se desenha.
- `ScrollProgress.tsx` publica `--p` (0 → 1) conforme a seção sobe na tela:
  - lê a posição uma vez por quadro (rAF), só enquanto a seção está visível, e não prende o scroll;
  - no fim da página, `--p` vira 1 (correção da auditoria);
  - sem JavaScript ou com movimento reduzido, tudo aparece completo.
- Tamanho do slogan pelo token `--text-closing`: 31,7 px a 320 px e 37,6 px a 390 px, sem estourar a largura (medido).

### 4. Material gratuito — planilha de 14 dias
- Textos: "14 dias para sair da indecisão", "Comece com um plano de treino gratuito e dê o primeiro passo para
  construir sua rotina.", botão **"Quero minha planilha gratuita"**. Em Ferramentas, "plano de 7 dias" → "planilha de 14 dias".
- Pasta `public/material-gratuito/` criada só com `.gitkeep`. **Nenhum PDF foi criado.** O caminho planejado é
  `public/material-gratuito/planilha-treino-14-dias.pdf`.
- `LeadMagnet` (servidor) confere se o arquivo existe (`public-file.ts`). Sem ele, aparece o bloco
  **"Material em preparação"** e os campos e o botão ficam desativados (`fieldset disabled`).
- Formulário: nome e e-mail obrigatórios, checkbox de marketing **opcional e desmarcado**, texto de finalidade e link
  para a Política de Privacidade, honeypot.
- `POST /api/material-gratuito`, em ordem:
  1. confere a origem;
  2. aplica rate limit (5 pedidos por IP a cada 10 min);
  3. aceita só JSON de até 2 KB e checa o honeypot;
  4. valida nome e e-mail no servidor (mesma função do navegador);
  5. confere se o PDF existe; se não existir, responde **503**;
  6. se houver armazenamento configurado, grava o contato (e-mail como chave, consentimento com data e texto exibido);
  7. devolve a URL do download e diz se o contato foi guardado.

  O navegador então inicia o download e mostra uma mensagem que reflete exatamente essa resposta.
- **Armazenamento:** não há banco de dados, API nem serviço de e-mail no projeto. Foi criada a interface `LeadStore`
  (`src/lib/leads/store.ts`); `getLeadStore()` devolve `null`. Nada é guardado em `localStorage`, estado ou memória.
- `next.config.ts`: `outputFileTracingIncludes` leva `public/material-gratuito/**` junto da rota em hospedagem serverless.
- Política de Privacidade atualizada: nome e e-mail hoje não são guardados, o marketing é opcional com link de
  descadastro, e o IP fica em memória por até 10 min. Os pendentes de base legal e operadores foram atualizados.
- Documentação separada das quatro funções (download, armazenamento, consentimento e integração futura) em
  `docs/material-gratuito.md`.

### 5. Instagram
- `site.ts`: `@coachkhourytreinador`, `https://www.instagram.com/coachkhourytreinador/`.
- O único link de rede social do site fica no rodapé (o cabeçalho não tem redes), com `target="_blank"`,
  `rel="noopener noreferrer"` e o aviso "(abre em nova aba)" para leitores de tela.
- `docs/identidade-visual.md` foi atualizado: a arte "@khoury_crossfit" do PDF não é usada.
- Não existem outros perfis sociais, então nenhum foi alterado.

### 6. CREF
- `legal.professionalRegistry: "002265-G/GO"`: aparece no rodapé como "CREF: 002265-G/GO" (o placeholder sumiu).
- Também aparece discreto no Método, ao lado do botão: "Coach Khoury · CREF 002265-G/GO" (texto pequeno, cor
  secundária). O Hero não foi alterado.

### 7. Fotos
- As quatro fotos foram inspecionadas: todas são de **Cross Training/box** e **nenhuma mostra musculação**.
- Os arquivos são **`.webp`**, não `.jpg` como dizia o pedido.
- Nada foi substituído.
- `docs/fotos.md` registra:
  - onde cada foto é usada;
  - os nomes das fotos novas (`khoury-musculacao-01/02/03.webp`) e a distribuição sugerida;
  - requisitos de enquadramento e peso;
  - o passo a passo da troca (`src` + `object-position` em `site.ts`).

### Auditoria
- Agente `auditor`, só leitura: **"aprovado com ressalvas"**. Os itens 1 e 2 (de severidade média) e os itens 4 e 6
  (baixa) foram corrigidos e verificados; ver seção 11.

## 4. Arquivos e pastas criados

- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\sections\MethodSteps.tsx`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\sections\Closing.tsx`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\ui\ScrollProgress.tsx`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\app\api\material-gratuito\` (pasta) e `route.ts`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\lib\free-material.ts`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\lib\free-material.test.ts`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\lib\public-file.ts`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\lib\leads\` (pasta) e `store.ts`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\public\material-gratuito\` (pasta) e `.gitkeep` (vazio)
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\docs\material-gratuito.md`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\docs\fotos.md`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\docs\relatorios\19-conteudo-experiencia-e-captacao.md` (este relatório)

## 5. Arquivos modificados

- `src/content/types.ts`: `stepLabels` no Método; novo modelo de `LeadMagnetContent` (arquivo, finalidade,
  consentimento, rótulos); `TextSegment`, `ClosingContent`, `closing?`.
- `src/content/site.ts`: Instagram, menu, âncora e título do Orçamento, `href` do CTA do Hero, etapas e textos do
  Método, Material gratuito, Ferramentas (14 dias), `closing` e CREF.
- `src/content/privacy.ts`: dados coletados, finalidade, IP/rate limit, pendentes de base legal e operadores.
- `src/components/sections/Method.tsx`: usa `MethodSteps` e mostra o CREF.
- `src/components/sections/LeadMagnet.tsx`: confere o arquivo no servidor e passa `available` ao formulário.
- `src/components/forms/LeadForm.tsx`: reescrito para nome + e-mail + marketing opcional, chamada à API, download e
  estados honestos.
- `src/components/plans/PlanBuilder.tsx`: `h3` da tela "Método" visível (antes `sr-only`), com margem inferior.
- `src/app/page.tsx`: `<Closing />` depois de `<FinalCta />`; comentário da jornada.
- `src/app/globals.css`:
  - tokens `--text-closing`;
  - seções "Método: etapas em abas", "Encerramento" e "Material gratuito";
  - linhas em branco duplicadas foram reduzidas a uma no arquivo todo, sem efeito visual.
- `src/lib/lead-validation.ts` e `src/lib/lead-validation.test.ts`: validação nome + e-mail + `marketingConsent`,
  `parseLeadBody` e testes novos.
- `src/lib/cta.test.ts`: espera `/#orcamento`.
- `src/lib/api-guard.ts`: só o comentário (agora cita `/api/material-gratuito`).
- `next.config.ts`: `outputFileTracingIncludes`.
- `docs/arquitetura.md`, `docs/planejamento.md`, `docs/identidade-visual.md`, `docs/google-maps.md`,
  `docs/localizacao.md`: referências atualizadas.
- Artefatos gerados por ferramentas (não editados à mão): `.next/` e `tsconfig.tsbuildinfo`.

## 6. Arquivos removidos

Nenhum arquivo foi removido.

## 7. Agentes utilizados

- `auditor`: revisão independente da etapa, só leitura. Veredito: **aprovado com ressalvas**.

## 8. Skills utilizadas

- `relatorio-etapa`: modelo e regras deste relatório.
- Nenhuma outra skill foi carregada explicitamente. As regras do CLAUDE.md sobre acessibilidade, LGPD, nicho fitness e
  performance foram seguidas diretamente.

## 9. Dependências

Nenhuma dependência foi instalada, atualizada ou removida nesta etapa. Nenhum serviço externo foi contratado ou
configurado.

## 10. Verificações e testes

Todos executados de fato, com o resultado final depois das correções da auditoria:

| Verificação | Resultado |
|---|---|
| `npm run typecheck` | passou |
| `npm run lint` | passou, sem avisos (um aviso de diretiva `eslint-disable` desnecessária apareceu e foi removido) |
| `npm test` | **107 testes, 107 aprovados, 0 falhas** (eram 98; +2 em `lead-validation`, +7 em `free-material`) |
| `npm run build` | passou; rota `ƒ /api/material-gratuito` criada; home estática |
| `npm run check:content` | **falha, como esperado**: lista os pendentes reais (controlador, CNPJ/CPF, e-mail LGPD, prova social, conteúdo da planilha, base legal, operadores, retenção) e `NEXT_PUBLIC_SITE_URL`. O CREF saiu da lista. |

Navegador: Chrome headless via CDP, servidor de produção local (`next start`), build final.

- **Orçamento (1440 px):**
  - o link do menu leva a `#orcamento`;
  - o topo da seção ficou em 88 px, abaixo do cabeçalho (73 px); o título "Orçamento" ficou em 270 px, visível;
  - há um único `#orcamento` na página.
- **Orçamento (menu mobile, 320 e 390 px):** o diálogo fecha e a seção fica em 80 px, abaixo do cabeçalho (65 px).
  O título fica mais abaixo por causa da faixa de foto já existente no topo da seção.
- **Método:**
  - 5 abas; clicar na 03 mostra só "Avaliação de dados médicos";
  - seta → leva à 04 e o foco acompanha; End → 05; seta → a partir da 05 volta à 01;
  - no meio da transição, a etapa que sai e a que entra têm opacidades intermediárias;
  - "Próxima" na etapa 05 tem `aria-disabled` e não muda nada;
  - alturas dos painéis: 269–273 px, com todos sobrepostos;
  - alvos: abas de 51×44 (320 px) e 64×44 (390 px); botões de 44×44;
  - depois da auditoria, o contador `aria-live="polite"` anuncia "Etapa 02 de 05: Avaliação biomecânica".
- **Slogan:**
  - `--p` = 0 → 0,2 → 0,4 → 0,6 → 0,8 → 1: as palavras passam de 0,1 a 1 de opacidade em sequência, e o texto
    complementar só aparece a partir de 0,65;
  - posição na página: contato → encerramento → rodapé;
  - nome acessível do `h2`: "Venha por metas e não por necessidade!";
  - em tela de 1280×2600 com scroll no fim, `--p` = 1 e tudo fica visível (correção da auditoria);
  - com movimento reduzido, `--p` não é definido, tudo tem opacidade 1, a transição do painel é 0 s e o scroll é `auto`.
- **Material sem o PDF:**
  - aparece "Material em preparação" e o `fieldset` está desativado;
  - checkbox de marketing desmarcado e não obrigatório;
  - API com dados inválidos: `400 {"fields":["name","email"]}`;
  - API com honeypot preenchido: `400`;
  - API com dados válidos: **`503 unavailable`**, ou seja, nenhum sucesso falso;
  - URL direta do PDF: `404`.
- **Instagram:** um link, `https://www.instagram.com/coachkhourytreinador/`, `target=_blank`, `rel="noopener noreferrer"`.
- **CREF:** rodapé "CREF: 002265-G/GO" e Método "Coach Khoury · CREF 002265-G/GO".
- **Rolagem horizontal:** nenhuma em 320, 390 e 1440 px (`scrollWidth` igual à largura, nenhum elemento passando da borda).
- **Capturas de tela conferidas visualmente:**
  - Método 1440/320;
  - Orçamento 1440;
  - Encerramento 1440/320;
  - Material 1440/320;
  - rodapé 390;
  - Hero 1440/390, no estado inicial da abertura cinematográfica, como antes.
- **Console:** só os 400/503/404 provocados de propósito pelos testes da API e um `favicon.ico` 404 já existente
  (não há favicon no projeto; pendência registrada no `docs/identidade-visual.md`).

**Não verificado:**
- o fluxo de **sucesso** do download no navegador e as mensagens de erro de validação do formulário no navegador
  (sem o PDF o formulário fica desativado; estão cobertos por testes unitários de `free-material` e `lead-validation`);
- larguras de 375, 414, 768, 1024 e 1280 px (só 1280 com altura de 2600 px, no teste do slogan);
- aparelhos reais, Safari/iOS, leitor de tela real;
- Lighthouse/Core Web Vitals;
- o trace do PDF em deploy serverless.

## 11. Problemas encontrados

- **Fotos são `.webp`, não `.jpg`.** A documentação usa os nomes reais.
- **Nenhuma foto de musculação no acervo.** Nada foi trocado; os nomes das fotos necessárias estão em `docs/fotos.md`.
- **O `check:content` falha** pelos pendentes reais do cliente (já acontecia antes).
- Na primeira versão, **o slogan quebrava por acaso no desktop** ("VENHA POR / METAS"). A quebra virou intencional,
  em quatro linhas.
- O título do configurador estava **colado nos cartões** e o **bloco "Material em preparação" estava sem estilo**
  (faltava CSS). Os dois foram corrigidos e conferidos no navegador.
- **Ambiente:** o Python não está instalado (as edições foram feitas com as ferramentas de arquivo). Um `next start`
  antigo, iniciado por esta sessão, ficou ocupando a porta 3107 e foi encerrado.
- **Auditoria:**
  - (média) slogan incompleto quando a página acaba antes de 30% → **corrigido**;
  - (média) troca pelos botões anterior/próxima sem anúncio → **corrigido**;
  - (baixa) texto "o download começou" → trocado por "deve começar em instantes";
  - (baixa) comentário desatualizado do `api-guard` → **corrigido**;
  - (baixa) checkbox de marketing visível sem armazenamento → **mantido**, porque o pedido exige o consentimento e
    a resposta diz que não houve inscrição;
  - (baixa) honeypot sem retorno → mantido;
  - (baixa) tom de "Não espere seu médico…" frente ao aviso de saúde → **mantido** (texto do cliente), registrado
    como pendência.

## 12. Decisões técnicas

- **Abas em vez de cartões expansíveis:**
  - um tópico ativo por vez e progresso visível;
  - padrão de teclado conhecido;
  - cabe na coluna ao lado da foto;
  - CSS puro para as transições, sem biblioteca nova;
  - os painéis sobrepostos evitam CLS.
- **Slogan com variável de scroll em vez de GSAP/ScrollTrigger ou `animation-timeline`:** a variável funciona em
  todos os navegadores, não prende a página, custa uma leitura por quadro e tem padrão seguro (`--p` = 1 sem JS).
  O GSAP continua só na abertura do Hero.
- **Slogan depois do CTA vermelho:** é o encerramento literal da página, e o pedido proíbe um CTA novo quando já
  existe chamada final.
  - Alternativa considerada: colocar o slogan antes do CTA, como argumento para a ação.
  - Para trocar, basta mudar a ordem em `page.tsx`.
- **Disponibilidade do PDF decidida no build** (página estática) **e conferida de novo pela rota a cada pedido.**
  Colocar o PDF exige gerar o build e publicar de novo, o que já é necessário para arquivos de `public/`.
- **Download e captura separados:**
  - o download não depende de marketing nem de armazenamento;
  - uma falha do provedor não bloqueia o download, mas a resposta diz que nada foi guardado;
  - o consentimento só vale como `true` explícito e é gravado com o texto e a data.
- **Sem armazenamento, nada é guardado:** nem `localStorage`, nem memória, nem arquivo local. A interface `LeadStore`
  define o contrato para um adaptador futuro.
  - Também não foi implementado um adaptador genérico de webhook, porque não haveria destino real para testá-lo.
- **Lógica da rota em `lib/free-material.ts` com dependências injetadas:** dá para testar todo o fluxo sem Next e sem
  disco.
- **Âncora `orcamento`** em vez de manter `treinamento`: o pedido exige um id estável e coerente com o novo rótulo, e
  todas as referências internas foram atualizadas.

## 13. O que NÃO foi realizado

- Nenhum PDF foi criado, nem mesmo de teste. O fluxo de sucesso não foi exercitado no navegador.
- Nenhuma integração de armazenamento ou e-mail foi implementada, contratada ou configurada.
- Nenhuma foto nova foi adicionada; nenhuma foto existente foi trocada.
- O Hero e a abertura cinematográfica não foram alterados.
- Commit, push e deploy: não realizados (a pasta não é repositório git).
- Os testes de larguras e dispositivos listados em "Não verificado" (seção 10) não foram feitos.

## 14. Pendências

- **PDF:** colocar em `public/material-gratuito/planilha-treino-14-dias.pdf`, gerar o build, publicar e testar o
  download real (incluindo Safari/iOS).
- **Armazenamento de contatos:**
  - escolher a ferramenta (preferência: e-mail marketing com API e descadastro);
  - implementar o adaptador `LeadStore`;
  - criar a variável de ambiente só de servidor;
  - atualizar a política (operador, retenção, base legal) com revisão jurídica;
  - passo a passo em `docs/material-gratuito.md`.
- **Conteúdo da planilha** ("O que você recebe"), hoje pendente.
- **Fotos de musculação:** `khoury-musculacao-01/02/03.webp` em `public/media/khoury/images/` (ver `docs/fotos.md`).
- **Tom do texto de encerramento** frente ao aviso de saúde: revisão sugerida com o cliente (`fitness-ux`, se desejado).
- **Testes que faltam:** 375/414/768/1024 px, aparelhos reais, leitor de tela e Core Web Vitals.
- **Favicon** (já pendente antes desta etapa).

## 15. Próxima etapa

Receber do cliente o PDF da planilha, as fotos de musculação e a decisão sobre a ferramenta de e-mail. Depois disso:
ativar o download, implementar o armazenamento e testar em dispositivos reais. Não foi executada automaticamente.

## 16. Estado atual do projeto

- **Menu e seção:** "Orçamento" no menu e na seção de planos, com âncora `#orcamento`.
- **Método Khoury:** cinco etapas reais em abas acessíveis e animadas, com o CREF ao lado do botão.
- **Encerramento:** slogan final revelado pelo scroll depois do contato.
- **Instagram:** `@coachkhourytreinador`.
- **CREF:** 002265-G/GO, no rodapé e no Método.
- **Material gratuito:** formulário nome + e-mail + marketing opcional, validado no servidor, em estado
  **"Material em preparação"** (o PDF ainda não existe). O contato **não é guardado** (sem armazenamento configurado),
  e a interface e a política dizem isso.
- **Fotos:** quatro, todas de Cross Training; as de musculação estão documentadas e faltam.
- **Verificações:** typecheck, lint, 107 testes e build passando; verificação em navegador no build final (320/390/1440).
- **Auditoria:** aprovada com ressalvas; os itens de severidade média foram corrigidos.
- Google desligado e preservado. Sem commit, push ou deploy.
