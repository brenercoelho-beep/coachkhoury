# Arquitetura do template

Como o projeto está organizado, por que foi feito assim e como adaptá-lo a outra marca.

## 1. Stack

| Camada | Escolha | Versão | Por quê |
|---|---|---|---|
| Framework | Next.js (App Router) | 16.3.6 | Páginas estáticas (rápidas e baratas), metadata/SEO nativos, imagens e fontes otimizadas |
| UI | React | 19.3.0 | Base do Next |
| Linguagem | TypeScript (strict) | 6.0.3 | O TS 7 ainda não é aceito pelo `typescript-eslint` (exige `< 6.1`) |
| Estilos | Tailwind CSS | 4.3.3 | Tokens definidos em CSS (`@theme`), sem arquivo de config JS |
| Lint | ESLint + `eslint-config-next` | 9.39.5 | Inclui regras de acessibilidade (jsx-a11y) e Core Web Vitals. O ESLint 10 ainda não é aceito pelo `eslint-plugin-react` |
| Testes | `node --test` nativo | Node ≥ 22.18 | Roda TypeScript direto; nenhuma dependência de teste |
| Animação por scroll | GSAP + ScrollTrigger | 3.15.0 | Só na abertura do hero (seção 6). Licença: "Standard no-charge license" (gsap.com/standard-license), que permite uso comercial mas tem condições próprias; conferir a cada cliente |

**GSAP só onde traz ganho real.** As animações simples (entrada do hero, reveal por scroll, movimento sutil da
mídia) continuam em CSS e `IntersectionObserver`. O GSAP/ScrollTrigger é usado apenas na abertura do hero
(`hero-intro-motion.ts`), carregado por `import()` depois da hidratação (~45 KB gzip, fora do HTML inicial).
Motivos: scroll suavizado (`scrub`), `matchMedia` com limpeza automática e funcionamento em navegadores sem
`animation-timeline` em CSS.

**Sem `create-next-app`.** A pasta já tinha `CLAUDE.md`, `README.md`, `.claude/` e `docs/`; o gerador exige
pasta vazia e poderia sobrescrever arquivos. O `package.json` e as configurações foram escritos à mão.

## 2. Pastas

```
src/
  brand/tokens.css          Cores da marca (ÚNICO arquivo de cores a trocar por cliente)
  content/
    types.ts                Modelo de conteúdo genérico (serve para qualquer marca fitness)
    pending.ts              Marcador de conteúdo pendente: pending("[...]")
    site.ts                 Conteúdo do cliente atual (Coach Khoury)
    privacy.ts              Modelo da Política de Privacidade (a revisar por jurídico)
  config/planilha.ts        Liga o download do material gratuito (ver docs/COMO-INSERIR-PLANILHA.md)
  data/                     Base de academias do configurador (ver docs/localizacao.md)
  lib/                      Lógica pura e testada (WhatsApp, CTAs, configurador, lista de espera, calculators/ = fórmulas)
  components/
    ui/                     Peças base: ButtonLink, SectionHeader, Pending, Reveal, FieldError
    layout/                 SiteHeader, MobileMenu, SiteFooter
    media/HeroMedia.tsx     Ponto de extensão da mídia do hero
    sections/               Uma seção da landing por arquivo
    forms/WaitlistForm.tsx  Material gratuito "Em breve": nome + WhatsApp → mensagem pronta no WhatsApp
    tools/                  Ferramentas interativas (IMC, gordura, calorias) em modal; ver docs/ferramentas.md
  app/                      Rotas: layout, home, política de privacidade, robots, sitemap, ícones e imagem Open Graph
public/brand/               Arquivos da marca (logo, hashtag)
public/media/khoury/images/ Fotos editoriais (ver docs/fotos.md)
public/downloads/           PDF do material gratuito, quando existir (ver docs/COMO-INSERIR-PLANILHA.md)
public/_headers             Cabeçalhos de segurança e cache (lidos pelo Cloudflare Pages)
scripts/check-pending-content.mjs   Lista o conteúdo pendente antes de publicar
docs/identidade-visual/     Arquivo oficial da marca e artes extraídas
```

## 3. Separação de responsabilidades

| O quê | Onde | Troca por cliente? |
|---|---|---|
| Identidade (cores) | `src/brand/tokens.css` | sim |
| Identidade (logo, hashtag, fontes) | `public/brand/`, `src/app/layout.tsx` (fonte) | sim |
| Conteúdo e configuração | `src/content/site.ts` | sim |
| Modelo de conteúdo | `src/content/types.ts` | não |
| Componentes e seções | `src/components/` | não |
| Regras (WhatsApp, validação) | `src/lib/` | não |

Nenhum componente contém texto de uma marca: tudo vem de `site.ts`.

### Como criar o site de outro profissional
1. Trocar os arquivos de `public/brand/` e os valores de `src/brand/tokens.css` (checar o contraste).
2. Reescrever `src/content/site.ts` (o TypeScript aponta tudo o que falta).
3. Desativar seções sem material: `socialProof.enabled`, `leadMagnet.enabled`.
4. Rodar `npm run check` e `npm run check:content`.

## 4. Conteúdo pendente

O que o cliente ainda não forneceu é declarado com `pending("[TÍTULO — instrução]")`, nunca com texto inventado.
- Na tela, aparece como um bloco tracejado "Conteúdo pendente" (componentes `PendingBlock`/`PendingInline`).
- `npm run check:content` lista todos os itens e **falha** enquanto houver algum: rodar antes de publicar.
- Enquanto houver pendências, `seo.indexable` fica `false` (gera `noindex` e `robots.txt` bloqueando tudo).

## 5. Temas por seção

Cada seção declara um tema: `theme-dark` (padrão), `theme-light` ou `theme-brand` (vermelho). O tema
redefine variáveis (`--surface`, `--fg`, `--fg-muted`, `--line`, `--accent-text`, `--focus-ring`), e os
utilitários do Tailwind (`bg-surface`, `text-fg`…) as acompanham. Assim, um componente funciona em
qualquer fundo sem variações manuais, e cada combinação já tem o contraste verificado.

## 6. Mídia do hero, abertura cinematográfica e técnicas de scroll

`HeroMedia` recebe `content.hero.media`, que pode ser:
- `pending(...)` — moldura de mídia pendente (estado atual);
- `{ kind: "image", ... }` — imagem com `priority` (é o elemento LCP);
- `{ kind: "video", src, type, poster }` — vídeo mudo em loop, **só a partir de 768px**; o pôster é o LCP
  e é o que aparece com `prefers-reduced-motion`.

Movimento sutil: a classe `.hero-drift` usa `animation-timeline: scroll()` (CSS puro). Navegadores sem
suporte simplesmente não animam.

**Para testar as três técnicas de scroll**, sem mexer nas seções:
1. Acrescentar um novo `kind` em `HeroMedia` (`content/types.ts`), por exemplo `"scroll-video"` ou `"frame-sequence"`.
2. Criar o renderizador em `src/components/media/` (componente cliente, carregado sob demanda).
3. Adicionar o ramo correspondente em `HeroMedia.tsx`.
4. Medir LCP/INP antes e depois (agente `performance`) e comparar as técnicas.

O GSAP/ScrollTrigger já está disponível (abertura, abaixo) e pode ser reutilizado nessa comparação.

### Abertura cinematográfica (`hero.intro`, opcional)

Quando `content.hero.intro` existe, `Hero.tsx` envolve o conteúdo do hero com `HeroIntro`
(`src/components/media/HeroIntro.tsx`). Sem `intro`, o hero fica como antes.

- **Estrutura, toda em CSS:** um palco `sticky` (vídeo, pôster, véu, logo), um espaçador que define a
  duração do scroll (70svh no celular, 130svh a partir de 768px) e o conteúdo do hero, que sobe por cima do
  palco. Não usa o pin do GSAP, então não há salto de layout na hidratação.
- **Logo:** cada camada é um `<svg><use href="arquivo.svg#id">`, com os ids e o `viewBox` definidos no
  conteúdo. O arquivo SVG da marca não é alterado. Ordem de montagem: `symbol → name → title → outline`.
- **Movimento:** `hero-intro-motion.ts` (GSAP, `import()` sob demanda, `gsap.matchMedia`). O scroll define o
  progresso-alvo e a linha do tempo o persegue com suavização e velocidade máxima (`MAX_RATE`), para um swipe
  rápido não montar o logo de uma vez. O vídeo roda na velocidade natural.
- **Vídeo:** em qualquer largura (também no celular, a pedido do cliente), com movimento permitido, sem
  `saveData` e com o formato suportado; se o autoplay for bloqueado, tenta de novo no próximo toque. O
  arquivo é pedido apenas quando a abertura está na tela e é pausado quando ela sai. O botão de pausa atende
  o WCAG 2.2.2.
- **Estados:** o padrão do CSS é a composição final estática, que vale sem JS, com `prefers-reduced-motion`,
  em navegadores sem `@media (scripting)` ou se o módulo falhar (`data-state="static"`). Os estados iniciais
  da montagem existem só sob `@media (scripting: enabled) and (prefers-reduced-motion: no-preference)`, com os
  mesmos valores do `from` no GSAP.
- **Para outra marca:** fornecer um SVG com uma camada por id, o `viewBox` no sistema de coordenadas dos
  paths, o vídeo e um pôster (frame do próprio vídeo).

## 7. Site estático, formulários e envio

O site é exportado como **estático** (`output: "export"` no `next.config.ts`; `npm run build` gera `out/`) e
publicado no Cloudflare Pages. Não há servidor, rotas de API, banco de dados nem envio de dados ao site:
- **Material gratuito** (`config/planilha.ts`, `FreeDownloads`, `LeadForm`, `lib/free-downloads.ts`): com
  `PLANILHAS_DISPONIVEIS` e os arquivos em `public/downloads/planilhas/` (conferidos no build por `lib/public-file.ts`),
  nome + WhatsApp validados no navegador liberam os downloads (guardados só no sessionStorage), com seletor
  Feminino/Masculino; depois do download, um botão abre o WhatsApp do Coach com a mensagem pronta. Sem nenhum arquivo,
  volta ao "Em breve" (`WaitlistForm`, `lib/waitlist.ts`), que abre o WhatsApp com o pedido de aviso. Ver
  `docs/COMO-INSERIR-PLANILHA.md`.
- **Configurador de planos**: busca local de academias e mensagem pronta para o WhatsApp (`docs/localizacao.md`).
- **Cabeçalhos de segurança**: `public/_headers` (o `headers()` do Next não existe em export estático).

As rotas de API e os módulos de servidor anteriores (formulário de e-mail, Google Places) foram retirados em
2026-11-06 e estão guardados fora do projeto, em `../backup-fitness-premium/`.

## 8. Preparação para o futuro (não implementado)

Checkout, assinatura, área do aluno, login, biblioteca de treinos e dashboard **não foram implementados**.
A estrutura em rotas do App Router permite adicioná-los depois como novas rotas (ex.: `app/(aluno)/...`),
sem alterar a landing. Autenticação, pagamentos e armazenamento de dados exigem decisão de arquitetura
e revisão de segurança/LGPD antes de começar.

## 9. Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Gera o site estático em `out/` (pasta publicada no Cloudflare Pages) |
| `npm run typecheck` | TypeScript sem emitir arquivos |
| `npm run lint` | ESLint |
| `npm test` | Testes unitários (`src/**/*.test.ts`) |
| `npm run check` | typecheck + lint + testes |
| `npm run check:content` | Lista o conteúdo pendente; falha se faltar algo |
| `npm run academias` | Atualiza a base de academias do configurador (OpenStreetMap); ver docs/localizacao.md |
