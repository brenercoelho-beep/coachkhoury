# Como inserir a planilha gratuita

Hoje a seção "Material gratuito" mostra **"Em breve"**, com um formulário (nome + WhatsApp) que abre o WhatsApp do
Coach com a mensagem pré-preenchida. Quando a planilha chegar:

## Passo a passo

1. **Coloque o arquivo** em `public/downloads/` com este nome exato:
   `planilha-treino-14-dias.pdf`
   - Outro nome ou formato (ex.: `.xlsx`): ajuste `PLANILHA_ARQUIVO` e `PLANILHA_NOME_DOWNLOAD` no arquivo do passo 2.
2. **Ligue a flag** em `src/config/planilha.ts`:
   ```ts
   export const PLANILHA_DISPONIVEL = true;
   ```
3. **Gere o build e publique de novo** (`npm run build` e o deploy de sempre). A página é estática: a troca só aparece
   no site publicado depois de um novo build.
4. **Confira no site publicado**: a seção mostra "Baixar planilha gratuita", e o arquivo baixa ao clicar.

Pronto. Não é preciso mexer em mais nada.

## Bom saber

- **Flag `true` sem o arquivo** (ou com o nome errado): a seção continua em "Em breve" e o build mostra um aviso
  `[material-gratuito] PLANILHA_DISPONIVEL = true, mas public/... não existe`. O site nunca publica um link quebrado.
- **Para voltar ao "Em breve"**: `PLANILHA_DISPONIVEL = false` e novo build.
- **Opcional:** o bloco "O que você recebe" só aparece quando o conteúdo da planilha for informado em `src/content/site.ts`
  (`leadMagnet.bullets`, hoje pendente). Exemplo: `bullets: ["Treinos de 14 dias…", "Para iniciantes…"],`.
- **Arquivos em `public/` são públicos:** quem tiver o link baixa direto. Para material gratuito, isso é aceitável.
- **Avisar quem pediu primeiro:** as mensagens chegam no WhatsApp do Coach; o site não guarda essa lista.
