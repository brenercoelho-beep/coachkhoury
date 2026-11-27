# Identidade visual — Coach Khoury

Análise do arquivo oficial `docs/identidade-visual/khoury.pdf` (cópia do arquivo enviado pelo cliente).
Tudo o que está marcado como **confirmado** foi extraído do próprio arquivo; o que não pôde ser confirmado
está marcado como **pendente**.

## 1. O arquivo

| Item | Valor | Como foi obtido |
|---|---|---|
| Páginas | 1 (2086 × 605 pt) | estrutura do PDF |
| Programa | CorelDRAW 2022 (Corel PDF Engine 24) | metadados `Creator`/`Producer` |
| Data de criação | 02/04/2024 | metadado `CreationDate` |
| Tipo de conteúdo | 100% vetorial: 26 formas preenchidas, sem imagens | contagem de operadores do PDF |
| Fontes embutidas | nenhuma (textos convertidos em curvas) | ausência de `/Font` e `/FontFile` |
| Perfil de cor | sRGB (ICC) | `ColorSpace /ICCBased` |

## 2. Cores — confirmadas

Extraídas dos operadores de cor (`scn`) do PDF. Não existe nenhuma outra cor no arquivo.

| Cor | Hex | Onde aparece no PDF | Token no site |
|---|---|---|---|
| Vermelho | `#FF0000` | fundo da peça inteira | `--brand-primary` |
| Preto | `#000000` | barra do logo, contornos, selo KBOX, @handle | `--brand-black` |
| Branco | `#FFFFFF` | letras do logo, hashtag, KBOX, @handle | `--brand-white` |
| Cinza | `#4D4D4D` | contorno externo do logo e o "#" da hashtag | `--brand-gray` |

**Cores derivadas (não são da marca):** uma escala de neutros entre o preto e o branco foi criada
(`--brand-neutral-*` em `src/brand/tokens.css`) só para superfícies, bordas e texto secundário, com contraste AA.

### Contraste (WCAG 2.2 AA) — calculado

| Combinação | Contraste | Uso |
|---|---|---|
| Branco sobre preto | 21:1 | texto principal |
| Vermelho sobre preto | 5,25:1 | rótulos e destaques em texto |
| **Preto sobre vermelho** | **5,25:1** | **texto dos botões vermelhos e da seção final** |
| Branco sobre vermelho | 4,0:1 | **não usado**: não atinge 4,5:1 para texto normal |
| Vermelho sobre cinza-claro `#F2F2F2` | 3,57:1 | só como componente (botão), nunca como texto pequeno |

Por isso, em fundo claro, o destaque de texto vira preto (`--accent-text`), e os botões vermelhos têm texto preto.

## 3. Elementos da marca

| Elemento | Descrição | Arquivo extraído | Uso no site |
|---|---|---|---|
| Logo "COACH KHOURY" (versão com halteres vermelhos, 2026-11-06) | letras pesadas em caixa alta, recortadas, com uma barra olímpica atravessando o nome; letras brancas, barra e anilhas vermelhas com contorno preto. Camadas por id: `letras-1` (COACH), `letras-2` (KHOURY), `barra-vermelho` e `barra-contorno`, cada uma com `fill` e `fill-rule` próprios, sem `<style>`, classes nem `clipPath` (o Safari não os aplica no `<use>` externo da abertura; versão anterior em `../backup-fitness-premium/logo-com-clippath/`) | `public/brand/logo-coach-khoury-halteres-vermelhos.svg` | abertura (montagem), cabeçalho, menu mobile, rodapé, favicon e ícones. A versão anterior (barra preta) está em `../backup-fitness-premium/logo-antiga/` e ainda aparece na imagem de compartilhamento (`src/app/opengraph-image.jpg`) |
| Hashtag **#TEAMKHOURY** | letras brancas com textura de pincel, "#" cinza, contorno preto (estilo adesivo) | `public/brand/team-khoury-hashtag.svg` | seção final (CTA), texto no rodapé |
| Selo **KBOX CrossFit** | kettlebell com "K" + "KBOX" e "CrossFit" espaçado; branco com contorno preto | `docs/identidade-visual/kbox-crossfit.svg` | **não usado** — ver pendências |
| Perfil **@khoury_crossfit** (arte do PDF) | texto branco com contorno preto | `docs/identidade-visual/instagram-handle.svg` | não usado: o perfil oficial informado pelo cliente em 2026-10-09 é **@coachkhourytreinador** (texto no rodapé) |

Os SVGs foram gerados convertendo diretamente os caminhos vetoriais do PDF (sem redesenho). Coordenadas
arredondadas a 0,1 unidade; comparação visual lado a lado sem diferença perceptível.

## 4. Linguagem visual observada

- **Estilo adesivo (sticker):** todos os elementos têm contorno grosso preto ou cinza, que os destaca do fundo.
- **Alto contraste e paleta mínima:** vermelho puro, preto, branco e um cinza.
- **Tipografia pesada, em caixa alta, com traços recortados** no logo; textura de pincel na hashtag.
- **Referência esportiva direta:** barra olímpica e kettlebell.
- **Composição horizontal** com os elementos alinhados em faixa sobre o vermelho.

Tradução para o site: preto como base (premium e sóbrio), vermelho reservado para ação e destaque, e
uma única seção inteira em vermelho no fechamento, retomando a peça oficial com a hashtag.

## 5. Tipografia — pendente

As fontes **não podem ser identificadas com segurança**: o PDF não tem fontes embutidas, só curvas.
- O texto do @handle *lembra* Montserrat (Black/ExtraBold), mas isso **não está confirmado**.
- As letras do logo e da hashtag parecem desenhadas/customizadas, e não fontes de texto.

**Decisão provisória de design (não é a fonte oficial):** o site usa a **Archivo** (Google Fonts, licença
OFL), uma família variável com eixos de peso e largura. A versão larga e pesada nos títulos dialoga com o
peso do logo sem copiar sua tipografia, e o mesmo arquivo serve para o texto corrido. Se o Coach tiver
fontes oficiais, basta trocar em `src/app/layout.tsx`.

## 6. Pendências de identidade

- [ ] Fontes oficiais da marca (se existirem).
- [ ] Relação do selo KBOX CrossFit com o site: é o box do Coach? Deve aparecer? Onde?
- [x] URL do Instagram confirmada pelo cliente em 2026-10-09: `https://www.instagram.com/coachkhourytreinador/`.
- [ ] Versões do logo para fundo claro e versão reduzida/ícone (favicon); o logo atual é horizontal e
      fica ilegível em 16–32 px.
- [ ] Outras hashtags oficiais além de #TEAMKHOURY, se houver.
- [ ] Fotografia real do Coach (direção de arte, cor, enquadramento).
