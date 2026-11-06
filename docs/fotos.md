# Fotos do Coach Khoury

Pasta: `public/media/khoury/images/`. As fotos de Cross Training são **WebP 1600 × 2400 px**; as de musculação, entregues
em 2026-10-09, são **JPEG 1066 × 1600 px** (`.jpeg`). Ambas em retrato 2:3. O `next/image` entrega ao navegador
versões otimizadas (WebP/AVIF) no tamanho certo, então os arquivos originais não precisam ser convertidos.

## Acervo e uso (atualizado em 2026-10-09)

| Arquivo | O que mostra | Modalidade | Onde é usado |
|---|---|---|---|
| `khoury-musculacao-01.jpeg` | Rosca no cabo, câmera baixa, camiseta marrom | Musculação | Orçamento (`plans.photo`) |
| `khoury-musculacao-02.jpeg` | Puxada alta de costas, "COACH KHOURY" na camiseta | Musculação | Ferramentas, foto principal (`tools.photos.main`) |
| `khoury-musculacao-03.jpeg` | Rosca com barra W, plano fechado, #TEAMKHOURY | Musculação | Método (`method.photo`) **e** Ferramentas, detalhe (`tools.photos.detail`); a repetição foi pedida pelo cliente |
| `khoury-training-01.webp` | Regata verde #TEAMKHOURY, no box, com barra | Cross Training | Objetivos (`objectives.photo`) |
| `khoury-coach.webp` | Falando com headset, camiseta preta, box ao fundo | Coaching / Cross Training | Contato (`finalCta.photo`) |
| `khoury-training-02.webp` | Regata verde segurando a barra, rack ao fundo | Cross Training | não usada (reserva) |
| `khoury-performance-bw.webp` | P&B, pulando corda diante de painéis "KBOX CrossFit" | Cross Training | não usada (reserva) |

O Hero e a abertura usam vídeo e não foram alterados.

As fotos de musculação têm a marca d'água do fotógrafo ("NINJA.FOTOGRAFO") no canto inferior direito. Com os recortes
atuais, ela pode ficar fora do quadro; se o crédito precisar aparecer, combinar com o cliente onde exibi-lo.

## Como as fotos entram

- **Fotos de fundo das seções** (Objetivos, Método, Orçamento, Contato): componente `EditorialPhoto` (`next/image` com
  `fill`, `sizes="(min-width: 64rem) 42vw, 100vw"`, lazy, `object-fit: cover`). No celular viram uma faixa no topo da
  seção; do desktop em diante, ocupam um lado inteiro.
- **Díptico de Ferramentas**: `ToolsPhoto` em `Tools.tsx`, CSS "Díptico de Ferramentas" em `globals.css`.
  - No celular, as duas fotos ficam em retrato 3:4, lado a lado.
  - Do tablet em diante, a principal é 16:10 e a de detalhe é quadrada.
  - As duas ficam alinhadas pela base.
- Todas são decorativas (`alt=""`): o conteúdo da seção está no texto.
- O enquadramento é ajustado por `position.mobile`/`position.desktop` (valores de `object-position`) em `site.ts`.

## Como trocar uma foto

1. Copie o arquivo para a pasta (retrato, rosto no terço de cima; de preferência ≥ 1600 px de altura).
2. Em `src/content/site.ts`, troque o `src` e informe `width`/`height` reais do arquivo.
3. Ajuste `position.mobile`/`position.desktop` conferindo em 320, 390, 768 e 1440 px que o rosto não é cortado.
4. Rode `npm run build` e confira as seções no navegador antes de publicar.
