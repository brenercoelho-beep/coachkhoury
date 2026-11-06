# 12 — Auditoria da integração comercial (WhatsApp oficial)

## 1. Objetivo

Auditar a etapa do relatório 11 (WhatsApp oficial, CTAs de contato e mensagem dinâmica do configurador) e
corrigir os achados, a pedido do usuário ("rode o auditor nessa etapa"; "repasse o auditor e corrija os erros").

## 2. Data

2026-10-07 (obtida do sistema com `date +%Y-%m-%d`).

## 3. O que foi realizado

- **Primeira execução do agente `auditor`:** interrompida por erro de rede (API inacessível, `ENOTFOUND`).
  Não produziu resultado.
- **Segunda execução:** concluída. Veredito: **aprovado com ressalvas**. Nenhum achado crítico ou alto.
- **O auditor confirmou, por leitura de código e verificações estáticas:**
  - número oficial em um único ponto (`site.contact.whatsapp`), sem número em componentes;
  - link montado só em `buildWhatsAppUrl`, com `encodeURIComponent`;
  - os 4 CTAs de contato no WhatsApp e a navegação interna inalterada;
  - mensagem correta em todos os caminhos, inclusive com respostas que sobram de outro caminho (ignoradas);
  - nenhuma distância, endereço ou preço inventado;
  - estado do botão acessível (contraste ≈ 21:1, animação só sem movimento reduzido, aviso de nova aba mantido);
  - sem backend, chave de API ou dependência nova; mensagem enviada só por ação da pessoa, sem dados de saúde;
  - relatório 11 com as 16 seções e numeração correta.
- **Correções aplicadas:**
  - Achado médio 1: `docs/planejamento.md` contradizia o estado atual. Foram atualizados os destinos dos CTAs, a
    seção "Como treinar" → "Planos e valores" e a lista de conteúdo faltante (WhatsApp configurado; preços e
    regras dos planos pendentes), com nota de atualização datada.
  - Achado baixo 3: o comentário em `src/content/site.ts` repetia o número formatado; agora não repete.
- **Achados não corrigidos, com motivo:**
  - 2 (médio): validação em celular físico. Não é possível neste ambiente; continua pendente.
  - 4 (baixo): número fixo nos testes. Considerado aceitável pelo auditor: o teste garante o número oficial, e
    derivá-lo do próprio conteúdo tornaria o teste circular.
  - 5 (baixo): a intenção `programs` sem uso já vinha de antes e fica fora do escopo; segue nas pendências.
  - 6 (baixo): "Acompanhamento" na tela × "Formato" na mensagem. É intencional, porque a mensagem segue o
    formato pedido pelo usuário; falta confirmar com o cliente.
  - 7 (baixo): o estado visual do clique não é anunciado a leitores de tela. O auditor recomenda não anunciar,
    para evitar ruído.
  - 8 (baixo): LGPD do endereço no futuro sistema de localização. Não se aplica hoje.

## 4. Arquivos e pastas criados

- `docs/relatorios/12-auditoria-integracao-whatsapp.md` (este relatório).

## 5. Arquivos modificados

- `docs/planejamento.md`: tabela de conversões (linhas dos dois caminhos), item 6 do mapa de seções e lista de
  conteúdo faltante.
- `src/content/site.ts`: só o comentário acima de `contact.whatsapp`.

## 6. Arquivos removidos

Nenhum.

## 7. Agentes utilizados

- `auditor`, duas execuções: a primeira falhou por erro de rede; a segunda foi concluída, somente leitura.

## 8. Skills utilizadas

Nenhuma carregada pela sessão principal. O auditor declarou ter conferido o modelo da skill `relatorio-etapa`.

## 9. Dependências

Nenhuma instalada, removida ou atualizada.

## 10. Verificações e testes

- **Pelo auditor:**
  - `npm test`: 34 testes, 34 passaram;
  - `npx eslint src` e `npx tsc --noEmit --incremental false`: sem erros;
  - `check-pending-content`: 20 pendências;
  - buscas por número e por `wa.me`.
- **Depois das correções, pela sessão principal:**
  - `npm run check`: 34 testes, 34 passaram; typecheck e lint sem erros;
  - `npm run build`: compilado, 7 páginas;
  - busca pelo número em `src` e `docs`: só em `site.ts:42` (configuração) e em dois testes que garantem o
    número oficial.
- **Não verificado nesta auditoria:**
  - navegador (as verificações de navegador da etapa estão no relatório 11);
  - celular físico e o app do WhatsApp;
  - leitor de tela real.

## 11. Problemas encontrados

- A primeira execução do auditor falhou por erro de rede, e foi necessário executá-lo de novo.
- Nenhum problema crítico ou alto no código.

## 12. Decisões técnicas

- Atualizar o `docs/planejamento.md` pontualmente, com nota datada, em vez de reescrevê-lo: o documento é o
  planejamento da etapa 04 e mantém o valor histórico.
- Manter o número fixo nos dois testes, conforme a avaliação do auditor (achado 4).

## 13. O que NÃO foi realizado

- Validação em celular físico (abertura do app e mensagem preenchida).
- Remoção da intenção `programs` e ajustes do menu "Como treinar" e de `finalCta.text`: fora do escopo.
- Nova execução do auditor depois das correções. As correções são de documentação e comentário, e foram
  verificadas por testes e build.
- Commit, push e deploy.

## 14. Pendências

- Testar em celular físico (iOS e Android) se o app do WhatsApp abre com a mensagem e as quebras de linha.
- Confirmar com o cliente o rótulo "Formato" × "Acompanhamento" para as planilhas.
- Decidir sobre a intenção `programs`, o item de menu "Como treinar" e `finalCta.text`.
- Pendências herdadas: preços reais, unidade e regra do desconto; sistema de localização (com revisão LGPD se
  houver endereço da pessoa); confirmar a parte do pedido da etapa 11 que chegou cortada.

## 15. Próxima etapa

Definida pelo usuário. Sugestões:
- validação mobile em aparelho real;
- inserir os preços reais;
- implementar o sistema de localização.

## 16. Estado atual do projeto

- Configurador de Planos & Valores completo; WhatsApp oficial configurado em um único ponto; todos os CTAs de
  contato e o "Quero começar" (com mensagem dinâmica) abrem o WhatsApp.
- Etapa do relatório 11 auditada: **aprovada com ressalvas**, com as ressalvas acionáveis corrigidas.
- Build, typecheck, lint e 34 testes passando.
- 20 pendências de conteúdo antes de publicar (`npm run check:content`).
- Sem commit, push ou deploy.
