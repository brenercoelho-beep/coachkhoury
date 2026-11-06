# Relatório da Etapa

## 1. Objetivo

Etapa declarada pelo usuário ("Ajuste pontual — slogan do card de contato"): no card de contato (seção `#contato`,
`FinalCta`), trocar **somente** o título e o texto de apoio pelo slogan e pela mensagem do cliente, preservando layout,
#TEAMKHOURY, botão do WhatsApp, estilos e responsividade.

## 2. Data

2026-10-09 (data do sistema, a mesma obtida com `date +%Y-%m-%d` no relatório 21, no mesmo dia).

## 3. O que foi realizado

- **Localização do conteúdo:** os textos do card vêm de `src/content/site.ts` → `finalCta.title` e `finalCta.text`.
  O componente `FinalCta.tsx` só os exibe.
- **Troca, em `site.ts`:**
  - título: "Sem enrolação: o próximo passo é uma conversa." → **"Venha por metas e não por necessidade!"**;
  - texto: "Conte seu objetivo e tire suas dúvidas sobre o acompanhamento particular ou os programas de treino." →
    **"Não espere seu médico mandar fazer atividades físicas. Venha enquanto você tem liberdade de escolha."**
- **O que não mudou:**
  - nenhum componente, estilo ou layout foi tocado;
  - o CTA (`finalCta.cta`, intenção `general`), a foto e a arte #TEAMKHOURY ficaram iguais;
  - o encerramento (`closing`), que já exibe o mesmo slogan, não foi alterado.
- **Outras ocorrências do slogan antigo:** só em `docs/planejamento.md` (registro da copy). Ganhou a anotação
  "substituído em 2026-10-09"; o código não tinha outras ocorrências.

## 4. Arquivos e pastas criados

- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\docs\relatorios\22-slogan-card-contato.md` (este relatório)

## 5. Arquivos modificados

- `src/content/site.ts`: `finalCta.title` e `finalCta.text`, mais um comentário de origem.
- `docs/planejamento.md`: anotação da substituição.
- Artefatos de build: `.next/`, `tsconfig.tsbuildinfo`.

## 6. Arquivos removidos

Nenhum arquivo foi removido.

## 7. Agentes utilizados

Nenhum agente especializado foi utilizado. Foi uma troca de dois textos de conteúdo; pelo CLAUDE.md, seção 19,
ajustes pequenos não são delegados.

## 8. Skills utilizadas

- `relatorio-etapa`: modelo deste relatório (já carregado nesta sessão).

## 9. Dependências

Nenhuma dependência foi instalada, atualizada ou removida nesta etapa.

## 10. Verificações e testes

| Comando | Resultado |
|---|---|
| `npm run typecheck` | passou (0 erros) |
| `npm run lint` | passou, sem avisos |
| `npm test` | 123 testes, 123 aprovados, 0 falhas |
| `npm run build` | passou (11 rotas) |

Navegador: Chrome headless via CDP, `next start` com o build final, larguras 1440, 390 e 320 px.

- **Título e texto:** iguais aos pedidos, nas 3 larguras.
- **#TEAMKHOURY:** presente e carregada (imagem com `naturalWidth > 0`).
- **Botão do WhatsApp:**
  - "Falar com o Coach Khoury";
  - `https://wa.me/5562981278294?text=Olá, Coach Khoury! Vim pelo site e gostaria de conversar.`;
  - `target=_blank` e `rel="noopener noreferrer"`;
  - o link é o mesmo de antes; o WhatsApp em si não foi aberto.
- **Rolagem horizontal:** nenhuma (`scrollWidth` igual à largura nas 3 larguras).
- **Capturas conferidas:**
  - 1440: título em 3 linhas, texto, botão e arte da hashtag na coluna vermelha, foto à direita;
  - 390: foto no topo, título e texto legíveis sem cortes.
- **Console:** só o `favicon.ico` 404, que já existia.

## 11. Problemas encontrados

- **Repetição na página:** o mesmo slogan e o mesmo texto agora aparecem duas vezes seguidas. Primeiro no card de
  contato (vermelho), logo depois na seção de encerramento (`#encerramento`, criada no relatório 19), que vem
  imediatamente depois do contato e antes do rodapé. A troca seguiu o pedido, e o encerramento não foi alterado sem
  autorização. Ver pendências.

## 12. Decisões técnicas

- **Só conteúdo:** a troca foi feita no `site.ts`, fonte única do texto do card, sem tocar no componente nem no CSS.
  O título de 3 linhas coube no layout atual sem nenhum ajuste visual.

## 13. O que NÃO foi realizado

- Nenhuma alteração visual, de layout ou do CTA.
- Nenhuma alteração na seção de encerramento.
- Commit, push e deploy.

## 14. Pendências

- **Decidir com o cliente sobre a repetição do slogan.** Opções:
  - remover a seção de encerramento;
  - dar ao encerramento outro texto;
  - mover o encerramento para antes do contato;
  - manter a repetição de propósito.
- As pendências anteriores continuam (relatório 21).

## 15. Próxima etapa

Decisão do cliente sobre a repetição do slogan (seção 14). Não foi executada automaticamente.

## 16. Estado atual do projeto

- **Card de contato:** exibe "Venha por metas e não por necessidade!" e o texto de apoio do cliente, com
  #TEAMKHOURY e o botão do WhatsApp inalterados.
- **Encerramento:** repete o mesmo slogan logo abaixo.
- **Verificações:** typecheck, lint, 123 testes e build passando; verificação em navegador em 320/390/1440.
- Sem commit, push ou deploy.
