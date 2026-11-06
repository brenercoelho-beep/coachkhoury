---
name: mobile-qa
description: Roteiro de QA para responsividade e mobile - larguras, toque, teclado virtual, inputs, safe areas, WhatsApp/telefone, orientação e navegadores móveis. Use após implementar ou alterar interfaces e antes da auditoria.
---

# Mobile QA

## 1. Larguras obrigatórias
320 · 375 · 390 · 414 · 768 · 1024 · 1280 · 1440px (e paisagem em 667–932px de largura).

Em cada uma:
- [ ] Sem rolagem horizontal
- [ ] Nada cortado, sobreposto ou fora da tela
- [ ] Texto legível sem zoom (corpo ≥ 16px)
- [ ] Imagens proporcionais, sem distorção
- [ ] Hierarquia e CTA principal visíveis

## 2. Toque
- [ ] Alvos ≥ 44×44px com espaçamento
- [ ] Nenhuma ação dependente de hover
- [ ] Menu mobile abre/fecha, trava rolagem do fundo e fecha ao navegar
- [ ] Carrosséis/sliders funcionam com gesto e também com botões

## 3. Formulários no mobile
- [ ] `type`/`inputmode` corretos (tel, email, numeric/decimal para calculadoras)
- [ ] `autocomplete` correto (name, tel, email)
- [ ] Teclado virtual não cobre o campo ativo nem o botão de envio
- [ ] Inputs com fonte ≥ 16px (evita zoom automático no iOS)
- [ ] Mensagens de erro visíveis com teclado aberto

## 4. Layout específico
- [ ] Safe areas (`env(safe-area-inset-*)`) em elementos fixos
- [ ] `100dvh`/`svh` em vez de `100vh` em seções de tela cheia
- [ ] CTA fixo não cobre conteúdo, rodapé ou banner de cookies
- [ ] Cabeçalho fixo não esconde âncoras (`scroll-margin-top`)

## 5. Integrações
- [ ] Link WhatsApp `https://wa.me/<número>` abre app/web com mensagem correta
- [ ] Link `tel:` com número em formato internacional
- [ ] Mapas e embeds carregam e não travam a rolagem

## 6. Condições adversas
- [ ] Rede lenta (throttling 4G/3G) — página utilizável, sem saltos de layout
- [ ] `prefers-reduced-motion` ativo
- [ ] Zoom de 200%
- [ ] Navegadores: Chrome Android e Safari iOS (declarar se foi testado em emulação ou dispositivo real)

## 7. Como reportar um problema
```
Problema: <descrição objetiva>
Onde: <página/seção>  Largura/dispositivo: <ex.: 375px, Safari iOS emulado>
Passos: 1. ... 2. ...
Esperado: ...   Obtido: ...
Severidade: bloqueante | importante | sugestão
Evidência: <screenshot/log>
```

## Regra
Declarar explicitamente o que foi testado em emulação, o que foi testado em dispositivo real e o que não foi testado.
