---
name: performance
description: Técnicas práticas de performance web e Core Web Vitals (LCP, INP, CLS) - imagens, vídeos, fontes, JavaScript, scripts de terceiros e medição. Use ao adicionar mídia, dependências ou scripts, e antes de publicar.
---

# Performance

## Metas (p75, mobile)
- **LCP ≤ 2.5s** · **INP ≤ 200ms** · **CLS ≤ 0.1**
- Lighthouse mobile como referência de laboratório; dados de campo (CrUX/Search Console) quando disponíveis.

## 1. LCP
- Identifique o elemento LCP (geralmente imagem ou título do hero).
- Imagem LCP: sem lazy load, com prioridade alta (`fetchpriority="high"` ou recurso equivalente do framework), tamanho adequado ao viewport.
- Evite que o hero dependa de JavaScript para aparecer.
- Evite vídeo como LCP no mobile; use imagem/poster.

## 2. Imagens
- AVIF/WebP com fallback conforme suporte; `srcset`/`sizes` responsivos.
- `width`/`height` ou `aspect-ratio` sempre (evita CLS).
- `loading="lazy"` abaixo da dobra.
- Comprima antes de adicionar ao projeto; não suba fotos originais de câmera.

## 3. Vídeo
- Sem autoplay com som. Fundo: `muted`, `playsinline`, `loop`, `poster`, `preload="none"` ou `metadata`.
- Versões leves e curtas; considerar não carregar no mobile.
- Vídeos de YouTube/Vimeo com "fachada" (thumbnail + carregamento ao clique).

## 4. Fontes
- Até 2 famílias, poucos pesos, subset latino, `font-display: swap`.
- Preload só da fonte usada acima da dobra; preferir auto-hospedagem.
- Ajustar fallback (métricas) para reduzir CLS.

## 5. JavaScript
- Envie o mínimo ao cliente; prefira renderização no servidor/estática.
- Componentes interativos isolados; bibliotecas pesadas carregadas sob demanda.
- Evite tarefas longas na thread principal (afeta INP).
- Avalie o custo de cada dependência antes de adicionar.

## 6. Terceiros
- Pixels, analytics e chats carregados de forma adiada e após consentimento quando exigido.
- Mapas e embeds com carregamento tardio ou fachada.

## 7. CLS
- Reserve espaço para imagens, embeds, banners de cookie e CTA fixo.
- Não insira conteúdo acima do que já foi renderizado.
- Anime `transform`/`opacity`.

## Checklist rápido
- [ ] Elemento LCP identificado e otimizado
- [ ] Imagens com dimensões e formatos modernos
- [ ] Nenhum vídeo pesado bloqueando o mobile
- [ ] Fontes controladas
- [ ] Terceiros adiados
- [ ] Medição antes/depois registrada
