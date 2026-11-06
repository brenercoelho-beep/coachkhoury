# Relatório da Etapa

## 1. Objetivo
Etapa de ajustes antes da publicação no Cloudflare Pages, a pedido do usuário:
1. Preencher os dados do responsável no rodapé e na política de privacidade (sem CPF/CNPJ) e reescrever a política
   conforme o funcionamento real do site.
2. Apontar o botão do hero para a vitrine de depoimentos em vídeo, com o texto "VER RESULTADOS".
3. Tirar o cálculo de distância do simulador:
   - K30X com valor final;
   - outras academias com valor-base, adicional calculado pelo Coach e tabela discreta;
   - flag para ligar o cálculo no futuro.
4. Refazer a imagem de compartilhamento com a logo nova.
5. Limpar mídia sem uso, a página `/hero-test`, os componentes de laboratório, o `public/lab` e os docs
   desatualizados.
6. Varrer o site, ligar a indexação se não houver placeholder visível, rodar `check` e `build`, conferir o tamanho
   de `out/`, fazer a auditoria final e o commit "Ajustes pré-publicação" com os relatórios 24 e 25.

Também registra as duas trocas de logo feitas antes, no mesmo dia (commits `a67d471` e `44590ef`): abertura;
cabeçalho, rodapé e favicon.

## 2. Data
2026-11-06, obtida com `date +%Y-%m-%d` (Bash).

## 3. O que foi realizado

### 3.1 Logo nova (commits `a67d471` e `44590ef`, antes desta etapa)
- **Arquivo:** `public/brand/logo-coach-khoury-halteres-vermelhos.svg`, com as camadas `letras-1` (COACH),
  `letras-2` (KHOURY), `barra-vermelho` e `barra-contorno`.
- **Abertura:**
  - mesma lógica e mesmo timing da animação anterior;
  - `barra-vermelho` e `barra-contorno` formam uma camada só;
  - o contorno (`outline`) virou opcional, porque o logo novo não tem essa camada;
  - brilho vermelho breve (cerca de 1,3 s, em tempo real) nas anilhas ao fim da montagem.
- **Cabeçalho, menu mobile e rodapé:** passaram a usar o mesmo arquivo (`site.brand.logo`).
- **Ícones:** `favicon.ico` (16/32/48), `icon.png` (512) e `apple-icon.png` (180) refeitos.
- **Logo e ícones antigos:** em `C:\Users\Brener\Documents\PROJETOS SITES\backup-fitness-premium\logo-antiga\`.

### 3.2 Dados do responsável e política de privacidade
- **Rodapé:**
  - "© 2026 Danillo Khoury Freitas · CREF: 002265-G/GO";
  - "Seus dados (LGPD): khoury.personal@gmail.com", como link `mailto:`.
- **CPF/CNPJ:** o placeholder foi removido. `legal.document` virou opcional e só aparece se preenchido.
- **Política:** reescrita em `src/content/privacy.ts` (texto completo abaixo).
- **Aviso no topo:** "Modelo em elaboração…" foi trocado por "Última atualização: 6 de novembro de 2026."

#### Texto final completo da política de privacidade

**Política de Privacidade**

*Última atualização: 6 de novembro de 2026.*

**Quem é o responsável pelos seus dados**

O responsável (controlador) pelos dados pessoais tratados a partir deste site é Danillo Khoury Freitas, profissional de educação física (CREF 002265-G/GO), que atende como Coach Khoury.

Para qualquer assunto sobre privacidade e dados pessoais, escreva para khoury.personal@gmail.com.

**Como este site funciona**

Este site é estático: não tem cadastro, login, banco de dados nem formulário que envie informações para nós. O que você digita nas ferramentas, no configurador de planos e no pedido do material gratuito fica apenas no seu navegador e não é guardado pelo site.

Seus dados só chegam até nós quando você decide abrir uma conversa no WhatsApp e enviar a mensagem.

**Quais dados podem chegar até nós**

Configurador de planos: as suas escolhas (plano, modalidade, quantidade de pessoas, frequência e valor-base), o nome da academia e, se você informar, o bairro ou a cidade. A busca de academias é feita no seu próprio aparelho, numa lista que faz parte do site. Tudo isso entra numa mensagem que aparece na tela antes de abrir o WhatsApp.

Material gratuito: o nome e o número de WhatsApp que você digitar entram numa mensagem pronta para o WhatsApp, para avisarmos quando a planilha estiver disponível.

Ferramentas (IMC, estimativa de gordura corporal e gasto energético): peso, altura, idade, medidas e resultados são calculados só no seu navegador, não são enviados a ninguém e somem quando você fecha a ferramenta. O botão de WhatsApp do resultado abre uma mensagem padrão, sem nenhum desses números.

Conversa no WhatsApp: o seu número, o nome do seu perfil e o que você escrever. O site não pede dados de saúde. Se, durante o atendimento, você contar algo sobre a sua saúde (por exemplo, uma lesão), essa informação será usada só para planejar o seu treino com segurança.

**Para que usamos**

Para responder ao seu contato, enviar orçamentos, combinar e acompanhar os treinos e, se você pediu, avisar quando a planilha gratuita estiver disponível.

Não vendemos seus dados e não os usamos para anúncios.

**Base legal**

Atendimento e orçamentos: execução de contrato e de procedimentos preliminares a pedido do próprio titular (art. 7º, V, da LGPD).

Aviso sobre a planilha gratuita: consentimento (art. 7º, I), dado quando você envia a mensagem pedindo para ser avisado. Você pode retirá-lo a qualquer momento.

Informações de saúde que você decidir compartilhar no atendimento: consentimento específico, para a finalidade de planejar o seu treino (art. 11, I).

Dados técnicos de acesso tratados pela hospedagem: legítimo interesse em manter o site no ar e protegido (art. 7º, IX).

**Com quem compartilhamos**

Cloudflare (hospedagem do site): como em qualquer site, ao acessar as páginas o seu navegador se conecta aos servidores da Cloudflare, que recebem dados técnicos, como o endereço IP e o tipo de navegador, para entregar o conteúdo e proteger o site contra ataques. A Cloudflare pode tratar esses dados fora do Brasil, conforme a política de privacidade dela.

WhatsApp (Meta): é o nosso canal de atendimento. As mensagens que você enviar seguem os termos e a política de privacidade do WhatsApp.

A lista de academias do configurador foi montada a partir do OpenStreetMap (© OpenStreetMap contributors). A sua visita não envia nenhum dado a esse serviço.

Fora esses casos, só compartilhamos dados se a lei ou uma autoridade exigir.

**Por quanto tempo guardamos**

O site não guarda nenhum dado seu.

As conversas do WhatsApp ficam guardadas pelo tempo necessário para o atendimento. Se você se tornar aluno, enquanto durar o acompanhamento e pelo prazo que a lei exigir. Você pode pedir a exclusão a qualquer momento pelo e-mail khoury.personal@gmail.com.

**Cookies e rastreamento**

Este site não usa cookies de rastreamento, pixels de anúncios nem ferramentas de análise de marketing. Se isso mudar, eles só serão ativados depois do seu consentimento e esta política será atualizada antes.

**Seus direitos**

Pela Lei nº 13.709/2018 (LGPD), você pode pedir: confirmação de que tratamos seus dados, acesso, correção, exclusão, informações sobre com quem foram compartilhados e a retirada do consentimento, entre outros direitos.

Para exercer qualquer um deles, escreva para khoury.personal@gmail.com. Você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).

*(Texto escrito a partir do funcionamento do código; não é parecer jurídico. A revisão por profissional jurídico
continua recomendada.)*

### 3.3 Botão do hero
- **Botão:** "VER RESULTADOS", com `href="/#depoimentos"`.
- **Âncora:** o id `depoimentos` (novo campo `socialProof.videosId`) fica no contêiner da vitrine de vídeos.
- **Teste:** o clique leva à vitrine, que fica a 88 px do topo, logo abaixo do cabeçalho.

### 3.4 Simulador sem cálculo de distância
- **Flag:** `site.plans.pricing.distance.automatic = false` (novo campo de `DistanceSurchargeRule`). O site não
  depende de `ORS_API_KEY` nem de distância.
- **Busca e cadastro:** a busca local (fuse.js) e o "Não encontrei minha academia" continuam.
  - Escolher uma academia da lista, ou informar uma (nome obrigatório, bairro/cidade opcional, botão "Continuar com
    esta academia"), segue para a próxima etapa.
  - Não há cena de rota nem distância.
  - Ao voltar para a tela, aparece o cartão "Academia escolhida", com "Continuar" e "Alterar local".
- **K30X:** valor final do plano normalmente, sem adicional. Exemplo: Individual, 3x → **R$ 1.240/mês**, botão
  "Quero começar".
- **Outra academia (da lista ou digitada):**
  - "Valor-base": por exemplo, Individual 3x → **R$ 1.400/mês**; em grupo, a decomposição do small group sobre o
    valor-base;
  - "+ adicional de deslocamento, calculado pelo Coach Khoury conforme a distância";
  - tabela discreta "Adicional de deslocamento": "Até 5 km: R$ 0", "+R$ 100 a cada 5 km, até 25 km", "Acima de
    25 km: sob consulta";
  - prévia da mensagem;
  - botão **"Finalizar orçamento no WhatsApp"**.
- **Tela de pessoas (small group):** traz a mesma nota do adicional.
- **Exemplo de mensagem** (testado no navegador: "Não encontrei", 3 pessoas):
  ```
  Olá, Coach Khoury! Fiz a simulação no site e quero um orçamento.
  • Plano: Personal presencial
  • Modalidade: Em grupo, com 3 pessoas
  • Frequência semanal: 3x por semana
  • Academia: Academia Teste — Setor Bueno, Goiânia
  • Valor-base: R$ 3.150/mês para o grupo, R$ 1.050/mês por pessoa (sem o adicional de deslocamento)
  Pode calcular o adicional de deslocamento para essa academia?
  ```
  Individual (Bodytech, da lista): "• Modalidade: Individual" e "• Valor-base: R$ 1.400/mês (sem o adicional de
  deslocamento)".
- **Código:**
  - em `src/lib/plan-builder.ts`: `isDistanceAutomatic`, o campo `surchargePending` em `PersonalPrice`,
    `hasPendingSurcharge`, `buildBaseQuoteMessage` e `surchargeTable`;
  - `consultReason` devolve `undefined` com o cálculo desligado;
  - componente novo `SurchargeTable`;
  - bloco de conteúdo `plans.baseQuote`.
- **Futuro:** a lógica de cálculo automático (distância → adicional, "sob consulta" acima de 25 km) continua no código.
  Para ligar, basta `automatic: true` com distâncias na base. O procedimento está documentado em
  `docs/localizacao.md`.
- **`.env.example`:** `ORS_API_KEY` marcada como opcional e não usada hoje.

### 3.5 Imagem de compartilhamento
`src/app/opengraph-image.jpg` e `twitter-image.jpg` (1200×630) foram refeitas com a logo nova e a foto do coach.
A anterior está em `backup-fitness-premium\logo-antiga\opengraph-image.jpg`.

### 3.6 Limpeza
- **Movidos** (494 arquivos, 49 MB) para
  `C:\Users\Brener\Documents\PROJETOS SITES\backup-fitness-premium\2026-11-06-limpeza\`:
  - `src/app/hero-test/` e `src/components/lab/` (6 arquivos, inclusive o `HeroTestSwitch`);
  - `public/lab/` (frames e GIFs, cerca de 22 MB);
  - mídias sem uso: `khoury-training.mp4`, `khoury-training-web.mp4`, `khoury-training-8s.mp4`,
    `khoury-performance-bw.webp` e `khoury-training-02.webp`;
  - `docs/google-maps.md` e `docs/material-gratuito.md`.
- **Conferência antes de mover:** nenhuma referência no código do site a esses arquivos.
- **Prop experimental:** `backdrop` foi removida de `Hero` e `HeroIntro` (só a `/hero-test` usava).
- **Docs atualizados:**
  - `docs/arquitetura.md`: pastas, site estático, scripts;
  - `docs/planejamento.md`;
  - `docs/localizacao.md`;
  - comentários de tipos.

### 3.7 Correção da auditoria (único item tratado como crítico)
- **Problema:** o formulário do material gratuito usava `window.open(url, "_blank", "noopener,noreferrer")`. Com
  `noopener`, ele sempre devolve `null`, e o fallback levava a página também para o WhatsApp: duas aberturas, e a
  pessoa saía do site.
- **Correção:** criada `openWhatsApp(url)` em `src/lib/whatsapp.ts`, que abre a aba e anula `opener`, e só usa a
  mesma aba se a abertura for bloqueada. Ela é usada em `WaitlistForm.tsx` e em `PlacePicker.tsx`.

### 3.8 Indexação
A varredura não achou placeholder visível, então `site.seo.indexable` passou a `true`:
- `robots.txt`: `Allow: /` + sitemap;
- home: `index, follow`;
- política de privacidade: continua `noindex, follow`.

## 4. Arquivos e pastas criados
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\plans\SurchargeTable.tsx`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\docs\relatorios\25-ajustes-pre-publicacao.md` (este relatório)
- `C:\Users\Brener\Documents\PROJETOS SITES\backup-fitness-premium\2026-11-06-limpeza\` (fora do projeto)
- Antes desta etapa, no mesmo dia: `public/brand/logo-coach-khoury-halteres-vermelhos.svg` e
  `C:\Users\Brener\Documents\PROJETOS SITES\backup-fitness-premium\logo-antiga\`

## 5. Arquivos modificados
- **Conteúdo e tipos:** `src/content/site.ts`, `src/content/types.ts`, `src/content/privacy.ts`.
- **Componentes:**
  - `src/components/layout/SiteFooter.tsx`;
  - `src/components/sections/SocialProof.tsx` e `src/components/sections/Hero.tsx`;
  - `src/components/media/HeroIntro.tsx`;
  - `src/components/plans/PlacePicker.tsx`, `PlanBuilder.tsx` e `PlanResult.tsx`;
  - `src/components/forms/WaitlistForm.tsx`.
- **Bibliotecas e testes:** `src/lib/plan-builder.ts`, `src/lib/whatsapp.ts`, `src/lib/plan-builder.test.ts`,
  `src/lib/cta.test.ts`.
- **App:**
  - `src/app/globals.css` (`.pv-surcharge-table`);
  - `src/app/politica-de-privacidade/page.tsx` e `src/app/sitemap.ts` (comentários);
  - `src/app/opengraph-image.jpg` e `src/app/twitter-image.jpg`.
- **Configuração e docs:** `.env.example`, `docs/arquitetura.md`, `docs/planejamento.md`, `docs/localizacao.md`.

## 6. Arquivos removidos
Nenhum arquivo foi apagado. Todos foram **movidos** para `backup-fitness-premium\2026-11-06-limpeza\` (lista em 3.6):
- `src/app/hero-test/page.tsx`;
- `src/components/lab/*`;
- `public/lab/**`;
- 5 mídias;
- 2 docs.

## 7. Agentes utilizados
- `auditor`: auditoria final pré-publicação, só leitura. Resultado na seção 10.

## 8. Skills utilizadas
`relatorio-etapa` (este relatório).

## 9. Dependências
Nenhuma dependência foi instalada, atualizada ou removida nesta etapa.

## 10. Verificações e testes

**Comandos:**
- **`npm run check`** (typecheck + lint + testes): 116 testes, 116 aprovados, 0 falhas. Rodado depois da correção da
  auditoria.
  - Novos testes cobrem o modo sem cálculo (K30X, outra academia, small group, mensagens, link `wa.me`, tabela e
    resumo).
  - As regras de distância continuam testadas com o cálculo ligado.
- **`npm run build`:** passou, com 11 rotas estáticas (`/`, `/_not-found`, `/politica-de-privacidade`, `/robots.txt`,
  `/sitemap.xml` e as imagens e ícones).
- **`npm run check:content`:** sai com 1 item, `[CONTEÚDO DA PLANILHA DE 14 DIAS …]`, que não é exibido na página.

**Tamanho de `out/`:** 72 arquivos, 83.124.384 bytes (80 MB), nenhum acima de 25 MB.
- Maiores: os 4 vídeos de depoimento (de 15,65 a 17,43 MB);
- depois: `khoury-background.mp4` (4,34 MB) e `khoury-training-web-8s.mp4` (3,46 MB).

**Testes no navegador** (Chrome headless sobre `out/`, 1440 e 390 px):
- **K30X:** R$ 1.240/mês, "Quero começar".
- **Busca "bodytec":** acha a Bodytech, sem coluna de distância.
- **Bodytech:**
  - "Valor-base R$ 1.400/mês";
  - nota do adicional e as 3 linhas da tabela;
  - prévia da mensagem e botão "Finalizar orçamento no WhatsApp" com o link certo.
- **Voltar à tela do local:** cartão "Academia escolhida".
- **"Não encontrei":** campo vazio mostra o erro e devolve o foco; com o nome preenchido, segue o fluxo.
- **Small group de 3 pessoas:** nota na tela de pessoas; resultado com R$ 3.150 no grupo e R$ 1.050 por pessoa.
- **Página inteira:** sem rolagem horizontal, sem requisições externas, sem erros no console.
- **Hero, rodapé e política:** conferidos.
- **Correção da auditoria:** com o `window.open` real (sem substituição), o formulário abriu uma única aba do
  WhatsApp, a página ficou em `/#material-gratuito` e o aviso "Abrimos o WhatsApp…" apareceu.

**Varredura do HTML** (`index`, `politica-de-privacidade`, `404`):
- nenhum texto entre colchetes nem bloco de pendência;
- nenhum `href="#"` ou vazio;
- nenhuma âncora quebrada;
- WhatsApp único: `5562981278294`.

**Auditoria (agente `auditor`):** "aprovado com ressalvas". Nenhum item CRÍTICO. Itens apontados:
- **IMPORTANTE 1:** abertura dupla do WhatsApp no formulário do material gratuito. **Corrigido** (3.7).
- **IMPORTANTE 2:** contraste do rótulo "Em breve" (vermelho sobre `#171717` dá 4,48:1, o mínimo é 4,5:1).
  **Pendente.**
- **IMPORTANTE 3:** página 404 padrão do Next, em inglês, com dois títulos e robots conflitantes. **Pendente.**
- **IMPORTANTE 4:** copy "recuperação mais rápida de suas lesões" / "reabilitação cardíaca" (`site.ts:163`), possível
  alegação de saúde, para o Coach validar. **Pendente.**
- **IMPORTANTE 5:** faltava o relatório da etapa. **Resolvido** com este relatório.
- **IMPORTANTE 6:** mudanças não commitadas. Resolvido pelo commit desta etapa. Lembrete: se o Cloudflare Pages
  publicar a partir do Git, o build sai do commit.
- **MENOR:**
  1. Ao abrir o link, o texto pré-preenchido já segue para o WhatsApp/Meta antes do envio; a política pode dizer isso.
  2. A política repete nome, CREF e e-mail em texto fixo, em vez de ler de `site.legal`, e o e-mail não é link.
  3. A página da política herda o Open Graph da home.
  4. Sem JSON-LD.
  5. Código e conteúdo mortos de etapas anteriores: funções do Google em `lib/places.ts`, `.lead-preparing` e um
     comentário citando `LeadForm` em `globals.css`, textos do antigo formulário de e-mail em `site.ts`.
  6. `docs/fotos.md` cita as fotos movidas e uma otimização que não ocorre com `unoptimized`.
  7. `check:content` sai com código 1 por causa da planilha.
  8. O SVG da logo tem cerca de 7,7 KB de metadados C2PA.
  9. Confirmar o HSTS com `includeSubDomains`.
  10. `out/downloads/.gitkeep` e a pasta vazia `material-gratuito/` são publicados.
  11. A mensagem de orçamento não traz o tipo de treino.
  12. Tom da copy ("o tão desejado shape", slogan em caixa alta).

**Não verificado:**
- deploy real no Cloudflare (aplicação do `_headers`, status da 404, rota `/politica-de-privacidade`);
- celular real e leitor de tela;
- revisão jurídica da política;
- autorização escrita das alunas (documentos fora do projeto);
- compartilhamento real da imagem Open Graph.

## 11. Problemas encontrados
- **Teste do simulador:** o primeiro clique em "03" acertou o botão da barra de progresso ("03 Treino"), não a opção
  de 3 pessoas. Era erro do script de teste; corrigido mirando os cartões (`.pv-card`).
- **Typecheck:** `.next/types/validator.ts` desatualizado citava a `/hero-test`; o build regenerou o arquivo.
- **Abertura dupla do WhatsApp:** encontrada pela auditoria e corrigida. Os testes anteriores substituíam o
  `window.open` e não pegavam o problema.

## 12. Decisões técnicas
- **Cálculo automático atrás de flag** (`pricing.distance.automatic`), em vez de apagar a lógica: o usuário pediu para
  deixar pronto para o futuro. Os testes das regras de distância rodam com uma cópia do conteúdo com a flag ligada.
- **No modo sem cálculo, a escolha do local segue direto para a próxima etapa:** sem cena de rota nem "sob consulta".
  Assim o número de pessoas do small group sempre entra na mensagem, porque o WhatsApp só é aberto no resultado.
- **A mensagem segue exatamente os campos pedidos:** plano, modalidade, frequência semanal, academia e valor-base. O
  tipo de treino ficou de fora.
- **Valor-base do small group:** aplica o desconto do grupo sobre o valor-base. O adicional, calculado pelo Coach,
  entra depois.
- **Política com `noindex`:** é uma página legal, sem necessidade de busca.
- **Item 1 da auditoria tratado como crítico:** era quebra funcional no principal formulário de conversão, embora o
  auditor o tenha classificado como importante. Os demais itens foram só listados, como o usuário pediu.

## 13. O que NÃO foi realizado
- Itens IMPORTANTES 2, 3 e 4 e todos os MENORES da auditoria (seção 10).
- Push e deploy (não pedidos).
- Reprocessamento de imagens (`docs/fotos.md`).
- JSON-LD.

## 14. Pendências
- **Placeholder restante (não visível):** `src/content/site.ts`, `leadMagnet.bullets` =
  `[CONTEÚDO DA PLANILHA DE 14 DIAS — o que a pessoa recebe e para qual nível]`. Fica oculto até ser preenchido, junto
  com o PDF (`docs/COMO-INSERIR-PLANILHA.md`). Nenhum outro placeholder no site.
- **Itens da auditoria:**
  - contraste do "Em breve";
  - 404 em pt-BR;
  - copy de reabilitação para o Coach validar;
  - itens menores.
- **Revisão jurídica** da política de privacidade.
- **Publicação no Cloudflare Pages:**
  - Framework preset: None;
  - build `npm run build`;
  - saída `out`;
  - `NODE_VERSION=22`;
  - domínio coachkhoury.com.
- **Teste em celular real** após publicar.

## 15. Próxima etapa
Publicar no Cloudflare Pages e testar no celular real. Opcionalmente, antes disso: corrigir os itens 2 e 3 da
auditoria. Não executado automaticamente.

## 16. Estado atual do projeto
- **Site:** estático, Next.js 16.3.6 com `output: "export"`; `npm run build` gera `out/` com 80 MB, nenhum arquivo
  acima de 25 MB.
- **Testes:** `npm run check` passa com 116 testes.
- **Indexação:** ligada (`indexable: true`).
- **Dados reais:** responsável e e-mail LGPD no rodapé e na política.
- **Logo:** a nova com halteres vermelhos em todo o site.
- **Simulador:** sem cálculo de distância (K30X com valor final; outras academias com valor-base + adicional pelo
  Coach no WhatsApp).
- **Material gratuito:** em "Em breve".
- **Limpeza:** página experimental e mídias sem uso fora do projeto.
- **Git:** commit "Ajustes pré-publicação" na branch `main`, com os relatórios 24 e 25. Sem push e sem deploy.
