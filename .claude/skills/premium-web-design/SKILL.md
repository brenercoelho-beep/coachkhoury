---
name: premium-web-design
description: Princípios práticos de design web premium - direção de arte, design tokens, tipografia, cor, grid, espaçamento, imagens e microinterações. Use ao definir design system ou criar/revisar a aparência de seções.
---

# Premium Web Design

## 1. Comece pelo posicionamento, não pela estética
Antes de escolher cores e fontes, responda:
- Quem é o público (idade, objetivo, nível, poder aquisitivo)?
- Qual o método/diferencial do profissional?
- Qual sensação a marca deve transmitir (exclusividade, energia, acolhimento, performance, ciência)?
A direção visual deriva dessas respostas. Registre-as em 3–5 palavras-chave de direção de arte.

## 2. Design tokens (base obrigatória)
Defina e use somente tokens:
- **Cores:** `brand`, `brand-contrast`, `accent`, `neutral-50…950`, `success`, `warning`, `danger`. Uma cor de marca, um acento, neutros bem escalonados.
- **Tipografia:** escala modular (ex.: razão 1.2–1.333), tamanhos fluidos com `clamp()`.
- **Espaçamento:** escala de 4px ou 8px.
- **Raio, sombra, duração e easing de animação.**
Troca de marca = troca de tokens, sem tocar componentes.

## 3. Tipografia
- No máximo 2 famílias (display + texto); poucos pesos.
- Corpo ≥ 16px no mobile, altura de linha 1.5–1.7, 60–75 caracteres por linha.
- Títulos com line-height mais justo (1.05–1.2) e tracking ajustado.
- Contraste de tamanho forte entre título e corpo cria sofisticação; caixa alta só em rótulos curtos.

## 4. Composição e hierarquia
- Cada seção tem **uma** ideia principal e **um** foco visual.
- Ordem de leitura: título → apoio → prova/visual → ação.
- Espaço em branco generoso é sinal de premium; seções respiram (padding vertical amplo).
- Grid consistente (ex.: 4 colunas mobile, 12 desktop) e alinhamentos rigorosos.
- Varie o ritmo entre seções (texto/imagem, fundo claro/escuro, larguras) para evitar monotonia.

## 5. Imagens
- Fotografia real do profissional e do ambiente vale mais que qualquer ilustração.
- Direção consistente: mesma temperatura de cor, tratamento, enquadramento.
- Recortes intencionais, overlays sutis para garantir contraste do texto sobre imagem.
- Sem fotos de banco genéricas representando alunos.

## 6. Cor
- Verifique contraste AA em toda combinação texto/fundo.
- Use a cor de marca com parcimônia: CTA e destaques. Se tudo é destaque, nada é.
- Modo escuro só se fizer parte da direção de arte; não por padrão "porque academia".

## 7. Componentes premium
- Botões: altura ≥ 44px, rótulo claro, estados hover/foco/ativo/desabilitado/carregando.
- Cards: usados só quando agrupam informação; evitar grades de 3 cards idênticos com ícone genérico.
- Detalhes: bordas finas, sombras suaves, raios consistentes.

## 8. Movimento
- Microinterações com propósito (feedback, orientação, continuidade).
- Durações de 150–400ms, easing natural; nada de animar tudo ao rolar.
- Respeite `prefers-reduced-motion`; anime `transform` e `opacity`, não propriedades de layout.

## 9. Anti-padrões (interface genérica de academia)
- Preto + neon por padrão, fontes condensadas em tudo, CAIXA ALTA gritando.
- Halteres e abdomens sem rosto de banco de imagem.
- Slogans vazios; ícones genéricos; gradientes aleatórios.

## Checklist rápido
- [ ] Direção de arte ligada ao posicionamento real
- [ ] Apenas tokens, nenhum valor solto
- [ ] Hierarquia clara em 360px
- [ ] Contraste AA verificado
- [ ] Estados interativos definidos
- [ ] Movimento com `prefers-reduced-motion`
- [ ] Nenhum anti-padrão da seção 9
