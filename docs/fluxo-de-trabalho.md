# Fluxo de trabalho — agentes e skills

Como usar a arquitetura do Claude Code deste projeto durante o desenvolvimento.

## Conceitos

| Recurso | Onde fica | O que é | Como é usado |
|---|---|---|---|
| **CLAUDE.md** | raiz | Regras permanentes do projeto | Carregado automaticamente em toda sessão |
| **Agentes** | `.claude/agents/*.md` | Especialistas com contexto próprio | Acionados nas situações abaixo (ex.: "use o agente seo para revisar a home") |
| **Skills** | `.claude/skills/*/SKILL.md` | Conhecimento e checklists reutilizáveis | Carregadas quando a tarefa pede (automaticamente pela descrição ou por `/nome-da-skill`) |
| **Proteções** | `.claude/settings.json` | Regras de permissão do Claude Code | Pedem confirmação antes de instalar, gerar projeto, `git init/commit/push`; bloqueiam push forçado |

### Quando acionar um agente
Um agente especializado é acionado **somente** quando:
1. o usuário solicita;
2. ele é necessário para concluir uma fase formal do fluxo (tabela abaixo);
3. uma regra do projeto exige a participação dele (ex.: `auditor` ao fim de uma etapa).

O Claude Code consegue delegar a um agente por conta própria, com base na `description` dele. A regra acima (também
no `CLAUDE.md`, seção 19) restringe isso: tarefas pequenas e locais (ajustar um texto, corrigir um espaçamento) são
feitas pela sessão principal, sem delegação. Consultar uma skill não é delegar e pode ser feito sempre que útil.

### Fronteira entre `conversao-cro` e `fitness-ux`
| Agente | Responsável por |
|---|---|
| `conversao-cro` | Funil, ordem das seções, CTAs, formulários, geração de leads e conversão |
| `fitness-ux` | Conteúdo específico do nicho, experiência do usuário fitness, calculadoras, ética e apresentação de resultados |

Em temas compartilhados (ex.: depoimentos), o `fitness-ux` define o que pode ser mostrado e como, e o
`conversao-cro` define onde isso entra no funil.

## Fluxo macro

```
Planejamento → Arquitetura → UX/UI → Desenvolvimento → Conversão → SEO
→ Performance → Mobile QA → Segurança/LGPD → Auditoria final
```

| # | Fase | Agente(s) principais | Skills de apoio | Saída esperada |
|---|---|---|---|---|
| 1 | Planejamento | `conversao-cro`, `fitness-ux` | conversion-landing-page, fitness-website | Objetivo, público, ação principal, mapa de seções, lista de conteúdo real disponível e faltante |
| 2 | Arquitetura | `arquiteto` | — | Stack, pastas, modelo de conteúdo/marca, dependências justificadas |
| 3 | UX/UI (design system) | `ui-ux-premium` | premium-web-design, accessibility | Tokens, tipografia, componentes base, direção de arte |
| 4 | Desenvolvimento | (sessão principal) | todas conforme a tarefa | Implementação incremental e verificada |
| 5 | Conversão | `conversao-cro` | conversion-landing-page | CTAs, formulário e copy revisados |
| 6 | SEO | `seo` | seo | Metadata, JSON-LD, sitemap/robots |
| 7 | Performance | `performance` | performance | Métricas medidas, metas atingidas ou justificadas |
| 8 | Mobile QA | `mobile-qa` | mobile-qa, accessibility | Checklist executado, problemas reportados/corrigidos |
| 9 | Segurança/LGPD | `security-lgpd` | security-lgpd | Checklist e inventário de dados |
| 10 | Auditoria final | `auditor` | accessibility, relatorio-etapa | Veredito + achados por severidade, incluindo a coerência dos relatórios |

As fases 5 a 9 podem ser aplicadas por seção/incremento, não apenas no final. Pule fases que não se aplicam (ex.: sem formulário → revisão de segurança mais curta), mas registre que foram puladas.

## Regras para o desenvolvimento do site

Quando a construção começar:
1. **Planejar** primeiro.
2. **Definir a arquitetura.**
3. **Definir o design system.**
4. **Implementar** em incrementos pequenos.
5. **Testar** (build, lint, tipos, testes, visual, mobile).
6. **Auditar** com o agente `auditor`.
7. **Gerar o relatório da etapa** em `docs/relatorios/NN-nome-da-etapa.md` (skill `relatorio-etapa`).
8. **Só então** considerar a etapa concluída.

Nada de instalar dependências, inicializar framework, fazer commit ou push sem pedido explícito.

## O que é uma "etapa" (e quando gerar relatório)

Gera relatório em `docs/relatorios/` (skill `relatorio-etapa`):
- cada fase formal do fluxo (as 10 fases da tabela acima);
- cada auditoria;
- qualquer etapa explicitamente declarada pelo usuário (ex.: "etapa de correção da arquitetura").

Não gera relatório: pequenos incrementos dentro de uma mesma fase (ajustar uma seção, corrigir um bug pontual),
a menos que o usuário peça. Eles entram no relatório da fase quando ela for concluída.

Para saber o estado atual do projeto, leia o relatório de maior número em `docs/relatorios/` (seção 16).

## Definição de pronto (por etapa)

- [ ] Objetivo da etapa atendido
- [ ] Verificações executadas e resultados reais relatados
- [ ] Nenhum dado inventado; placeholders explícitos onde falta conteúdo
- [ ] Acessibilidade e mobile verificados (quando há interface)
- [ ] Auditoria sem itens bloqueantes
- [ ] Relatório da etapa criado em `docs/relatorios/` com o próximo número sequencial

## Exemplos de pedidos

- "Vamos iniciar o Planejamento. Use os agentes conversao-cro e fitness-ux para um personal trainer presencial."
- "Use o agente arquiteto para propor a estrutura do projeto. Não instale nada ainda."
- "Use o agente ui-ux-premium para definir o design system a partir do planejamento aprovado."
- "Revise a seção de planos com o agente conversao-cro."
- "Rode o agente mobile-qa na home."
- "Use o agente auditor para revisar a etapa de design system."

## Manutenção desta arquitetura

- Nova regra permanente → `CLAUDE.md`.
- Novo conhecimento reutilizável → nova skill em `.claude/skills/<nome>/SKILL.md`.
- Novo papel especializado recorrente → novo agente em `.claude/agents/<nome>.md`.
- Evite duplicar conteúdo: agentes referenciam skills em vez de copiá-las.
- Proteções de operação → `.claude/settings.json` (versionado, vale para todos). Preferências pessoais →
  `.claude/settings.local.json` (ignorado pelo `.gitignore`).
- Arquivos que devem ficar fora de um futuro repositório → `.gitignore`.
