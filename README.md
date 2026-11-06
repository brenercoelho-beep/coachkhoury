# Fitness Premium Template

Template premium e reutilizável para landing pages e sites de alta conversão para personal trainers, coaches, CrossFit e musculação.
Primeiro projeto construído com ele: **Coach Khoury**.

**Status:** veja o relatório de maior número em `docs/relatorios/` (seção "Estado atual do projeto").

## Como rodar

Requer Node.js 22.18 ou superior (os testes rodam TypeScript direto no `node --test`).

```bash
npm install          # instala as dependências do package-lock.json
npm run dev          # http://localhost:3000
npm run check        # typecheck + lint + testes
npm run check:content  # lista pendências antes de publicar (falha enquanto houver alguma)
npm run build && npm start
```

## Estrutura

```
CLAUDE.md                     Regras principais do projeto (lidas automaticamente pelo Claude Code)
README.md                     Este arquivo
.env.example                  Variáveis de ambiente (sem valores reais)
src/brand/tokens.css          Cores da marca
src/content/                  Modelo de conteúdo (types.ts) e conteúdo do cliente (site.ts)
src/components/               Componentes, seções e formulário
src/lib/                      Lógica pura com testes
src/app/                      Rotas (home, política de privacidade, robots, sitemap)
public/brand/                 Logo e hashtag da marca
scripts/                      Verificação de conteúdo pendente
docs/arquitetura.md           Decisões técnicas e como adaptar a outra marca
docs/identidade-visual.md     Análise da identidade visual do cliente
docs/fluxo-de-trabalho.md     Como usar agentes e skills, fases, o que é uma etapa e definição de pronto
docs/relatorios/              Relatórios numerados gerados ao final de cada etapa (01-, 02-, ...)
.claude/settings.json         Proteções: confirmação antes de instalar, gerar projeto, git init/commit/push
.claude/agents/               Agentes especializados (acionados quando pedidos ou exigidos pelo fluxo)
.claude/skills/               Skills com conhecimento e checklists reutilizáveis
```

Comece por `docs/arquitetura.md` (código) e `docs/fluxo-de-trabalho.md` (processo).
