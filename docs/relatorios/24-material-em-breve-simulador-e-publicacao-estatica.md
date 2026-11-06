# Relatório da Etapa

## 1. Objetivo
Registrar três trabalhos feitos depois do relatório 23:
1. **Material gratuito em "Em breve":** formulário que leva ao WhatsApp e uma flag para ativar o download depois.
2. **Simulador de orçamento refeito:**
   - base local de academias (OpenStreetMap + distância de carro pré-calculada);
   - busca local;
   - regras de preço com limite de 25 km;
   - fluxo de WhatsApp para academia fora da lista, sem distância ou acima do limite.
3. **Preparação para o Cloudflare Pages:**
   - export estático;
   - vídeos comprimidos;
   - vitrine sem prévia automática;
   - SEO básico;
   - `.gitignore`;
   - `git init` e commit "Versão 1.0 - publicação".

Não houve deploy.

## 2. Data
2026-11-06, obtida com `date +%Y-%m-%d` (Bash).

## 3. O que foi realizado

### 3.1 Material gratuito ("Em breve")
- **Flag:** config única em `src/config/planilha.ts` com `PLANILHA_DISPONIVEL = false`, o caminho do arquivo e o nome do download.
  - A seção mostra o download só se a flag for `true` **e** o arquivo existir em `public/downloads/`.
  - Com a flag `true` e o arquivo ausente, continua "Em breve" e o build mostra um aviso.
- **Estado "Em breve":**
  - selo, título e texto;
  - formulário com nome e WhatsApp, botão "Quero receber primeiro";
  - abre o WhatsApp do Coach com "Olá! Quero receber a planilha gratuita assim que sair. Meu nome é {nome}" e uma linha com o WhatsApp informado.
  - Nada é enviado ao site.
- **Bloco "O que você recebe":** oculto enquanto o conteúdo for placeholder.
- **Passo a passo:** `docs/COMO-INSERIR-PLANILHA.md`.
- **`scripts/check-pending-content.mjs`:** não bloqueia o build (`npm run build` = `next build`).

### 3.2 Simulador de orçamento
- **Script `npm run academias` (`scripts/build-academias.mjs`):**
  - Overpass (OpenStreetMap) para Goiânia, Aparecida de Goiânia, Senador Canedo e Trindade, mais `src/data/academias-manuais.json` (vazio, `[]`);
  - distância de carro pelo openrouteservice Matrix, só se `ORS_API_KEY` existir em `.env.local`;
  - gera `src/data/academias.json` e `docs/academias-para-revisao.csv`;
  - resultado atual: 28 academias, 0 com distância (sem chave ORS).
- **Busca local com fuse.js:** ignora acento, maiúscula e erro de digitação. A base só carrega na tela do local.
- **Removidos:** busca ao vivo no Nominatim (rota `/api/location/search` e `src/lib/location/nominatim.ts`), fallback por CEP/endereço e estimativa por linha reta.
- **Preço:** a faixa de distância foi para `distanceCharge`. O comportamento acima de 25 km fica em `site.plans.pricing.distance.aboveMax`, hoje `"consult"`.
- **"Valor sob consulta":**
  - vale para academia fora da lista, sem distância ou acima de 25 km;
  - formulário com "Nome da academia" (obrigatório) e "Bairro / cidade" (opcional);
  - prévia da mensagem na tela;
  - botão "Calcular com o Coach Khoury no WhatsApp", com link `wa.me` + `encodeURIComponent`.
- **Política de privacidade:** três parágrafos atualizados para a busca local e o envio pelo WhatsApp.
- **Bug corrigido:** uma nova busca sem resultado mantinha no formulário o nome da busca anterior.

### 3.3 Preparação para publicação (Cloudflare Pages)
- **Export estático:**
  - `next.config.ts` passou a usar `output: "export"` e `images: { unoptimized: true }`;
  - `headers()` saiu; os cabeçalhos de segurança foram para `public/_headers` (mais cache longo em `/_next/static/*`);
  - `robots.ts` e `sitemap.ts` com `export const dynamic = "force-static"`.
- **Rotas de API sem uso:** `/api/material-gratuito`, `/api/places/autocomplete`, `/api/places/distance`.
  - Os módulos que só elas usavam também saíram: `LeadForm`, `free-material`, `lead-validation`, `google-maps`, `api-guard` (com seus testes) e `lib/leads/store.ts`.
  - Foram **movidos** (não apagados) para `C:\Users\Brener\Documents\PROJETOS SITES\backup-fitness-premium\2026-11-06-export-estatico\`.
- **`/hero-test` (experimental):** passou a ler `?mode=&format=` no navegador (`HeroTestSwitch`, com `useSearchParams` + `Suspense`). As variantes são pré-renderizadas no build.
- **Vitrine de depoimentos:** a prévia automática muda em loop e o botão de pausa da prévia foram removidos. O vídeo (`preload="none"`) só baixa e toca ao clicar em "Assistir com som", já com som e controles.
- **Vídeos:**
  - originais (1080×1920, 43 a 67 MB) copiados para `C:\Users\Brener\Documents\PROJETOS SITES\originais-depoimentos\videos-originais\`;
  - recomprimidos para 720×1280, H.264 crf 23 preset slow, AAC 128k, `+faststart`;
  - teto de bitrate onde o crf 23 sozinho passava de 20 MB:
    - Débora e Daniela: 1500k;
    - Gleice: 1300k;
    - Marizia: 1600k.
  - `width/height` atualizados para 720×1280 em `site.ts`.
- **SEO:**
  - `site.seo.url = "https://coachkhoury.com"` (`site-url.ts` usa `NEXT_PUBLIC_SITE_URL || site.seo.url`);
  - imagem Open Graph/Twitter 1200×630 (logo + foto real `khoury-coach.webp`), gerada com o Chrome headless;
  - Twitter `summary_large_image`;
  - `favicon.ico` (16/32/48, PNG embutido), `icon.png` 512 e `apple-icon.png` 180;
  - `check:content` deixou de exigir `NEXT_PUBLIC_SITE_URL`.
- **`.gitignore`:** `.env.local` explícito e regras para mídias originais (`originais/`, `originais-*/`, `*-original.mp4`, `*.original.mp4`, `*.mov`).
- **`.env.example`:** removida a `GOOGLE_MAPS_API_KEY`. `NEXT_PUBLIC_SITE_URL` agora é descrita como opcional. `ORS_API_KEY` foi adicionada.
- **Git:**
  - `git init -b main`;
  - identidade só deste repositório: "Brener" <brenercoelho@gmail.com>;
  - commit `aa74d13` "Versão 1.0 - publicação", com 674 arquivos.

## 4. Arquivos e pastas criados
- **Configuração e conteúdo:**
  - `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\config\planilha.ts`
  - `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\.git\`
- **Componentes:**
  - `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\forms\WaitlistForm.tsx`
  - `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\lab\HeroTestSwitch.tsx`
- **Bibliotecas e testes:**
  - `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\lib\waitlist.ts`
  - `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\lib\waitlist.test.ts`
  - `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\lib\location\gym-search.ts`
  - `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\lib\location\gym-search.test.ts`
- **Base de academias:**
  - `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\data\academias.json`
  - `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\data\academias-manuais.json`
  - `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\scripts\build-academias.mjs`
- **Documentação:**
  - `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\docs\academias-para-revisao.csv`
  - `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\docs\COMO-INSERIR-PLANILHA.md`
  - `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\docs\relatorios\24-material-em-breve-simulador-e-publicacao-estatica.md` (este relatório)
- **Arquivos públicos:**
  - `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\public\downloads\` (com `.gitkeep`)
  - `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\public\_headers`
- **SEO e ícones (`src\app\`):**
  - `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\app\opengraph-image.jpg`
  - `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\app\opengraph-image.alt.txt`
  - `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\app\twitter-image.jpg`
  - `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\app\twitter-image.alt.txt`
  - `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\app\favicon.ico`
  - `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\app\icon.png`
  - `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\app\apple-icon.png`
- **Fora do projeto (backups):**
  - `C:\Users\Brener\Documents\PROJETOS SITES\originais-depoimentos\videos-originais\` (4 MP4 originais)
  - `C:\Users\Brener\Documents\PROJETOS SITES\backup-fitness-premium\2026-11-06-export-estatico\` (arquivos movidos, ver seção 6)

## 5. Arquivos modificados
- **Configuração:** `next.config.ts`, `package.json`/`package-lock.json` (fuse.js e o script `academias`), `.gitignore`, `.env.example`.
- **Conteúdo:**
  - `src/content/site.ts`: leadMagnet, pricing.distance, serviceArea, rótulos de localização, bloco `consult`, `seo.url`, dimensões dos vídeos;
  - `src/content/types.ts`;
  - `src/content/privacy.ts`.
- **Seções e simulador:**
  - `src/components/sections/LeadMagnet.tsx`;
  - `src/components/sections/TestimonialShowcase.tsx`;
  - `src/components/plans/PlacePicker.tsx`, `PlanBuilder.tsx`, `PlanResult.tsx`.
- **Bibliotecas e testes:**
  - `src/lib/plan-builder.ts`, `src/lib/plan-builder.test.ts`;
  - `src/lib/location/providers.ts`, `place-search.ts` e respectivos testes;
  - `src/lib/site-url.ts`.
- **App:**
  - `src/app/layout.tsx` (Twitter `summary_large_image`);
  - `src/app/robots.ts`, `src/app/sitemap.ts`;
  - `src/app/hero-test/page.tsx`;
  - `src/app/globals.css` (estilos do consult/atribuição; remoção de `.pv-pending-box` e `.proof-preview-toggle`).
- **Scripts e docs:** `scripts/check-pending-content.mjs`, `docs/localizacao.md`.
- **Mídia:** `public/videos/depoimentos/*.mp4` (substituídos pelas versões comprimidas).

## 6. Arquivos removidos
- **Apagados (feitos antes do bloqueio de permissão de exclusão):**
  - `src/app/api/location/search/route.ts`;
  - `src/lib/location/nominatim.ts`.
- **Movidos para `C:\Users\Brener\Documents\PROJETOS SITES\backup-fitness-premium\2026-11-06-export-estatico\` (recuperáveis):**
  - Rotas:
    - `src/app/api/material-gratuito/route.ts`
    - `src/app/api/places/autocomplete/route.ts`
    - `src/app/api/places/distance/route.ts`
  - Formulário: `src/components/forms/LeadForm.tsx`
  - Bibliotecas e testes:
    - `src/lib/free-material.ts` + teste
    - `src/lib/lead-validation.ts` + teste
    - `src/lib/google-maps.ts` + teste
    - `src/lib/api-guard.ts` + teste
    - `src/lib/leads/store.ts`
  - `public/material-gratuito/.gitkeep`
- As pastas vazias `src/app/api/...` e `public/material-gratuito/` continuam no disco; não entram no Git.

## 7. Agentes utilizados
Nenhum agente especializado foi utilizado.

## 8. Skills utilizadas
`relatorio-etapa` (este relatório). Nenhuma outra skill foi carregada.

## 9. Dependências
- Instalada (com pedido do usuário): `fuse.js` ^7.5.0.
- Nenhuma outra dependência foi instalada, atualizada ou removida.

## 10. Verificações e testes

**`npm run check` (typecheck + lint + testes):**
- ao fim do simulador: 129/129;
- ao fim da preparação: 105/105, saída 0. A diferença de 24 são os testes dos módulos movidos para o backup.

**`npm run build`:** passou, gerando `out/` com 12 rotas estáticas: `/`, `/_not-found`, `/hero-test`, `/politica-de-privacidade`, `/robots.txt`, `/sitemap.xml` e os 4 arquivos de imagem/ícone (`/opengraph-image.jpg`, `/twitter-image.jpg`, `/icon.png`, `/apple-icon.png`).

**Pasta `out/`:**
- 570 arquivos, 129 MB, nenhum acima de 25 MB;
- maior arquivo: `debora-e-daniela.mp4`, 17,43 MB.

**Vídeos:**
- `ffprobe` confirmou 720×1280, H.264 + AAC;
- o átomo `moov` está antes do `mdat` (faststart) nos 4.

**Teste no navegador** (Chrome headless contra `out/` servido localmente, 390 e 1440 px):
- **Vitrine:**
  - nenhum `.mp4` pedido antes do clique;
  - o vídeo toca com som e controles após o clique;
  - a troca de slide desmonta o vídeo.
- **Material gratuito:** "Em breve" com o botão "Quero receber primeiro", sem link de download.
- **Simulador:** "Não encontrei minha academia" → formulário → link `wa.me/5562981278294` com a mensagem esperada.
- **Página inteira:**
  - sem rolagem horizontal, sem erros no console;
  - nenhuma requisição a domínio externo.
- **Política de privacidade:** abre normalmente.
- **`/hero-test`:** `?mode=gif` e `?mode=frames&format=webp` selecionam a variante certa.
- **Arquivos de SEO:** `robots.txt`, `sitemap.xml`, `favicon.ico` e `opengraph-image.jpg` respondem 200. Uma rota inexistente responde 404.

**Varredura do HTML gerado:**
- WhatsApp único nos botões: `5562981278294`;
- números de teste só em testes e comentários;
- sem `href="#"` nem vazio;
- única âncora quebrada: `/#antes-e-depois`.

**Material gratuito:** os três estados da flag foram testados no `next dev` (false; true sem arquivo; true com arquivo).

**Simulador:** cenários testados no `next dev` em 1440 e 390 px:
- K30X;
- academias de várias regiões;
- erro de digitação;
- com preço;
- acima de 25 km;
- sem distância;
- inexistente;
- campo vazio;
- falha ao carregar a base.

**Não verificado:**
- celular real;
- deploy real no Cloudflare Pages (incluindo a aplicação do `_headers`);
- compartilhamento real da imagem Open Graph em redes sociais.

## 11. Problemas encontrados
- **Vídeos acima do limite:** com crf 23 puro, três vídeos passaram de 20 MB (23 a 34 MB). Resolvido com teto de bitrate.
- **Favicon:** o `.ico` gerado pelo ffmpeg não decodificava no Turbopack. Foi refeito como ICO com PNG embutido.
- **Robots/sitemap:** o build exigiu `dynamic = "force-static"` neles com `output: "export"`.
- **Exclusão bloqueada:** a permissão bloqueou apagar arquivos, e por isso eles foram movidos para backup.
- **Prefetch em `/hero-test`:** o próprio prefetch da página pede `__next.hero-test.__PAGE__.txt`, mas o build grava `__next.hero-test/__PAGE__.txt`. Dá 404 e o clique cai para navegação normal. É comportamento do Next 16 no export e só afeta a página experimental.
- **Cobertura do OpenStreetMap:** muito baixa nas 4 cidades (28 academias com nome).
- **Âncora quebrada:** `/#antes-e-depois` no CTA do hero, causada numa tarefa anterior pela remoção do bloco "Antes e depois". Não corrigida.

## 12. Decisões técnicas
- **Export estático** em vez de `@opennextjs/cloudflare`: nenhuma funcionalidade usada pelo site precisa de servidor.
- **Imagens sem otimização (`unoptimized`):** já são WebP leves. Um loader próprio exigiria um serviço externo.
- **Cabeçalhos em `public/_headers`:** é o formato lido pelo Cloudflare Pages.
- **`/hero-test` mantida:** passou a funcionar no navegador em vez de ser removida, para não perder funcionalidade.
- **Domínio em `site.seo.url`:** fica no conteúdo, com a variável de ambiente como substituição opcional, para o build no Cloudflare não depender de configuração.
- **`indexable` mantido `false`:** segue a regra do próprio projeto (há placeholders no rodapé). Por isso o `robots.txt` bloqueia a indexação e as páginas saem com `noindex`.
- **Teto de bitrate só onde o crf 23 passava de 20 MB:** os demais vídeos mantêm a qualidade do crf puro.
- **Distâncias pré-calculadas no script:** o visitante não envia dados a serviços externos. A chave ORS nunca vai para o navegador.

## 13. O que NÃO foi realizado
- Deploy e push (não pedidos).
- Correção da âncora `/#antes-e-depois`.
- Remoção da mídia sem uso (~27 MB em `public/media/khoury/`) e da `/hero-test` com `public/lab` (22 MB), que vão junto na publicação.
- Atualização de `docs/google-maps.md` e `docs/material-gratuito.md`, que ainda descrevem as rotas removidas.
- Atualização do trecho da política de privacidade sobre o antigo formulário de e-mail do material.
- Limpeza das funções do Google que sobraram em `src/lib/places.ts` (o arquivo segue em uso por `normalizeQuery` e `formatDistance`).
- Cálculo das distâncias de carro (falta a chave ORS).
- Auditoria pelo agente `auditor`.

## 14. Pendências
- **Rodapé:** `[NOME OU RAZÃO SOCIAL RESPONSÁVEL PELO SITE]`, `[CNPJ OU CPF — se aplicável]`, `[E-MAIL PARA SOLICITAÇÕES DE PRIVACIDADE (LGPD)]`.
- **Política de privacidade:** 5 blocos pendentes (controlador, base legal, operadores, retenção, canal do titular), com revisão jurídica.
- **Material gratuito:** `[CONTEÚDO DA PLANILHA DE 14 DIAS]` e o PDF da planilha.
- **Indexação:** depois dos itens acima, `site.seo.indexable = true` e novo build.
- **Distâncias:** `ORS_API_KEY` em `.env.local` → `npm run academias` → revisar o CSV → build.
- **Base de academias:** completar com `academias-manuais.json` (coordenadas de fonte verificável).
- **Endereço do K30X:** confirmar o endereço e as coordenadas usados como origem (-16.7481242, -49.3194995).
- **Cloudflare Pages:** framework preset None, `NODE_VERSION=22`, build command `npm run build`, pasta de saída `out`.

## 15. Próxima etapa
Configurar o Cloudflare Pages e publicar, depois testar em celular real e fazer a auditoria pelo agente `auditor`. Não executado automaticamente.

## 16. Estado atual do projeto
- **Stack:** Next.js 16.3.6 em modo de export estático (`output: "export"`).
- **Build e testes:** `npm run build` gera `out/`; `npm run check` passa com 105 testes.
- **Git:** repositório criado, com o commit `aa74d13` "Versão 1.0 - publicação" na branch `main`. Este relatório foi criado depois do commit e ainda não está versionado.
- **Material gratuito:** em "Em breve" (flag `false`).
- **Simulador:** usa a base local, com 28 academias e nenhuma distância calculada; sem preço automático, encaminha para o WhatsApp.
- **Vitrine de depoimentos:** toca só ao clicar; vídeos de 720×1280 com menos de 20 MB.
- **SEO:** domínio `https://coachkhoury.com`, imagem de compartilhamento e ícones prontos. A indexação continua desligada até resolver os placeholders.
- **Sem deploy.**
