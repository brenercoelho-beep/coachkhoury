# Relatório da Etapa

## 1. Objetivo

Etapa declarada pelo usuário: "Implementação — Experiência fitness interativa | Coach Khoury". A seção Ferramentas
virou **"Descubra seu ponto de partida"**, com três ferramentas interativas e gamificadas, cada uma em modal:
**IMC**, **estimativa de gordura corporal** e **gasto energético diário**. Tudo é calculado no navegador, com
validação, resultado animado, aviso educacional e CTA para o WhatsApp já configurado.

## 2. Data

2026-10-09 (comando `date +%Y-%m-%d`, Bash).

## 3. O que foi realizado

### Inspeção antes de implementar
- **Componentes e estilos:**
  - `Tools.tsx`: cabeçalho, díptico de fotos e lista de 6 itens "Em breve";
  - `MobileMenu.tsx`: padrão de `<dialog>` nativo com trava de rolagem;
  - `PlanProgress` e CSS `pv-progress`: padrão de barra segmentada;
  - `ButtonLink`, `LeadForm` (campos e erros) e os tokens de `globals.css`/`tokens.css`.
- **WhatsApp:** `lib/whatsapp.ts`, `lib/cta.ts` e `lib/site-cta.ts`, que resolvem a intenção para `wa.me` com o número
  de `site.contact`.
- **Regras:** skill `fitness-website` (seção 4: calculadoras, faixas plausíveis, faixas da OMS, limitações) e
  CLAUDE.md, seções 13 e 14.

### Funcionalidades implementadas
- **Seção:**
  - título "Descubra seu ponto de partida" e subtítulo "Três ferramentas interativas para entender melhor seu corpo e
    conhecer seus próximos passos.";
  - o aviso educacional e o díptico de fotos foram mantidos;
  - a lista antiga de 6 itens "Em breve" foi substituída pelos 3 cards.
- **Cards:**
  - escuros sobre a seção clara, com número, categoria, título, descrição curta, duração e botão "Começar";
  - cada card traz uma **prévia do próprio gráfico** (escala, anel ou barras), animada no hover, em vez de um ícone
    genérico;
  - o botão cobre o card inteiro;
  - o fio vermelho no topo se desenha no hover/foco.
- **Modal:**
  - `<dialog>` nativo com `showModal()`: o resto da página fica inerte e `Esc` fecha;
  - tela cheia no celular e painel centralizado (até 46rem) do tablet em diante, com rolagem interna, cabeçalho fixo
    com botão de fechar e trava de rolagem da página;
  - ao fechar, a ferramenta é desmontada (os dados somem) e o foco volta ao card.
- **Roteiro comum** (`CalculatorWizard`):
  - abertura com explicação, método, aviso de privacidade, "Começar" e "Cancelar";
  - etapas curtas com barra de progresso segmentada e animada;
  - "Continuar"/"Ver resultado", "Voltar" e "Cancelar"; Enter envia a etapa;
  - transição de entrada com direção (avanço/volta);
  - foco no título de cada tela; foco no primeiro campo inválido ou na mensagem de erro;
  - resultado anunciado por `role="status"`;
  - na tela de resultado: método, aviso obrigatório, próximo passo, CTA para o WhatsApp e "Refazer cálculo".
- **Campos:**
  - numéricos grandes com unidade, aceitando vírgula decimal;
  - controle deslizante de ajuste rápido (peso, altura, idade);
  - opções em cards de rádio acessíveis;
  - erros por campo ligados via `aria-describedby`/`aria-invalid`.
- **IMC:**
  - confirmação de idade adulta; com "menos de 18 anos", aparece a orientação (curvas por idade e sexo, pediatra ou
    nutricionista) e não há classificação;
  - peso e altura;
  - resultado com uma casa decimal e contagem animada;
  - faixa da OMS em destaque, escala com marcador animado e legenda das 6 faixas;
  - explicação e limitações: não diferencia músculo e gordura, não avalia saúde sozinho, pode não se aplicar a
    atletas, idosos e gestantes.
- **Gordura estimada:**
  - perfil: sexo usado pela fórmula, idade e altura;
  - medidas, com instruções de como medir antes dos campos: pescoço e abdômen (homens); pescoço, cintura e quadril
    (mulheres);
  - resultado em anel animado, explicação da margem de erro, método e limitações (dobras/bioimpedância/DEXA são mais
    adequadas; "não é diagnóstico");
  - sem faixas de classificação;
  - medidas inconsistentes ou resultado fora de 2–60% não geram número.
- **Calorias:**
  - perfil (sexo, idade), corpo (peso, altura) e atividade (5 níveis com descrição e fator);
  - resultado com gasto total em destaque, fator de atividade, barras comparando basal e total, definições dos dois
    termos e limitações;
  - sem dieta, sem recomendação de ingestão, sem promessa.
- **WhatsApp:** nova intenção `tools`, com mensagem fixa e sem dados digitados: "Olá, Coach Khoury! Usei as ferramentas
  do site e quero conversar sobre meus próximos passos.". Usa o mesmo mecanismo (`siteCta` → `wa.me`) e o número já
  configurado.
- **Política de Privacidade:** parágrafo novo dizendo que os dados das ferramentas ficam só no navegador, não são
  enviados nem guardados e não entram na mensagem do WhatsApp.
- **Documentação:** `docs/ferramentas.md` (fórmulas, fontes, limites, privacidade e como testar);
  `docs/arquitetura.md` e `docs/planejamento.md` atualizados.

### Fórmulas e fontes técnicas
- **IMC** = peso (kg) ÷ altura (m)².
  - Faixas da OMS para adultos (WHO Technical Report Series 894, 2000): < 18,5 / 18,5–24,9 / 25–29,9 / 30–34,9 /
    35–39,9 / ≥ 40.
  - A faixa é decidida pelo valor exibido (uma casa decimal).
- **Gordura** — equação da Marinha dos EUA (Hodgdon & Beckett, Naval Health Research Center, 1984), versão métrica:
  - homens: `495 / (1,0324 − 0,19077·log10(abdômen − pescoço) + 0,15456·log10(altura)) − 450`;
  - mulheres: `495 / (1,29579 − 0,35004·log10(cintura + quadril − pescoço) + 0,221·log10(altura)) − 450`.
- **Basal** — Mifflin–St Jeor (Am J Clin Nutr 1990;51:241–247): `10·kg + 6,25·cm − 5·idade + 5` (homens) / `− 161`
  (mulheres).
- **Gasto total** = basal × fator de atividade (1,2 / 1,375 / 1,55 / 1,725 / 1,9). São multiplicadores populacionais
  de uso amplo, identificados na tela como fator de atividade.

### Auditoria e correções
- Agente `auditor`: **aprovado com ressalvas**. Ele recalculou as fórmulas à mão (17,2% e 26,9%) e conferiu faixas,
  aviso, linguagem, privacidade e a integridade de `site.ts`.
- **Corrigido depois da auditoria:**
  1. **Contraste:** "Como medir" em vermelho sobre `#171717` (4,48:1) passou para a cor de texto principal.
  2. **Código morto:** `isFormulaSex` e `isActivityLevel` foram removidas.
  3. **IMC com "menos de 18":** "Continuar" leva o foco à orientação, em vez de não fazer nada.
  4. **Limitações do IMC:** passaram a citar atletas, idosos e gestantes.
  5. **Abertura:** a frase de cada ferramenta virou `<p>` com foco programático, em vez de um `h3`.

## 4. Arquivos e pastas criados

Base: `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\`

- `src\lib\calculators\` (pasta):
  - `input.ts`, `bmi.ts`, `body-fat.ts`, `energy.ts`;
  - `calculators.test.ts`.
- `src\content\calculators.ts`
- `src\components\tools\` (pasta):
  - `CalculatorLauncher.tsx`, `CalculatorWizard.tsx`;
  - `BmiTool.tsx`, `BodyFatTool.tsx`, `EnergyTool.tsx`;
  - `fields.tsx`, `visuals.tsx`, `format.ts`.
- `src\components\ui\FieldError.tsx`
- `docs\ferramentas.md`
- `docs\relatorios\21-experiencia-fitness-interativa.md` (este relatório)

## 5. Arquivos modificados

- `src/content/types.ts`:
  - `CtaIntent` ganhou `"tools"`;
  - `ToolsContent` perdeu `items` e ganhou `cta`;
  - `ToolItem` foi removido.
- `src/content/site.ts`:
  - `contact.messages.tools`;
  - `tools` (título, subtítulo, `cta`; lista de itens removida).
  - Ver incidente na seção 11.
- `src/content/privacy.ts`: parágrafo sobre as ferramentas.
- `src/components/sections/Tools.tsx`: a lista foi trocada pelo `CalculatorLauncher` e `statusLabel` foi removido.
- `src/components/forms/LeadForm.tsx`: usa a `FieldError` compartilhada (a cópia local foi removida).
- `src/lib/cta.test.ts`: fixture com `tools` e CTA das ferramentas incluído no teste de WhatsApp oficial.
- `src/app/globals.css`: seção "Ferramentas interativas".
- `docs/arquitetura.md`, `docs/planejamento.md`.
- Artefatos de build: `.next/`, `tsconfig.tsbuildinfo`.

## 6. Arquivos removidos

Nenhum arquivo foi removido. Saíram do código o tipo `ToolItem`, a lista de 6 itens "Em breve" e a `FieldError` local
do `LeadForm`, que foi movida para `ui/`.

## 7. Agentes utilizados

- `auditor`: revisão da etapa, só leitura (rodou `tsc` e `npm test`; não rodou navegador). Veredito: aprovado com
  ressalvas; itens corrigidos na seção 3.

## 8. Skills utilizadas

- `fitness-website`: regras das calculadoras (aviso, faixas plausíveis, faixas da OMS, limitações, sem prescrição).
- `relatorio-etapa`: modelo deste relatório.

## 9. Dependências

Nenhuma dependência foi instalada, atualizada ou removida. Gráficos, animações e modal usam só React, CSS e SVG.

## 10. Verificações e testes

Resultado final, depois das correções da auditoria:

| Comando | Resultado |
|---|---|
| `npm run typecheck` | passou |
| `npm run lint` | passou, sem avisos |
| `npm test` | **123 testes, 123 aprovados, 0 falhas** (eram 107; +16 em `calculators.test.ts`) |
| `npm run build` | passou (11 rotas) |

**Testes novos** (`src/lib/calculators/calculators.test.ts`):
- **Entrada:** vírgula/ponto; vazio; texto, negativo, milhar e notação científica; bordas de 30/300 kg e 100/250 cm.
- **Idade:** 18 e 100 aceitos; 17 vira "menor"; 0 e 101 ficam fora da faixa; decimal é recusado.
- **IMC:**
  - 70 kg e 175 cm → 22,9 (peso adequado);
  - casos nas seis faixas, incluindo 24,98 exibido como 25,0 e classificado como sobrepeso;
  - combinações impossíveis são recusadas.
- **US Navy:**
  - homem com 178, 38 e 86 cm → 17,2%; mulher com 165, 33, 72 e 98 cm → 26,9%;
  - a versão feminina exige o quadril;
  - medidas inconsistentes e fora da faixa são recusadas.
- **Mifflin–St Jeor:**
  - homem com 30 anos, 80 kg e 180 cm → 1780; mulher com 25 anos, 60 kg e 165 cm → 1345,25;
  - com fator 1,55 → 2759; com 1,2 → 1614;
  - os fatores ficam em ordem crescente.

**Navegador** (Chrome headless via CDP, `next start` do build final, em 1440, 768, 390 e 320 px; rodado também depois
das correções da auditoria):
- **Seção:** título e subtítulo novos, 3 cards, as 2 fotos mantidas e "Em breve" ausente.
- **Abrir:**
  - o modal abre e a página trava;
  - tamanhos: 736×852 em 1440×900, 720×976 em 768, 390×844 em 390 e 320×640 em 320;
  - sem rolagem horizontal interna.
- **IMC:**
  - "Continuar" sem escolha → erro e foco no rádio;
  - "menos de 18" → orientação, sem avanço e com o foco nela;
  - campos vazios → erros e foco no primeiro;
  - "abc" e 90 cm → mensagens de formato e de faixa;
  - 300 kg e 100 cm → combinação implausível, com foco na mensagem;
  - 70 kg e 175 cm → **22,9 · Peso adequado**, faixa ativa na legenda, aviso educacional e anúncio "Seu IMC: 22,9.
    Peso adequado.";
  - CTA `https://wa.me/5562981278294?text=…` com `target=_blank` e `rel="noopener noreferrer"`;
  - "Refazer" volta à etapa 1;
  - o X fecha, destrava a página, desmonta a ferramenta e devolve o foco a "Começar: Calculadora de IMC".
- **Gordura:**
  - idade 17 → "Esta ferramenta é para adultos";
  - instruções "Como medir" visíveis;
  - campo de quadril só no feminino;
  - pescoço 45 e abdômen 45 → aviso de incompatibilidade;
  - **17,2%** (homem) e **26,9%** (mulher);
  - `Esc` fecha e devolve o foco ao card.
- **Calorias:**
  - "Ver resultado" sem nível de atividade → erro;
  - "Voltar" funciona;
  - **1.780 / 2.759 kcal/dia**, com "Fator de atividade × 1,55" e barras proporcionais (ex.: 422/654 px);
  - **nenhuma requisição de rede** durante todo o uso da ferramenta.
- **Rolagem horizontal da página:** nenhuma nas 4 larguras.
- **Movimento reduzido:** sem animação de painel nem do marcador; o número final aparece direto.
- **Console:** só o `favicon.ico` 404, que já existia.
- **Capturas conferidas visualmente:**
  - cards em 1440 e 320;
  - abertura do IMC em 390;
  - resultados do IMC (1440 e 390), da gordura (390) e das calorias (320);
  - etapas com erro, campo preenchido com slider e lista de atividades (390).

**Problema achado nos testes e corrigido:** o resultado do IMC tinha rolagem horizontal interna no modal, porque o
trilho do marcador era deslocado inteiro com `translateX`. O marcador passou a andar por `left`; verificado sem
rolagem nas 4 larguras.

**Não verificado:**
- leitor de tela real (NVDA/VoiceOver) e aparelhos reais (iOS Safari, Android);
- Lighthouse/Core Web Vitals;
- 375, 414, 1024 e 1280 px;
- a navegação pelo teclado foi testada por eventos no navegador automatizado, não por uso manual.

## 11. Problemas encontrados

- **Incidente — apaguei por engano parte de `src/content/site.ts`:**
  - Um `sed` usou o número de linha da **primeira** ocorrência de `items: [` (a lista de Objetivos) em vez da de
    Ferramentas e apagou desde `objectives.items` até o fim de `tools`: os itens de objetivos e as seções método,
    prova social, planos e ferramentas inteiras.
  - **Recuperação:**
    - reconstruí o trecho a partir do conteúdo lido nesta sessão;
    - comparei, chave por chave, com o objeto `site` compilado no build anterior (`.next`, 12:31), via script;
    - o resultado foi **idêntico, exceto as 5 mudanças intencionais** desta etapa;
    - os comentários do código-fonte foram refeitos a partir da leitura feita nesta sessão;
    - o `auditor` também confirmou a integridade do arquivo;
    - a cópia danificada ficou só no scratchpad da sessão.
  - **Lição aplicada:** depois disso, as edições estruturais foram feitas por substituição de trechos únicos, com
    falha explícita se o marcador não fosse encontrado.
- **Shell:** heredocs falharam no Bash desta máquina; scripts e CSS foram gravados com a ferramenta de arquivos.
- **Ressalvas do auditor mantidas** (decisões):
  - **Idade numérica na gordura:** é usada só para confirmar adulto; uma pergunta sim/não minimizaria dados (LGPD).
    Mantida porque o pedido listou "Idade" entre os campos. Pode virar sim/não se o cliente preferir.
  - **Slider com campo vazio:** mostra um valor inicial (ex.: 70 kg, 170 cm) que ninguém digitou. O campo de texto
    continua vazio e é o que vale.
  - **Resultado anunciado duas vezes** (foco no título "Resultado" + região de status): é redundante, mas funciona.
- **Fora desta etapa, apontado pelo auditor:** o texto de Objetivos "recuperação mais rápida de suas lesões" é uma
  alegação de saúde que vale revisar com o cliente (CLAUDE.md, seção 13).

## 12. Decisões técnicas

- **`<dialog>` nativo em vez de biblioteca de modal:** já é o padrão do projeto (menu mobile). Traz inércia do fundo,
  `Esc` e camada superior sem dependência.
- **Lógica pura separada da UI** (`lib/calculators`), testável com `node --test`. A UI só formata e exibe.
- **Textos sem marca em `content/calculators.ts`:** reutilizáveis por outro profissional. O que é da marca (título da
  seção, CTA e mensagem do WhatsApp) ficou em `site.ts`.
- **Assistente comum** para as três ferramentas: um só lugar para progresso, foco, botões e anúncio, sem duplicação.
- **Gráficos em SVG/CSS a partir dos números calculados**, sem biblioteca de gráficos. Animações por keyframes
  `from` sobre variáveis CSS, desligadas com movimento reduzido. Contador com `requestAnimationFrame`.
- **Gordura sem faixas de classificação:** as faixas populacionais de % de gordura variam por fonte e poderiam soar
  como diagnóstico. O resultado traz número, margem de erro e limitações.
- **Mensagem do WhatsApp sem dados corporais:** dados de saúde são sensíveis (LGPD), e a pessoa pode contar o que
  quiser na conversa.
- **Entrada de texto com `inputMode` decimal** (não `type="number"`): aceita vírgula e evita a rolagem que altera
  valores; o slider complementa no toque.

## 13. O que NÃO foi realizado

- Persistência ou envio de qualquer dado das ferramentas (por decisão de privacidade).
- Faixas de classificação para o percentual de gordura.
- Versões para menores de 18 anos (curvas por idade): só orientação.
- Commit, push e deploy. Nenhum outro projeto (incluindo LAND BC) foi tocado.

## 14. Pendências

- Testar com leitor de tela real e em aparelhos reais (iOS Safari e Android).
- Decidir com o cliente: idade numérica × pergunta sim/não na estimativa de gordura; revisão do texto "recuperação
  mais rápida de suas lesões" em Objetivos.
- Revisão jurídica da Política de Privacidade (já pendente) e revisão profissional dos textos das ferramentas, se
  desejado.
- Pendências anteriores continuam: PDF da planilha, armazenamento de contatos, dados legais, favicon.

## 15. Próxima etapa

Revisão do cliente nas três ferramentas (textos, tom e fluxo) e teste em aparelhos reais. Não foi executada
automaticamente.

## 16. Estado atual do projeto

- **Ferramentas:** a seção "Descubra seu ponto de partida" tem três ferramentas interativas em modal (IMC, gordura
  estimada pela US Navy, calorias por Mifflin–St Jeor), calculadas só no navegador, com validação, resultado animado,
  aviso educacional e CTA para o WhatsApp oficial.
- **Demais seções:** fotos, Método de cinco etapas, CREF e Orçamento sem alteração.
- **Verificações:** typecheck, lint, 123 testes e build passando; verificação em navegador em 320/390/768/1440.
- **Auditoria:** aprovada com ressalvas; o problema de contraste e o código morto foram corrigidos.
- **`site.ts`:** íntegro depois do incidente, confirmado por comparação com o build anterior.
- Sem commit, push ou deploy.
