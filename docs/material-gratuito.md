# Material gratuito — planilha de treino de 14 dias

Seção `#material-gratuito` (`components/sections/LeadMagnet.tsx` + `components/forms/LeadForm.tsx`), rota
`POST /api/material-gratuito` (`app/api/material-gratuito/route.ts` → `lib/free-material.ts`).

São quatro funções diferentes, tratadas separadamente:

## 1. Download do PDF

- Caminho planejado: `public/material-gratuito/planilha-treino-14-dias.pdf` (URL `/material-gratuito/planilha-treino-14-dias.pdf`).
  Configurado em `site.ts` → `leadMagnet.file`. Hospedado no próprio site, sem Drive/Dropbox.
- **Hoje o arquivo não existe.** A pasta existe (com `.gitkeep`); nenhum PDF fictício foi criado.
- Sem o arquivo:
  - a seção mostra **"Material em preparação"** e os campos e o botão ficam desativados;
  - a rota responde `503 unavailable` e nada é guardado (nunca há mensagem de sucesso falsa).
- Com o arquivo: a rota valida os dados, confere o PDF no disco e devolve a URL; o navegador inicia o download e a
  pessoa vê a confirmação (com link "Baixar novamente").
- **Para liberar:** colocar o PDF exatamente nesse caminho e **gerar o build e publicar de novo**. A página é
  estática: o estado "em preparação" é decidido no build. A rota confere de novo a cada pedido.
- Na hospedagem serverless, `next.config.ts` inclui `public/material-gratuito/**` no trace da rota
  (`outputFileTracingIncludes`), para a função enxergar o arquivo. Verificar no primeiro deploy.
- Limitação conhecida: arquivos de `public/` são públicos. Quem tiver a URL direta baixa sem o formulário. Para um
  material gratuito isso é aceitável; se um dia precisar de bloqueio real, o arquivo sai de `public/` e passa a ser
  servido pela rota.

## 2. Armazenamento dos contatos

- **Não existe infraestrutura persistente no projeto** (sem banco de dados, sem serviço de e-mail, sem variáveis de
  ambiente para isso). Por isso `getLeadStore()` (`lib/leads/store.ts`) devolve `null`.
- Consequência honesta: com o PDF disponível, o download funciona, mas nome e e-mail **não são guardados** e a
  mensagem diz isso. Nada fica em `localStorage`, estado do React ou memória do servidor como "lista".
- **Para ativar em produção** (decisão e contratação do cliente; nada foi instalado nem contratado):
  1. Escolher o destino: ferramenta de e-mail marketing com API (ex.: Brevo, Mailchimp, RD Station) ou banco de dados
     gerenciado (ex.: Postgres/Supabase). Preferir a ferramenta de e-mail: ela já resolve descadastramento,
     envio e prova de consentimento.
  2. Criar um adaptador só de servidor que implemente `LeadStore.upsert` com o contrato documentado em
     `lib/leads/store.ts` (e-mail como chave contra duplicados; não revogar consentimento por um novo envio sem o
     checkbox; não logar o e-mail; lançar erro se falhar).
  3. Guardar a chave/URL em variável de ambiente **sem** prefixo `NEXT_PUBLIC_` (ex.: `LEADS_API_KEY`), adicioná-la ao
     `.env.example` sem valor e fazer `getLeadStore()` devolver o adaptador quando ela existir.
  4. Atualizar a Política de Privacidade (operador, retenção, base legal) com revisão jurídica.
  5. Testar com um e-mail real: pedido sem consentimento, com consentimento, repetido (sem duplicar) e com o provedor
     fora do ar (download segue, mensagem diz que nada foi guardado).

## 3. Consentimento para marketing

- Checkbox **separado, opcional e desmarcado**: "Quero receber novidades, promoções e informações sobre clínicas de
  aprendizagem do Coach Khoury por e-mail." O download não depende dele.
- O servidor só considera o consentimento se vier exatamente `true` (`parseLeadBody`).
- Quando houver armazenamento, o registro leva `granted`, a data (`grantedAt`) e o **texto exato** exibido.
- Sem armazenamento, a pessoa que marcar o checkbox é avisada de que **não** foi inscrita.
- Ninguém é inscrito automaticamente.

## 4. Integração futura com ferramenta de e-mail

- Todo e-mail de marketing deve ter link de descadastramento (a ferramenta escolhida normalmente gera).
- Descadastrar = marcar o contato como sem consentimento na ferramenta; um novo pedido do material **não** reinscreve
  sozinho (só se a pessoa marcar o checkbox de novo).
- Enviar apenas para contatos com `granted: true`.
- Pedidos do titular (acesso, correção, exclusão) pelo canal LGPD do rodapé (e-mail ainda pendente em `site.ts`).

## Segurança (já implementado)

- Validação de nome e e-mail no servidor (`lib/lead-validation.ts`, mesma regra do navegador), com testes.
- Só aceita chamadas do próprio site (`Origin`/`Sec-Fetch-Site`), corpo JSON de até 2 KB, honeypot e limite de
  5 pedidos por IP a cada 10 minutos (em memória, por instância; ver `lib/api-guard.ts`).
- Nenhum log de e-mail; respostas com `Cache-Control: no-store`; nenhuma chave no frontend.
