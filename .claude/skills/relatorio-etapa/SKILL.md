---
name: relatorio-etapa
description: Regras de numeração e modelo obrigatório do relatório em Markdown gerado ao final de cada etapa do projeto (fase formal do fluxo, auditoria ou etapa declarada pelo usuário), em docs/relatorios/. Use sempre antes de considerar uma etapa concluída.
---

# Relatório de Etapa

Ao final de **cada etapa**, gere obrigatoriamente um relatório em `docs/relatorios/` **antes** de considerar a etapa concluída.

## O que é uma etapa

Gera relatório:
- cada fase formal do fluxo de desenvolvimento (`docs/fluxo-de-trabalho.md`);
- cada auditoria;
- qualquer etapa explicitamente declarada pelo usuário.

Não gera relatório: pequenos incrementos dentro de uma mesma fase, a menos que o usuário peça. Eles entram no
relatório da fase quando ela for concluída.

## Data

Obtenha a data **do sistema** no momento de criar o relatório. Nunca use a data de memória nem a suponha.
- PowerShell (Windows): `Get-Date -Format yyyy-MM-dd`
- Bash (Git Bash, Linux, macOS): `date +%Y-%m-%d`

Registre na seção "2. Data" o valor retornado e o comando usado.

## Numeração

1. Liste os arquivos existentes em `docs/relatorios/` (se a pasta não existir, crie-a).
2. Identifique o maior número já utilizado.
3. Use exatamente o número seguinte. Ex.: existem `01-…`, `02-…`, `03-…` → o próximo é `04-nome-da-etapa.md`.
4. Nunca sobrescreva um relatório existente.
5. Nunca reutilize um número (mesmo que um relatório anterior tenha sido removido).
6. Use dois dígitos: `01`…`09`, `10`, `11`…
7. Depois do número, um nome curto, descritivo, em minúsculas com hífens, relacionado à etapa: `NN-nome-da-etapa.md`.

## Regras de conteúdo

- Registrar **exatamente** o que foi realizado na etapa, com base apenas no que realmente aconteceu.
- Nunca inventar informações, testes, arquivos ou dependências.
- O que não foi verificado: escrever "não verificado". O que não foi feito: escrever "não realizado".
- Caminhos completos (absolutos) para arquivos e pastas criados.
- Não alterar código do projeto para produzir o relatório; o único arquivo criado é o próprio relatório.
- Não executar a próxima etapa automaticamente.

## Ao terminar, mostrar no terminal

1. O nome do relatório criado.
2. O caminho completo.
3. O número sequencial utilizado.

## Modelo obrigatório

```markdown
# Relatório da Etapa

## 1. Objetivo
<objetivo da etapa>

## 2. Data
<AAAA-MM-DD obtido do sistema no momento da criação (informar o comando usado)>

## 3. O que foi realizado
<tudo que realmente foi executado>

## 4. Arquivos e pastas criados
<caminhos completos>

## 5. Arquivos modificados
<arquivos existentes modificados>

## 6. Arquivos removidos
<lista ou "Nenhum arquivo foi removido.">

## 7. Agentes utilizados
<agente: o que fez — ou "Nenhum agente especializado foi utilizado.">

## 8. Skills utilizadas
<lista ou "Nenhuma skill especializada foi utilizada.">

## 9. Dependências
<instaladas/atualizadas/removidas — ou "Nenhuma dependência foi instalada, atualizada ou removida nesta etapa.">

## 10. Verificações e testes
<comandos/validações realmente executados e resultados reais>

## 11. Problemas encontrados
<lista ou "Nenhum problema foi identificado nesta etapa.">

## 12. Decisões técnicas
<decisões importantes e o porquê>

## 13. O que NÃO foi realizado
<planejado, mencionado ou considerado, mas não executado>

## 14. Pendências
<o que ainda precisa ser feito>

## 15. Próxima etapa
<próximo passo lógico — não executar automaticamente>

## 16. Estado atual do projeto
<resumo objetivo do estado ao final da etapa>
```
