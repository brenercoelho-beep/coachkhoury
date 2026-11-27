# Como trocar ou incluir as planilhas gratuitas

A seção "Material gratuito" oferece **4 planilhas de 15 dias** (Musculação e Cross Training, feminina e masculina).
A pessoa informa nome e WhatsApp, escolhe Feminino/Masculino, baixa a planilha e pode avisar o Coach no WhatsApp com a
mensagem pronta. Nome e WhatsApp ficam só no navegador (sessionStorage); nada é enviado ao site.

## Onde fica cada coisa

| O quê | Arquivo |
|---|---|
| Lista das planilhas (título, público, modalidade, arquivo, nome do download) e a flag `PLANILHAS_DISPONIVEIS` | `src/config/planilha.ts` |
| Arquivos | `public/downloads/planilhas/` |
| Textos da seção, "O que você recebe" e a mensagem do WhatsApp | `src/content/site.ts` (`leadMagnet`) |

## Trocar uma planilha

1. Substitua o arquivo em `public/downloads/planilhas/` mantendo o mesmo nome (ex.:
   `planilha-15-dias-musculacao-feminina.pdf`). Outro nome ou formato (ex.: `.xlsx`): ajuste `href` e `downloadName`
   da planilha em `src/config/planilha.ts`.
2. Se o conteúdo mudou, revise `leadMagnet.bullets` ("O que você recebe") em `src/content/site.ts`.
3. **Gere o build e publique de novo** (`npm run build` e o deploy de sempre). A página é estática: a troca só aparece
   no site publicado depois de um novo build.

## Bom saber

- **Arquivo faltando** (ou com o nome errado): essa planilha some da seção e o build mostra o aviso
  `[material-gratuito] public/... não existe`. O site nunca publica um link quebrado. Sem nenhum arquivo, a seção volta
  para "Em breve" (lista de espera pelo WhatsApp).
- **Para voltar ao "Em breve"**: `PLANILHAS_DISPONIVEIS = false` e novo build.
- **Arquivos em `public/` são públicos:** quem tiver o link baixa direto, sem passar pelo formulário. Para material
  gratuito, isso é aceitável.
- **Contatos:** o site não guarda lista de quem baixou. O Coach só recebe o contato de quem enviar a mensagem no
  WhatsApp.
