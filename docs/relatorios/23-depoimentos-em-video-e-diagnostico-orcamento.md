# Relatório da Etapa

## 1. Objetivo

Etapa pedida pelo usuário ("gere um relatório do que foi feito"), cobrindo o trabalho desta sessão:

1. Substituir o placeholder do bloco "Vídeos de alunos" (seção "Resultados reais, com autorização") pelos 4 vídeos de
   depoimento reais.
2. Refazer a seção como vitrine coverflow só de vídeos, com `embla-carousel-react` e `framer-motion`.
3. Trocar as capas (poster) pelas artes novas do cliente e exibi-las nas cores originais.
4. Analisar o simulador de orçamento (preços, busca de academias, Nominatim, Haversine) e apresentar diagnóstico e
   plano de correção, **sem alterar código** (aguardando aprovação).

## 2. Data

2026-11-06 — obtida com `date +%Y-%m-%d` (Bash) no momento da criação. O trabalho começou em 2026-11-05.

## 3. O que foi realizado

### 3.1 Vídeos de depoimento (primeira versão: cards + modal)
- Os vídeos não estavam em `public/videos/depoimentos/`, como dizia o pedido, mas soltos em `public/videos/` com outros
  nomes. Foram movidos e renomeados para os nomes pedidos (o `.MP4` em maiúsculas virou `.mp4`):
  - `depoimento_debora_daniela.mp4` → `depoimentos/debora-e-daniela.mp4`
  - `depoimento_marizia_silva.mp4` → `depoimentos/marizia.mp4`
  - `depoimento_gleice_kelly_HD.mp4` → `depoimentos/gleice.mp4`
  - `depoimento_fernanda.MP4` → `depoimentos/fernanda.mp4`
- Análise com `ffprobe`:
  - os 4 são 1080×1920 (9:16), H.264 + AAC, ~5 Mbps, com `moov` no início (faststart);
  - têm de 43 a 67 MB, todos acima do limite de 20 MB definido pelo usuário (avisado, com sugestão de compressão; não comprimidos);
  - a fala é legendada na própria imagem.
- Não havia imagem com o mesmo nome. O primeiro quadro de todos é preto (fade de ~0,53 s, medido com `blackdetect`), então as
  capas foram extraídas em 1,03 s como `.webp`.
- Criado o tipo de legenda `{ openCaptions: true }` e os campos `width`/`height` em `StudentVideo`. Criado também o array de
  dados em `site.ts` (`file`, `name`, `cover`, `width`, `height`).
- Implementado `StudentVideos.tsx`, com carrossel scroll-snap e um `<dialog>` com vídeo único carregado no clique.
  Esse componente foi **substituído e removido** na versão seguinte (3.2).

### 3.2 Vitrine coverflow (versão atual)
- Seção `SocialProof` reescrita: ficou só a vitrine. Saíram os blocos "Antes e depois", "Depoimentos" e "Números", seus
  `pending()` em `site.ts` e os tipos `Testimonial`, `Transformation` e `VerifiedStat`.
- `scripts/check-pending-content.mjs` não foi alterado: ele não tem lista própria, lê os `pending()` de `src/content`.
- Subtítulo alterado para "Histórias reais de alunas, contadas por elas."
- Novo `TestimonialShowcase.tsx`:
  - Embla para posição, arraste e snap; framer-motion para escala, rotação 3D e filtro dos slides e para a troca do nome
    palavra por palavra;
  - nome em contorno gigante atrás do vídeo;
  - setas circulares a partir do tablet, 4 indicadores, teclado ← → e swipe;
  - só o slide ativo tem `<video>`;
  - prévia muda e em loop só com a seção visível (`useInView`), desativada com `prefers-reduced-motion` ou Save-Data;
  - "Assistir com som" reinicia o vídeo com som e controles;
  - botão de pausar a prévia (WCAG 2.2.2);
  - o vídeo fica invisível até passar o preto de abertura.
- CSS da vitrine adicionado em `globals.css` (`.proof-*`); o CSS da primeira versião (`.student-video-*`) foi removido.

### 3.3 Capas novas
- Encontradas em `C:\Users\Brener\Downloads`: `debora e daniela.JPG`, `marizia.JPG`, `gleice.JPG` e `fernanda.JPG`
  (uma por pessoa, 1080×1920). São artes com nome, subtítulo e frase gravados na imagem.
- **Estado encontrado ao começar** (não feito nesta sessão por mim):
  - os `.webp` antigos já tinham sido removidos de `public/` e copiados para `originais-depoimentos\capas-antigas\`;
  - havia `.jpg` recomprimidos em `public/videos/depoimentos/`, não referenciados pelo código;
  - resultado: as capas davam 404 no site.
- As artes originais de Downloads foram convertidas para `.webp` (qualidade 88) no mesmo caminho já usado pelo código.
  Ficaram com 185–240 KB cada.
- Os 4 `.jpg` soltos foram movidos para fora do site.
- `site.ts`: a capa passou a declarar o tamanho real (1080×1920).
- Cache de imagens apagado: `.next/cache/images` e `.next/dev/cache/images`.
- `object-position` não foi alterado: a capa tem a mesma proporção do card, aparece inteira e o ajuste não teria efeito.
- A pedido do usuário, o filtro `grayscale(1)` dos slides vizinhos foi removido; ficou só `brightness(0.55)`. As capas
  aparecem nas cores originais.

### 3.4 Simulador de orçamento (somente análise)
- Lidos `site.ts` (pricing/location), `plan-builder.ts`, `places.ts`, `location/*.ts`, `/api/location/search`,
  `PlacePicker.tsx`, `privacy.ts`, `docs/localizacao.md` e o teste `plan-builder.test.ts`.
- Apresentado ao usuário diagnóstico e plano em 5 partes (Overpass + ORS Matrix pré-calculados, Fuse.js, fallback
  ViaCEP/ORS com Haversine × 1,35 ou "sob consulta", regra configurável acima de 25 km e testes de limites, atribuição),
  com 6 perguntas pendentes.
- **Nenhum código do simulador foi alterado.**

## 4. Arquivos e pastas criados

- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\public\videos\depoimentos\` (pasta)
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\public\videos\depoimentos\debora-e-daniela.mp4`, `marizia.mp4`, `gleice.mp4`, `fernanda.mp4` (movidos e renomeados de `public\videos\`)
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\public\videos\depoimentos\debora-e-daniela.webp`, `marizia.webp`, `gleice.webp`, `fernanda.webp` (capas atuais, das artes novas)
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\sections\TestimonialShowcase.tsx`
- `C:\Users\Brener\Documents\PROJETOS SITES\originais-depoimentos\capas-jpg-intermediarias\` com os 4 `.jpg` movidos de `public\videos\depoimentos\` (fora do projeto, como backup)
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\docs\relatorios\23-depoimentos-em-video-e-diagnostico-orcamento.md` (este relatório)

## 5. Arquivos modificados

- `src/components/sections/SocialProof.tsx`: reescrito; só a vitrine de vídeos.
- `src/content/site.ts`:
  - array `studentVideos` com o helper `depoimento()`;
  - `socialProof` sem os blocos removidos e com o novo subtítulo;
  - capas declaradas em 1080×1920.
- `src/content/types.ts`:
  - `StudentVideo` com `width`/`height` e `captions.openCaptions`;
  - removidos `Testimonial`, `Transformation` e `VerifiedStat`;
  - `SocialProofContent` só com `videos`.
- `src/app/globals.css`: estilos `.proof-*` da vitrine. Os estilos `.student-video-*` foram adicionados e depois removidos.
- `package.json` / `package-lock.json`: `embla-carousel-react` e `framer-motion`.

## 6. Arquivos removidos

- `src/components/sections/StudentVideos.tsx`: criado nesta sessão e removido ao ser substituído pelo `TestimonialShowcase.tsx`.
- Capas `.webp` geradas do primeiro quadro: substituídas pelas artes novas. A cópia que estava em
  `originais-depoimentos\capas-antigas\` foi feita antes desta sessão retomar a tarefa; confere em tamanho com as capas geradas.
- Pastas de cache `.next/cache/images` e `.next/dev/cache/images` (regeneradas automaticamente pelo Next).
- Os arquivos `public/videos/depoimento_*.mp4` não foram apagados, só movidos e renomeados (ver seção 4).

## 7. Agentes utilizados

Nenhum agente especializado foi utilizado.

## 8. Skills utilizadas

- `relatorio-etapa`: para gerar este relatório.

O plugin `frontend-design` foi instalado pelo usuário durante a sessão, mas não foi utilizado.

## 9. Dependências

Instaladas com `npm install`, a pedido explícito do usuário:
- `embla-carousel-react` ^8.6.0: carrossel (posição, arraste, snap);
- `framer-motion` ^14.9.1: animações dos slides e do nome.

O npm avisou sobre o script de instalação de `unrs-resolver` (dependência já existente do ESLint, não destas).
Custo no bundle: não medido. `fuse.js` foi apenas proposto no plano do simulador e **não foi instalado**.

## 10. Verificações e testes

**Versão atual da vitrine (3.2)**, antes da troca de capas:

| Comando | Resultado |
|---|---|
| `npm run check` (typecheck + lint + test) | passou; 123 testes, 123 aprovados, 0 falhas |
| `npm run build` | passou (compilou e gerou as 11 páginas) |

**Navegador** (Chrome headless via CDP, contra o `next dev` em execução; larguras 1440, 390 e 320 px; cliques, toques,
swipe e teclas reais):
- Página e seção:
  - blocos antigos e textos de "pendente" ausentes;
  - subtítulo e nota de rodapé presentes;
  - sem rolagem horizontal.
- Download e reprodução:
  - nenhum `.mp4` baixado antes da seção aparecer; depois, só o do slide ativo;
  - prévia toca muda e em loop com a seção visível e pausa fora da tela.
- Navegação:
  - seta, swipe, teclado ← →, clique no vizinho e indicador trocam o slide corretamente.
- "Assistir com som":
  - o vídeo fica com som, controles e sem loop, e o botão some;
  - ao trocar de slide, o novo volta à prévia muda e nenhum vídeo fica tocando com som.
- Tamanhos:
  - vídeo ativo com 648 px de altura em tela de 900 px;
  - 80% da largura no celular;
  - botão de som com 209×52 px;
  - nome com 128 px no desktop e 40 px em 320 px (quebra em 2 linhas).
- Primeira execução: duas falhas de clique dentro do slide. A causa foi o próprio teste (o foco num indicador rolou a
  página); corrigido o teste, passou.

**Primeira versão (3.1):** `npm run check` passou com 123/123 e o build passou. Navegador nas mesmas 3 larguras:
abrir, ESC, clique fora e X; som não mudo; foco devolvido; X com 44×44 px.

**Depois da troca de capas e da remoção do preto e branco:**
- Capa servida: `curl` → `/videos/depoimentos/marizia.webp` 200 (184.792 bytes) e `/_next/image` 200.
- Navegador (1440 e 390 px, com movimento reduzido emulado): capas novas carregadas; 4ª capa não carregada por estar fora da tela (lazy).
- `npm run typecheck`: 0 erros, depois da última alteração.
- Lint de `src/content`: passou (rodado após a troca de capas).
- **Não verificado:** lint do `TestimonialShowcase.tsx`, testes e build depois da última alteração (remoção do grayscale,
  uma linha); cores nos vizinhos conferidas só em print no desktop.
- **Não verificado em nenhum momento:** aparelhos reais (iPhone/Android), Safari iOS.

## 11. Problemas encontrados

- Os vídeos estavam em outro caminho e com outros nomes; resolvido movendo e renomeando.
- Os 4 vídeos passam de 20 MB (43–67 MB). Não comprimidos; o usuário foi avisado. Com a prévia automática, o peso afeta
  mais quem acessa por dados móveis.
- O primeiro quadro dos vídeos é preto. Resolvido na capa (quadro em 1,03 s) e na reprodução (vídeo oculto até 0,6 s).
- A legenda gravada na capa antiga aparecia atrás do nome do card (versão 3.1); resolvido com gradiente.
- `noUncheckedIndexedAccess` (TS18048), `react-hooks/set-state-in-effect` e `clickAllowed` inexistente no Embla 8:
  corrigidos.
- Capas quebradas (404) ao retomar a tarefa de troca de capas (seção 3.3); resolvido.
- Os vídeos em si são em preto e branco: só as capas ficam coloridas.
- O botão "Assistir com som" cobre o selo "DEPOIMENTO" das artes novas (apontado ao usuário; não alterado).
- Simulador: acima de 25 km o acréscimo continua sem regra confirmada; a área de atendimento (2 cidades) difere do
  plano (4 cidades); a WeGym não tem coordenadas; a política de privacidade afirma que o endereço não é enviado a
  serviços externos.

## 12. Decisões técnicas

- Vídeos renomeados para os nomes do pedido, em vez de apontar para os nomes antigos: segue o que o usuário descreveu e
  elimina o risco do `.MP4` em servidor que diferencia maiúsculas.
- Só o slide ativo monta o `<video>`: os outros não baixam nada, e trocar de slide para e silencia o anterior.
- Prévia automática desligada com movimento reduzido ou economia de dados. Botão de pausa por exigência da WCAG 2.2.2.
- `useSyncExternalStore` para a preferência de movimento: sem divergência na hidratação e sem `setState` em efeito.
- Capas em `.webp` no mesmo caminho: nenhuma referência de caminho mudou, e os arquivos ficaram menores que os JPG.
- `object-position` não aplicado, porque não teria efeito com proporções iguais; dar zoom cortaria o texto das artes.
- Escurecimento dos vizinhos mantido sem o preto e branco: preserva o destaque do vídeo ativo.
- Nome em caixa alta, contra a diretriz do `CLAUDE.md` (caixa alta só nos rótulos), por pedido explícito do usuário.
- Simulador: plano apresentado e implementação suspensa até a aprovação, como pedido.

## 13. O que NÃO foi realizado

- Compressão dos vídeos (só sugerida).
- Implementação do plano do simulador de orçamento (script Overpass/ORS, `src/data/academias*.json`, Fuse.js, API de
  fallback ViaCEP/ORS, regra acima de 25 km, novos testes, atribuição ORS). Nenhum código do simulador foi alterado.
- Instalação de `fuse.js`.
- Descrição (alt) das capas novas, que contêm texto: apenas sugerida.
- Mudança de posição do botão "Assistir com som".
- Testes em dispositivos reais.
- Auditoria pelo agente `auditor`.
- Commit, push ou deploy.

## 14. Pendências

- Comprimir os 4 vídeos (sugestão: 720×1280, H.264 CRF 23, AAC 128k, `+faststart`).
- Usuário confirmar a autorização de imagem das 5 alunas, que está declarada em `writtenConsent: true`. Também confirmar
  os dados exibidos nas artes (idade, tempo de treino, "17,8 kg a menos").
- Decidir sobre o nome duplicado (arte + nome gigante) e as grafias diferentes ("Marízia Silva" / "Marizia";
  "Gleice Kelly" / "Gleice").
- Rodar `npm run check` e `npm run build` após a última alteração; testar em iPhone e Android.
- Responder às 6 perguntas do plano do simulador:
  1. área de atendimento;
  2. regra acima de 25 km;
  3. endereço da WeGym;
  4. atualização da política de privacidade;
  5. chave do ORS em `.env.local`;
  6. instalação de `fuse.js`.

## 15. Próxima etapa

Após a aprovação do usuário: implementar o plano do simulador de orçamento em incrementos:
1. base de academias + script;
2. busca local;
3. API de fallback;
4. regras de preço e testes.

Cada incremento é testado no navegador. Não executar automaticamente.

## 16. Estado atual do projeto

- **Prova social:** vitrine coverflow dos 4 depoimentos em vídeo, nesta ordem: Débora e Daniela, Marizia, Gleice,
  Fernanda.
  - capas novas em cores originais;
  - prévia muda com a seção visível;
  - "Assistir com som" funcionando;
  - blocos antigos e placeholders removidos.
- **Dependências novas:** `embla-carousel-react` 8.6.0 e `framer-motion` 14.9.1.
- **Simulador de orçamento:** inalterado (Nominatim ao vivo + linha reta); plano de correção aguardando aprovação.
- **Verificações:** check (123 testes) e build passando na versão atual da vitrine; após a troca de capas e a remoção do
  preto e branco, só typecheck e lint de `src/content` foram executados.
- Sem commit, push ou deploy.
