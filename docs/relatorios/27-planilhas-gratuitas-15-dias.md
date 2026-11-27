# Relatório da Etapa — Planilhas gratuitas de 15 dias

## 1. Objetivo
Ativar a seção "Material gratuito" (antes em "Em breve") com 4 planilhas de treino de 15 dias: Musculação e Cross
Training, cada uma nas versões feminina e masculina. O fluxo tem três etapas: nome + WhatsApp liberam os downloads;
depois vêm o seletor Feminino/Masculino e os cartões de download; por fim, um botão "Avisar o Coach no WhatsApp" com
mensagem pronta.

## 2. Data
2026-11-27 (obtida com `date +%Y-%m-%d`).

## 3. O que foi realizado
1. **Arquivos.** As 4 planilhas foram localizadas em `C:\Users\Brener\Downloads`, todas em PDF, sem ambiguidade:
   | Planilha | Arquivo de origem | Tamanho |
   |---|---|---|
   | Musculação feminina | `MUSCULAÇÃO MULHER 15 DIAS.pdf` | 52,5 KB |
   | Musculação masculina | `MUSCULAÇÃO HOMEM 15 DIAS - Página1.pdf` | 53,7 KB |
   | Cross Training feminina | `CROSSTRAINING MULHER 15 DIAS.pdf` | 56,8 KB |
   | Cross Training masculina | `CROSSTRAINING HOMEM 15 DIAS - Página1.pdf` | 55,3 KB |

   Os arquivos foram **copiados** (não movidos) para `public/downloads/planilhas/` com nomes sem espaço e sem acento.
   Nenhum passa de 10 MB.
2. **Config** (`src/config/planilha.ts`): lista `PLANILHAS` com id, título, público, modalidade, arquivo e nome do
   download, mais a flag `PLANILHAS_DISPONIVEIS = true`. No build, `LeadMagnet` confere quais arquivos existem
   (`publicFileSize`) e só exibe esses. Se faltar um arquivo, o build avisa. Sem nenhum arquivo, a seção volta ao
   "Em breve".
3. **Fluxo** (`FreeDownloads.tsx`, client):
   - **Etapa 1:** formulário nome + WhatsApp (`LeadForm`, extraído do `WaitlistForm`), com o botão "Liberar minhas
     planilhas" e validação de nome e de WhatsApp brasileiro (`validateWaitlist`).
   - **Etapa 2:** título "Planilhas liberadas, {nome}.", seletor Feminino/Masculino (`aria-pressed`) e 2 cartões por
     versão. Cada cartão mostra "15 dias", formato e tamanho, modalidade, versão, descrição e o botão "Baixar planilha"
     (`<a download>`).
   - **Etapa 3:** ao baixar, aparece o destaque "Download iniciado: {planilha}." com o botão "Avisar o Coach no
     WhatsApp" (`openWhatsApp`, mesmo número dos outros CTAs) e o link "Baixar de novo". O WhatsApp nunca abre sozinho.
   - **Dados da visita:** nome e WhatsApp ficam no `sessionStorage` (try/catch, mais uma cópia em memória para quando o
     armazenamento está bloqueado), com o botão "Alterar dados". Nada é enviado ao site.
4. **Conteúdo** (`src/content/site.ts`):
   - título "15 dias para sair da indecisão", intro e offerName no plural;
   - textos do fluxo e a mensagem "Olá, Coach Khoury! Aqui é {nome}. Fiz o download da sua planilha de 15 dias de
     {planilha}, vou iniciar e qualquer dúvida te chamo aqui!";
   - o placeholder `leadMagnet.bullets` foi substituído por 4 itens escritos a partir da leitura dos 4 PDFs (ajustados
     depois da auditoria):
     - "Duas semanas de treino organizadas dia a dia, com séries, repetições e tempos."
     - "Musculação: máquinas, cabos, barra e halteres, com exercícios combinados em sequência e trabalho de abdômen e core."
     - "Cross Training: força e levantamento olímpico com cargas em percentual, mais treinos nos formatos AMRAP, EMOM e For Time."
     - "Trazem movimentos técnicos e cargas de referência: ajuste tudo ao seu nível antes de começar e, na dúvida, fale com o Coach."

   O texto do site usa "Cross Training", não "CrossFit".
5. **Política de Privacidade** (`src/content/privacy.ts`): atualizados o trecho do Material gratuito (dados só no
   navegador, para liberar os downloads e montar a mensagem; só chegam ao Coach se a pessoa enviar), a finalidade, a
   base legal e um parágrafo sobre o sessionStorage em "Cookies e rastreamento". Data de atualização: 27/11/2026.
6. **Documentação:** `docs/COMO-INSERIR-PLANILHA.md` foi reescrito e `docs/arquitetura.md` (seção 7) atualizado.
7. **Auditoria** (`auditor`) e correções aplicadas (seção 10).
8. **Commit e push:** commit `2e2db3d` "Planilhas gratuitas de 15 dias" enviado para `origin/main`
   (github.com/brenercoelho-beep/coachkhoury).

## 4. Arquivos e pastas criados
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\public\downloads\planilhas\` (pasta)
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\public\downloads\planilhas\planilha-15-dias-musculacao-feminina.pdf`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\public\downloads\planilhas\planilha-15-dias-musculacao-masculina.pdf`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\public\downloads\planilhas\planilha-15-dias-cross-training-feminina.pdf`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\public\downloads\planilhas\planilha-15-dias-cross-training-masculina.pdf`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\forms\LeadForm.tsx`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\sections\FreeDownloads.tsx`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\lib\free-downloads.ts`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\lib\free-downloads.test.ts`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\docs\relatorios\27-planilhas-gratuitas-15-dias.md` (este relatório)

## 5. Arquivos modificados
- `src/config/planilha.ts`: de 1 planilha para a lista de 4; flag renomeada para `PLANILHAS_DISPONIVEIS` e ligada.
- `src/content/types.ts`: tipos `Planilha`, `PlanilhaAudience`, `PlanilhaModality`, `LeadFormFields`;
  `LeadMagnetContent.downloads` substitui `file`/`downloadLabel`.
- `src/content/site.ts`: conteúdo do `leadMagnet`; import de `pending` removido (ficou sem uso) e comentário do
  cabeçalho ajustado.
- `src/components/sections/LeadMagnet.tsx`: confere os arquivos no build e escolhe entre downloads e "Em breve".
- `src/components/forms/WaitlistForm.tsx`: passa a usar `LeadForm` (mesmo comportamento; esconde o status ao reenviar
  com erro).
- `src/lib/public-file.ts`: `publicFileExists` deu lugar a `publicFileSize`.
- `src/lib/waitlist.ts`: `replace` com função (nome com `$&` não vira padrão especial).
- `src/content/privacy.ts`, `docs/COMO-INSERIR-PLANILHA.md`, `docs/arquitetura.md`.

## 6. Arquivos removidos
Nenhum arquivo foi removido. Os PDFs originais continuam em `C:\Users\Brener\Downloads`.

## 7. Agentes utilizados
- `auditor`: auditoria da etapa, só leitura. Veredito: "aprovado com ressalvas", sem bloqueante técnico.

## 8. Skills utilizadas
`relatorio-etapa` (este relatório).

## 9. Dependências
Nenhuma dependência foi instalada, atualizada ou removida nesta etapa.

## 10. Verificações e testes
- `npm run check` (typecheck + lint + testes): ok, **115/115 testes**, lint sem avisos. Testes novos em
  `free-downloads.test.ts`:
  - mensagem exata de cada uma das 4 planilhas;
  - caminhos e nomes de arquivo sem espaço nem acento;
  - `firstName`;
  - `parseStoredLead` com dado válido e inválido;
  - nome com `$&`.
- `npm run check:content`: "Nenhum conteúdo pendente encontrado." (a pendência de `leadMagnet.bullets` foi resolvida).
- `npm run build`: ok, sem aviso `[material-gratuito]`. `out/downloads/planilhas/` contém os 4 PDFs.
- **E2E em Chrome headless (CDP) sobre `out/`**, em 1440, 390 e 360 px: **122/122 verificações OK**.
  - **Formulário:**
    - erros em nome curto e telefone curto;
    - recusa celular sem o 9;
    - foco vai para o título depois de liberar.
  - **Downloads:**
    - seletor marca `aria-pressed` e mostra só as 2 planilhas da versão escolhida;
    - os 4 downloads geram arquivos com **hash SHA-256 igual ao PDF de origem** e com o nome de download esperado;
    - o WhatsApp não abre sozinho no download;
    - a região live anuncia só o título.
  - **WhatsApp:** a mensagem (`wa.me/5562981278294?text=...`) bate exatamente com o texto pedido para cada uma das 4
    planilhas.
  - **Layout:** sem rolagem horizontal; alvos de toque ≥ 44px.
  - **Sessão:**
    - recarregar mantém a liberação;
    - "Alterar dados" limpa e volta ao formulário;
    - trocar de versão limpa o aviso anterior;
    - com o sessionStorage bloqueado, o fluxo continua funcionando.
  - **Política:** trecho novo publicado.
  - **Inspeção visual das capturas:** formulário a 390 px, cartões a 1440 e 390 px, aviso a 360 e 390 px.
- **Não verificado:** Safari/iOS e Android reais; leitor de tela real; comportamento do atributo `download` no
  Cloudflare Pages em produção (o site ainda não foi republicado com esta versão).

## 11. Problemas encontrados
- Achados da auditoria corrigidos:
  - bullets exagerados ("em cada exercício", "Tabata" só existe na masculina);
  - nível "para quem já treina" afirmado sem estar nos PDFs (reformulado);
  - `docs/arquitetura.md` desatualizado;
  - status do `WaitlistForm` não sumia ao reenviar com erro;
  - região live envolvia botões;
  - `String.replace` com padrões `$`.
- Achados da inspeção visual: o aviso da planilha anterior continuava na tela ao trocar de versão (corrigido).
- Falhas do script de teste, não do site: leitura antes da nova renderização e servidor local que não servia
  `politica-de-privacidade.html`. Ambas foram corrigidas no script.
- Conteúdo dos PDFs a confirmar com o Coach:
  - a sexta-feira da semana 2 da Musculação Feminina está vazia;
  - os PDFs mostram "SEMANA 1" e "SEMANA 2" (cerca de 9 a 11 dias de treino) e não trazem o texto "15 dias".

## 12. Decisões técnicas
- **Arquivos estáticos em `public/`, conferidos no build:** o site é exportado estático, então não há rota que entregue
  o arquivo só depois do formulário. Quem tiver o link baixa direto, o que é aceitável para material gratuito.
- **`LeadForm` genérico:** o formulário foi extraído do `WaitlistForm` em vez de duplicado. O "Em breve" continua
  disponível como recurso de reserva.
- **`useSyncExternalStore` sobre o sessionStorage:** evita `setState` em efeito e mantém o HTML estático com o
  formulário; quem já liberou na sessão vê os cartões depois da hidratação.
- **Seletor filtra 2 cartões por vez**, começando em Feminino (a primeira versão da lista).
- **WhatsApp pendente esconde os downloads:** o aviso ao Coach depende do número. No template, a seção mostra o
  marcador de pendência.
- **Itens da auditoria mantidos por serem decisão do cliente:**
  - o nome "15 dias" foi definido pelo usuário;
  - o WhatsApp é coletado e validado, mas a mensagem pedida não inclui o número. A auditoria apontou isso como
    questão de minimização (LGPD). As opções foram apresentadas ao usuário.

## 13. O que NÃO foi realizado
- Publicação no Cloudflare Pages (não pedida nesta etapa).
- Inclusão do número de WhatsApp na mensagem, ou retirada do campo: aguarda decisão do usuário.
- Reserva de altura para a troca formulário → cartões na hidratação (sugestão da auditoria, considerada aceitável).
- Commit das mudanças da logo para o Safari (`docs/identidade-visual.md`, SVG da logo e comentários em
  `site.ts`/`types.ts`): não pertencem a esta etapa e continuam fora de commit no diretório de trabalho.

## 14. Pendências
- Confirmar com o Coach: o nome "15 dias", a sexta vazia da Musculação Feminina e o texto de "O que você recebe".
- Decidir sobre o WhatsApp: incluir o número na mensagem ou tirar o campo do formulário.
- Gerar o build e publicar no Cloudflare Pages; conferir os downloads no site publicado e num celular real.
- Mudanças da logo para o Safari pendentes de commit (outra tarefa).

## 15. Próxima etapa
Validar o conteúdo com o Coach e publicar no Cloudflare Pages. Não executada automaticamente.

## 16. Estado atual do projeto
Site estático (Next.js 16, export para `out/`, Cloudflare Pages). A seção "Material gratuito" está ativa no código com
as 4 planilhas de 15 dias e o fluxo nome + WhatsApp → seletor → download → aviso opcional ao Coach no WhatsApp, sem
envio de dados ao site. Check, testes (115), check:content e build passam. A versão está em `main` (commit `2e2db3d`),
ainda não publicada no Cloudflare Pages. No diretório de trabalho continuam as mudanças da logo para o Safari, fora de
commit.
