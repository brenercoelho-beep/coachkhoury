# Planejamento — Coach Khoury

Registro do planejamento da landing page. Fonte: briefing enviado pelo usuário na sessão de 2026-09-24/25
(resumido abaixo) e o arquivo oficial de identidade `docs/identidade-visual/khoury.pdf`.

## 1. Briefing (resumo fiel)

- **Cliente:** Coach Khoury.
- **Público:** pessoas interessadas em estética corporal, saúde e alta performance.
- **Posicionamento (direcionamento, não promessa):** "Sem enrolação. Método direto. Resultado de verdade."
- **Proibido criar:** resultados, antes/depois, depoimentos, número de alunos, certificações, experiência,
  promessas médicas ou de transformação garantida. O que não foi fornecido é conteúdo pendente.
- **Direção visual:** premium, esportiva, "agressiva na medida certa". Vermelho + preto protagonistas (confirmado
  no PDF), sem excesso de vermelho, gradientes, neon, cantos muito arredondados, cara de dashboard ou stock photos.
- **Tecnologia preferida:** Next.js, React, TypeScript, Tailwind; GSAP só com necessidade real; sem Three.js.
- **Futuro (não implementar agora):** checkout, assinatura, área do aluno, biblioteca de treinos, login,
  pagamentos, dashboard; testes de vídeo/scroll (MP4 por scroll, GIF, sequência de frames).
- **Etapa declarada pelo usuário:** construir, testar, auditar e gerar **um** relatório ao final desta etapa.

## 2. Objetivo e conversões

| Caminho | Público | CTA | Destino atual |
|---|---|---|---|
| 1. Personal particular (**principal**) | quer acompanhamento individual | "Falar com o Coach Khoury" | WhatsApp oficial com mensagem pré-preenchida |
| 2. Planos e valores | quer montar o próprio acompanhamento (planilhas ou personal presencial) | "Quero começar" | configurador em etapas → WhatsApp oficial com as escolhas na mensagem |

> Atualizado em 2026-10-07 (relatórios 10 e 11): a seção "Como treinar" virou o configurador de Planos e
> Valores, e o WhatsApp oficial foi configurado.
| Secundária | ainda não está pronto para contratar | "Quero minha planilha gratuita" | "Em breve": nome + WhatsApp → mensagem pronta no WhatsApp; depois, download da planilha de 14 dias (ver docs/COMO-INSERIR-PLANILHA.md) |

## 3. Mapa de seções (ordem do funil)

1. **Cabeçalho**: logo, navegação por âncoras, CTA, menu mobile.
2. **Hero**: quem é (Coach Khoury), o que representa (sem enrolação, método direto), para quem
   (estética, saúde, performance) e as duas ações. Espaço para foto/vídeo real.
3. **Objetivos**: Estética, Saúde, Performance, como identificação do visitante.
4. **Método Khoury**: cinco etapas interativas (fornecidas em 2026-10-09); o manifesto "Sem enrolação. Método direto. Resultado de verdade." saiu da seção a pedido do cliente.
5. **Prova social**: antes/depois, depoimentos, vídeos e números (todos pendentes, com as regras de autorização).
6. **Orçamento** (âncora `#orcamento`, menu "Orçamento"; antes `#treinamento` / "Como treinar"): configurador em etapas (método → formato → treino → plano →
   resultado), com Planilhas e Personal presencial. Substituiu os dois painéis de "Como treinar" (relatório 10).
7. **Ferramentas — "Descubra seu ponto de partida"**: três ferramentas interativas em modal (IMC, gordura estimada pela US Navy, gasto energético por Mifflin–St Jeor), calculadas no navegador, com aviso educacional e CTA para o WhatsApp. Ver docs/ferramentas.md.
8. **Material gratuito**: planilha de 14 dias (nome + e-mail; consentimento de marketing opcional e separado).
9. **Contato (CTA final)**: única seção vermelha, retomando a peça oficial com #TEAMKHOURY.
10. **Rodapé**: logo, hashtag, Instagram, política de privacidade, canal LGPD, aviso de saúde, dados legais e CREF.

## 4. Conteúdo disponível

- Nome "Coach Khoury", posicionamento, dois caminhos e CTAs (briefing).
- Logo, hashtag #TEAMKHOURY, cores (PDF). Instagram oficial: @coachkhourytreinador (cliente, 2026-10-09).
- CREF 002265-G/GO e etapas do Método Khoury (cliente, 2026-10-09).
- Selo KBOX CrossFit (PDF), **sem uso definido**.

## 5. Conteúdo faltante

Lista viva: `npm run check:content`. Resumo:
- Nome/razão social e documento; e-mail LGPD. (WhatsApp e CREF: configurados.)
- PDF da planilha de 14 dias (ver docs/COMO-INSERIR-PLANILHA.md).
- Valores dos planos (planilhas e personal presencial), unidade do preço, regra do desconto do small group e
  regra de preço por distância (outro box/academia). Conteúdo da planilha de 14 dias.
- Prova social real e autorizada (antes/depois, depoimentos, vídeos, números com fonte).
- Texto jurídico da política (base legal, operadores, retenção), revisado por advogado.
- Fontes oficiais (se houver). Domínio (`site.seo.url` = https://khourytreinador.com, definido em 2026-12-01; antes coachkhoury.com), favicon e imagem Open Graph: feitos em 2026-11-06.

## 6. Copy proposta (a validar com o Coach)

Redigida nesta etapa, sem números, resultados ou promessas: título do hero ("Sem enrolação. Método direto."),
subtítulo, descrições dos três objetivos, títulos das seções, descrições das ferramentas, título do CTA final
("Sem enrolação: o próximo passo é uma conversa." — substituído em 2026-10-09 pelo slogan do cliente), mensagens pré-preenchidas do WhatsApp e texto de
consentimento. Fonte de tudo: `src/content/site.ts`.
