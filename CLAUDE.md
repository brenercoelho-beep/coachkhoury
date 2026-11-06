# CLAUDE.md — Fitness Premium Template

Instruções principais para o Claude Code neste projeto. Leia este arquivo inteiro antes de qualquer tarefa.

## 1. Objetivo do template

Template **premium e reutilizável** para landing pages e sites de alta conversão voltados a profissionais de fitness:
personal trainers, coaches online, boxes de CrossFit, estúdios e profissionais de musculação.

O template deve permitir trocar marca, conteúdo, cores e oferta **sem reescrever a estrutura**. Nenhum dado de
cliente específico deve ficar "chumbado" no código: conteúdo e identidade visual ficam centralizados em
arquivos de configuração/conteúdo definidos na fase de arquitetura.

**Estado atual do projeto:** este arquivo não registra o estado atual, para não ficar desatualizado. Para saber
em que ponto o projeto está, consulte `docs/relatorios/` e leia o relatório de **maior número**: a seção
"16. Estado atual do projeto" dele é a referência. Na dúvida, confira também o estado real dos arquivos (seção 4).
A stack prevista é Next.js, confirmada ou não conforme o que estiver registrado nos relatórios.

## 2. Filosofia de desenvolvimento

- **Simples antes de esperto.** A solução mais simples, profissional e sustentável vence.
- **Menos dependências.** Toda dependência nova precisa de justificativa (o que resolve, custo em bundle, manutenção).
- **Conteúdo e estrutura separados.** Componentes recebem dados; não contêm textos de uma marca.
- **Conversão com honestidade.** Persuasão sim, manipulação não (sem falsa escassez, contadores falsos, prova social inventada).
- **Mobile-first sempre.** A maioria do tráfego de fitness vem de celular, via Instagram/WhatsApp.
- **Uma etapa por vez.** Planejar → arquitetar → design system → implementar → testar → auditar. Ver seção 20.

## 3. Padrão de qualidade

Uma entrega só é considerada pronta quando:
- funciona (verificado, não suposto — ver seção 21);
- é responsiva de 320px a telas largas;
- atende WCAG 2.2 nível AA;
- não introduz regressão de performance (metas na seção 9);
- não contém dados inventados;
- segue os padrões de código deste arquivo;
- passou pelo agente `auditor` quando for fim de etapa.

## 4. Investigar antes de modificar

Antes de alterar qualquer coisa:
1. Leia os arquivos envolvidos e os que os importam/consomem.
2. Verifique se já existe componente, utilitário, token ou padrão que resolve o problema — reutilize.
3. Confirme versões reais em `package.json` antes de usar APIs de uma biblioteca. Não suponha APIs.
4. Se algo não existe, diga que não existe. **Nunca invente** arquivos, funções, dependências, rotas, variáveis de ambiente ou funcionalidades.
5. Em mudanças amplas, apresente um plano curto antes de executar.
6. Não faça alterações fora da pasta deste projeto.

## 5. Nunca inventar dados

É **proibido** criar como se fossem reais:
- depoimentos, nomes de alunos, fotos de clientes, avaliações, notas ou quantidade de estrelas;
- resultados ("perdeu 12 kg em 8 semanas"), números de alunos atendidos, anos de experiência;
- certificações, CREF, prêmios, parcerias, logos de mídia ("visto em");
- preços, endereços, telefones, horários, redes sociais.

Quando faltar conteúdo real, use **placeholders explícitos e inconfundíveis**, por exemplo:
`[DEPOIMENTO REAL DO CLIENTE — substituir]`, `[NOME DO PROFISSIONAL]`, `[Nº CREF]`.
Placeholders devem ser fáceis de localizar por busca (`[` + MAIÚSCULAS) e nunca devem ir para produção.

## 6. Padrão de código

- TypeScript em modo estrito; nada de `any` sem justificativa em comentário.
- Componentes pequenos, com uma responsabilidade; props tipadas.
- HTML semântico primeiro (`header`, `main`, `section`, `nav`, `footer`, `button`, `a`); ARIA só quando o HTML não resolve.
- Estilos baseados em **design tokens** (cores, tipografia, espaçamento, raio, sombra). Sem valores mágicos soltos.
- Nomes em inglês no código; conteúdo e textos da interface em português (pt-BR).
- Sem código morto, sem `console.log` esquecido, sem comentários óbvios. Comente o *porquê*, não o *quê*.
- Segredos somente em variáveis de ambiente do servidor; nunca no código ou no bundle do cliente.
- Siga o padrão já existente no código ao redor antes de introduzir um novo.

## 7. Acessibilidade (WCAG 2.2 AA)

- Contraste mínimo 4.5:1 para texto normal e 3:1 para texto grande e componentes de interface.
- Todo elemento interativo acessível por teclado, com foco visível e ordem lógica.
- Alvos de toque com pelo menos 44×44px (mínimo absoluto WCAG 2.2: 24×24px).
- Um único `h1` por página; hierarquia de títulos sem saltos.
- `alt` descritivo em imagens de conteúdo; `alt=""` em imagens decorativas.
- Formulários com `label` associado, mensagens de erro claras e anunciadas.
- Respeitar `prefers-reduced-motion`; vídeos sem autoplay com som; legendas quando houver fala.
- Idioma declarado (`lang="pt-BR"`).
- Detalhes: skill `accessibility`.

## 8. Responsividade e mobile-first

- Escrever CSS para o celular primeiro e expandir com breakpoints de largura mínima.
- Testar no mínimo em 320, 375, 390, 414, 768, 1024, 1280 e 1440px.
- Nenhuma rolagem horizontal. Texto legível sem zoom (corpo ≥ 16px no mobile).
- CTA principal visível e alcançável com o polegar; considerar CTA fixo no mobile sem cobrir conteúdo.
- Considerar áreas seguras (notch), teclado virtual sobre formulários e `100dvh` em vez de `100vh`.
- Detalhes: skill `mobile-qa`.

## 9. Performance

Metas (percentil 75, mobile): **LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1**.
- Imagens em formatos modernos (AVIF/WebP), dimensões explícitas, `lazy` abaixo da dobra, prioridade só na imagem LCP.
- Vídeos de fundo: evitar no mobile; quando usados, leves, mudos, com `poster` e sem bloquear o LCP.
- Fontes: no máximo 2 famílias, subset, `font-display: swap`, preload apenas do necessário.
- Scripts de terceiros (pixel, analytics, chat) carregados tardiamente e somente após consentimento quando exigido.
- Detalhes: skill `performance`.

## 10. SEO

- Metadata única por página (title, description, canonical, Open Graph, Twitter).
- Dados estruturados JSON-LD compatíveis com o negócio real (ex.: `LocalBusiness`/`ExerciseGym`, `Person`, `FAQPage`) — somente com dados verdadeiros.
- Nunca criar `AggregateRating`/`Review` sem avaliações reais e verificáveis.
- `sitemap.xml`, `robots.txt`, URLs limpas, SEO local quando houver endereço físico.
- Detalhes: skill `seo`.

## 11. Segurança

- Validar e sanitizar todo input **no servidor**, mesmo com validação no cliente.
- Proteção anti-spam em formulários (honeypot, rate limiting; captcha só se necessário).
- Cabeçalhos de segurança (CSP, HSTS, X-Content-Type-Options, Referrer-Policy, Permissions-Policy).
- Links externos com `rel="noopener noreferrer"` quando abrirem nova aba.
- Nenhum segredo, token ou chave no repositório ou em variáveis expostas ao cliente.
- Dependências mínimas e revisadas.
- Detalhes: skill `security-lgpd`.

## 12. LGPD (Lei nº 13.709/2018)

- Coletar **apenas** os dados necessários para a finalidade declarada (minimização).
- Informar finalidade no ponto de coleta e linkar a Política de Privacidade.
- Consentimento livre e explícito: checkbox **nunca pré-marcado** quando o consentimento for a base legal.
- **Dados de saúde são dados pessoais sensíveis** (peso, medidas, lesões, doenças, medicamentos, gestação). Evitar coletá-los em formulário de lead; se forem necessários, exigir consentimento específico e destacado.
- Banner/gestão de cookies antes de ativar cookies não essenciais (pixels, analytics de marketing).
- Canal claro para o titular exercer seus direitos (acesso, correção, exclusão).
- Os textos jurídicos (política, termos) são **modelos a serem revisados por profissional jurídico**; o Claude não atua como advogado.

## 13. Cuidados específicos com páginas de fitness

- Não prometer resultados garantidos, prazos fixos de emagrecimento ou "transformação em X dias".
- Não fazer alegações de saúde, cura ou tratamento; não substituir orientação médica ou nutricional.
- Não prescrever dieta, suplementação ou medicação — isso não é atribuição do template.
- Linguagem inclusiva, sem body shaming, sem culpa, sem estereótipos de corpo "ideal".
- Exibir registro profissional (ex.: CREF) apenas quando fornecido pelo cliente.
- Recomendar avaliação/liberação médica antes de iniciar treinos quando fizer sentido.
- Publicidade deve respeitar o Código de Defesa do Consumidor (sem propaganda enganosa) e as normas vigentes do sistema CONFEF/CREF, a serem verificadas pelo profissional.
- Persuasão, CTAs e estrutura da página seguem a conversão ética descrita na skill `conversion-landing-page`.
- Detalhes: skill `fitness-website`.

## 14. Calculadoras (IMC, composição corporal, gasto calórico e similares)

- Finalidade **exclusivamente educacional/informativa**. Nunca apresentar como diagnóstico.
- Aviso visível junto ao resultado: "Resultado estimado, com finalidade educacional. Não substitui avaliação de médico, nutricionista ou profissional de educação física."
- Informar a fórmula/método usado e suas limitações (ex.: IMC não diferencia massa magra de gordura e não se aplica a crianças, gestantes e atletas).
- Validar entradas com faixas plausíveis e tratar erros sem quebrar a interface.
- Cálculo no cliente sempre que possível; **não armazenar nem enviar** os dados sem consentimento explícito (são dados de saúde).
- Linguagem neutra no resultado; evitar rótulos estigmatizantes. Direcionar ao profissional como próximo passo.
- Fórmulas cobertas por testes unitários com casos conhecidos.
- Detalhes (fórmulas, faixas, limitações): skill `fitness-website`.

## 15. Fotos de antes/depois e depoimentos

- Somente material **real**, fornecido pelo cliente, com **autorização de uso de imagem por escrito** do aluno.
- Não editar fotos para alterar o corpo; manter condições comparáveis e, se possível, período indicado.
- Incluir aviso de que resultados variam de pessoa para pessoa.
- Depoimentos com identificação autorizada (nome ou iniciais, conforme permitido) e sem edição que altere o sentido.
- Nunca usar banco de imagens como se fossem alunos reais.
- O template deve prever a seção como **opcional**, desativável quando não houver material autorizado.
- Detalhes: skill `fitness-website` (regras de autorização e apresentação) e skill `conversion-landing-page`
  (uso ético como prova social na página).

## 16. Padrão visual premium

- Direção de arte intencional: tipografia marcante, hierarquia clara, espaço em branco generoso, grid consistente.
- Paleta enxuta (1 cor de marca + neutros + 1 acento), definida em tokens.
- Fotografia real e de qualidade do profissional/ambiente é o principal ativo visual; direção de arte sobre ela.
- Microinterações sutis e com propósito; nada de animação gratuita.
- Consistência de raios, sombras e espaçamentos em toda a página.
- Detalhes: skill `premium-web-design`.

## 17. Proibido interface genérica de academia

Evitar os clichês visuais:
- preto + vermelho/amarelo neon por padrão, fontes "impact" condensadas em tudo, texto em caixa alta gritando;
- fotos de banco genéricas de halteres e abdomens sem rosto;
- slogans vazios ("No pain, no gain", "Transforme seu corpo");
- layouts de template genérico com 3 cards de ícones iguais.
Cada projeto deve partir do posicionamento real do profissional (público, método, diferencial) e refleti-lo no visual.

## 18. Explicar decisões

Quando solicitado — e sempre em decisões de arquitetura, dependências novas ou trade-offs relevantes — explique
de forma breve: o que foi decidido, alternativas consideradas e por que esta foi escolhida.

## 19. Agentes e skills

- Agentes em `.claude/agents/` e skills em `.claude/skills/`. Fluxo completo em `docs/fluxo-de-trabalho.md`.
- Acionar (delegar a) um agente especializado **somente** quando:
  1. o usuário solicitar;
  2. for necessário para concluir uma fase formal do fluxo (ver `docs/fluxo-de-trabalho.md`);
  3. uma regra do projeto exigir a participação dele (ex.: `auditor` ao fim de uma etapa, seção 20).
- Não delegar tarefas pequenas e locais (ajustar texto, espaçamento, um detalhe de código): a sessão principal
  resolve, consultando a skill pertinente se necessário. Nunca executar todos os agentes em toda tarefa.
- Skills podem ser consultadas sempre que a tarefa tocar no tema delas; consultá-las não é delegar.
- Fronteira entre `conversao-cro` e `fitness-ux`:
  - `conversao-cro` → funil, ordem das seções, CTAs, formulários, geração de leads e conversão;
  - `fitness-ux` → conteúdo específico do nicho, experiência do usuário fitness, calculadoras, ética e
    apresentação de resultados (antes/depois, depoimentos).
  Em temas compartilhados (ex.: onde e como exibir depoimentos), o `fitness-ux` decide o que pode ser mostrado e
  como, e o `conversao-cro` decide onde isso entra no funil.

### Proteções de operação
`.claude/settings.json` exige confirmação do usuário antes de instalar dependências, gerar projetos com
scaffolding (`create-next-app`, `npm create`, etc.), `git init`, `git commit` e `git push`, e bloqueia push
forçado. Essas proteções não substituem a regra da seção 20: mesmo com a confirmação disponível, só executar
essas operações quando o usuário pedir explicitamente.

## 20. Regras para o desenvolvimento do site

Quando a construção começar, seguir esta ordem, sem pular etapas:
1. **Planejar** — objetivo, público, oferta, páginas, seções, conteúdo disponível e faltante.
2. **Definir a arquitetura** — stack, estrutura de pastas, modelo de conteúdo, dependências.
3. **Definir o design system** — tokens, tipografia, cores, espaçamento, componentes base.
4. **Implementar** — em incrementos pequenos e verificáveis.
5. **Testar** — build, lint, tipos, testes, verificação visual e mobile.
6. **Auditar** — agente `auditor` revisa a etapa.
7. **Gerar o relatório da etapa** em `docs/relatorios/` (ver seção 22, incluindo a definição de "etapa").
8. **Só então** considerar a etapa concluída.

Não instalar dependências, inicializar framework, fazer commit ou push sem pedido explícito do usuário.

## 21. Testar antes de declarar que funciona

- Nunca dizer "está funcionando" sem ter verificado (build, lint, typecheck, testes, execução real quando possível).
- Relatar resultados com fidelidade: se falhou, mostrar a falha; se uma verificação não foi feita, dizer que não foi feita e por quê.
- Diferenciar claramente "implementado" de "implementado e verificado".

## 22. Relatório obrigatório ao final de cada etapa (regra permanente)

Ao final de **cada etapa**, gerar obrigatoriamente um relatório em Markdown em `docs/relatorios/`,
**antes** de considerar a etapa concluída. Modelo completo e regras na skill `relatorio-etapa`.

**O que é uma "etapa"** (cada uma gera um relatório):
- cada fase formal do fluxo de desenvolvimento (`docs/fluxo-de-trabalho.md`), como Planejamento, Arquitetura,
  UX/UI, Desenvolvimento, Conversão, SEO, Performance, Mobile QA, Segurança/LGPD e Auditoria final;
- cada auditoria (do agente `auditor` ou uma auditoria pedida pelo usuário);
- qualquer etapa explicitamente declarada pelo usuário (ex.: "etapa de correção da arquitetura").

**O que não é etapa:** pequenos incrementos dentro de uma mesma fase (ajustar uma seção, corrigir um bug pontual,
trocar um texto) **não** geram novo relatório, a menos que o usuário peça. Eles entram no relatório da fase
quando ela for concluída.

- Nome: `NN-nome-curto-da-etapa.md`, com dois dígitos (`01`…`09`, `10`, `11`…).
- Antes de criar: listar `docs/relatorios/` (criar a pasta se não existir), achar o maior número e usar exatamente o seguinte.
- Nunca sobrescrever um relatório existente; nunca reutilizar um número.
- Estrutura obrigatória com 16 seções: Objetivo, Data, O que foi realizado, Arquivos e pastas criados, Arquivos
  modificados, Arquivos removidos, Agentes utilizados, Skills utilizadas, Dependências, Verificações e testes,
  Problemas encontrados, Decisões técnicas, O que NÃO foi realizado, Pendências, Próxima etapa, Estado atual do projeto.
- Conteúdo baseado somente no que realmente aconteceu. Nunca inventar informações, testes, arquivos ou dependências.
  Usar "não verificado" e "não realizado" quando for o caso.
- Data obtida do sistema, nunca de memória: `Get-Date -Format yyyy-MM-dd` (PowerShell) ou `date +%Y-%m-%d` (Bash).
- Não alterar o código do projeto para produzir o relatório (só criar o próprio arquivo do relatório).
- Não executar a próxima etapa automaticamente.
- Ao terminar, mostrar no terminal: nome do relatório, caminho completo e número sequencial utilizado.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
