---
name: seo
description: Checklist prático de SEO técnico e semântico - metadata, headings, JSON-LD, sitemap, robots, canonical, Open Graph, imagens e SEO local. Use ao criar páginas ou revisar indexação antes de publicar.
---

# SEO

## 1. Metadata por página
- `title` único, ~50–60 caracteres, com termo principal + marca. Ex.: `Personal Trainer em [CIDADE] | [NOME]`.
- `meta description` única, ~140–160 caracteres, com benefício e chamada.
- `link rel="canonical"` absoluto.
- Open Graph (`og:title`, `og:description`, `og:image` 1200×630, `og:url`, `og:type`, `og:locale=pt_BR`) e Twitter Card.
- Favicon e ícones de app.

## 2. Semântica
- `lang="pt-BR"`; um `h1` por página; headings em ordem.
- Landmarks: `header`, `nav`, `main`, `footer`; seções com título.
- Links com texto descritivo (nada de "clique aqui").

## 3. Dados estruturados (JSON-LD)
Use apenas tipos compatíveis com o negócio real e dados visíveis na página:
- `LocalBusiness` ou subtipo (ex.: `ExerciseGym`, `SportsActivityLocation`) para local físico.
- `Person` para o profissional; `ProfessionalService` quando fizer sentido.
- `FAQPage` somente se a página tiver FAQ visível.
- `Organization`/`WebSite` na home.
**Nunca** criar `AggregateRating`/`Review` sem avaliações reais. Valide com Rich Results Test e validator.schema.org.

## 4. Rastreamento
- `sitemap.xml` com URLs canônicas.
- `robots.txt` apontando o sitemap; ambientes de preview/staging com `noindex`.
- URLs curtas, minúsculas, com hífens.
- Sem links quebrados; redirecionamentos 301 quando URLs mudarem.

## 5. Imagens
- `alt` descritivo, nome de arquivo descritivo, dimensões definidas, formatos modernos.

## 6. SEO local (quando houver endereço)
- Nome, endereço e telefone (NAP) idênticos no site, JSON-LD e perfis externos.
- Mapa incorporado de forma leve (carregamento tardio ou imagem estática com link).
- Conteúdo menciona cidade/bairro naturalmente, sem repetição forçada.

## Checklist rápido
- [ ] Title/description únicos
- [ ] Canonical + OG + Twitter
- [ ] Um h1, headings em ordem
- [ ] JSON-LD válido e verdadeiro
- [ ] Sitemap + robots corretos por ambiente
- [ ] Imagens com alt
- [ ] NAP consistente (se local)
