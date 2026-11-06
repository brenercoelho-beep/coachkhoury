---
name: accessibility
description: Checklist prático de acessibilidade WCAG 2.2 AA - semântica, teclado, foco, contraste, formulários, imagens, mídia e movimento. Use ao implementar ou revisar qualquer interface.
---

# Accessibility (WCAG 2.2 AA)

## 1. Semântica
- HTML nativo primeiro: `button` para ações, `a` para navegação.
- Landmarks (`header`, `nav`, `main`, `footer`) e um `h1` por página, headings em ordem.
- `lang="pt-BR"`; link "Pular para o conteúdo" no início.
- ARIA apenas quando necessário, e correto (sem ARIA é melhor que ARIA errado).

## 2. Teclado e foco
- Tudo operável por teclado; ordem de foco lógica; sem armadilhas de foco.
- Foco visível e com contraste (não remover `outline` sem substituto).
- Menus e modais: foco movido para dentro ao abrir, `Esc` fecha, foco volta ao gatilho.
- Elementos focados não podem ficar escondidos atrás de cabeçalho/CTA fixo (WCAG 2.2 — 2.4.11).

## 3. Contraste e cor
- Texto normal ≥ 4.5:1; texto grande (≥ 24px ou ≥ 18.66px negrito) ≥ 3:1; componentes e ícones informativos ≥ 3:1.
- Nunca usar só cor para transmitir informação (ex.: erro também com texto/ícone).
- Texto sobre imagem com overlay suficiente.

## 4. Alvos de toque
- Recomendado 44×44px; mínimo WCAG 2.2 de 24×24px (2.5.8) com espaçamento.

## 5. Formulários
- `label` visível associado; placeholder não substitui label.
- Campos obrigatórios indicados em texto.
- Erros específicos, ligados ao campo (`aria-describedby`) e anunciados (`aria-live` ou foco no resumo).
- `autocomplete` correto; não exigir redigitar informação já fornecida (3.3.7).

## 6. Imagens e mídia
- `alt` que descreve a função/conteúdo; decorativas com `alt=""`.
- Vídeos com legenda quando houver fala; controles acessíveis; sem autoplay com som.
- Conteúdo em movimento por mais de 5s precisa poder ser pausado.

## 7. Movimento
- Respeitar `prefers-reduced-motion`.
- Sem flashes (mais de 3 por segundo).

## 8. Zoom e reflow
- Funciona com zoom de 200% e em 320px de largura sem rolagem horizontal.
- Unidades relativas para texto.

## Como testar
- Navegar apenas com teclado (Tab, Shift+Tab, Enter, Espaço, Esc).
- Ferramenta automatizada (ex.: axe, Lighthouse) — cobre só parte dos problemas.
- Leitor de tela (NVDA no Windows, VoiceOver no iOS/macOS) nos fluxos principais.
- Verificador de contraste para cada combinação de tokens.

## Checklist rápido
- [ ] Semântica e headings
- [ ] Teclado e foco visível
- [ ] Contraste AA
- [ ] Formulários com label e erros acessíveis
- [ ] Alt em imagens
- [ ] Reduced motion
- [ ] Zoom 200% / 320px ok
