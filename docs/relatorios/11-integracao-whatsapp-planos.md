# 11 — Integração comercial do configurador (WhatsApp oficial)

## 1. Objetivo

Fechar a integração comercial do configurador de Planos & Valores:
- configurar o WhatsApp oficial do Coach Khoury em um único ponto;
- fazer todos os CTAs de contato usarem esse número;
- fazer o "Quero começar" abrir o WhatsApp com uma mensagem montada a partir das escolhas do visitante.

**Observação:** o pedido do usuário chegou cortado no item 13 ("4. Método 02 — Small Group com 2"). Os testes
cobriram os itens legíveis e os casos que o restante do pedido descreve (small group 2/3/4, outro local, preço,
link). A parte final do pedido não foi lida.

## 2. Data

2026-10-07 (obtida do sistema com `date +%Y-%m-%d`).

## 3. O que foi realizado

- **Número oficial** (`5562981278294`, +55 62 98127-8294) configurado em `site.contact.whatsapp`, o único ponto
  de configuração. Componentes e lógica leem dali; o número não aparece em nenhum componente.
- **Auditoria de CTAs** (busca por whatsapp, wa.me, #contato, "Falar com", "Quero começar", "Começar",
  "contrata", "atendimento"):

  | CTA | Onde | Antes | Depois |
  |---|---|---|---|
  | "Falar com o Coach Khoury" | cabeçalho (desktop) | `#contato` (sem número) | WhatsApp oficial, mensagem `general` |
  | "Falar com o Coach Khoury" | menu mobile | `#contato` | WhatsApp oficial, mensagem `general` |
  | "Falar com o Coach Khoury" | seção Método | `#contato` | WhatsApp oficial, mensagem `personal` |
  | "Falar com o Coach Khoury" | CTA final (`#contato`) | `#contato` | WhatsApp oficial, mensagem `general` |
  | "Quero começar" | configurador | `#contato` | WhatsApp oficial, mensagem dinâmica |
  | "ANTES E DEPOIS" / "PLANOS E VALORES" | hero | âncoras | inalterados |
  | Menu, logo, "Pular para o conteúdo", política, Instagram | cabeçalho e rodapé | navegação/externo | inalterados |

  Todos os CTAs de contato já passavam por `resolveCta` → `buildWhatsAppUrl`. Com o número configurado,
  passaram a abrir o WhatsApp sem nenhuma mudança nos componentes nem no visual. O aviso "WhatsApp não
  configurado" do CTA final deixou de aparecer, porque ele só existe enquanto o número está pendente.
- **Mensagem dinâmica:** função central `buildPlanMessage(selection, content, location?)` em
  `src/lib/plan-builder.ts`:
  - saudação, "MINHA EXPERIÊNCIA", uma linha "Rótulo: valor" por escolha aplicável e o fechamento;
  - Planilhas: Método, Formato, Treino, Duração;
  - Personal presencial: Método, Formato, Pessoas e Desconto (só no small group), Treino, Frequência e Local;
  - outro box/academia: aceita `LocationDetails { name, address?, distanceKm? }`, que virão do futuro sistema
    de localização (Local, Endereço, Distância "12,8 km"). Sem esses dados, envia só "Local: Outro box /
    academia", sem endereço ou distância inventados;
  - preço: a linha "Investimento estimado: R$ X" só entra quando há valor real calculado. Hoje, com os valores
    pendentes, não há linha de preço.
- **Link:** `planCtaHref(contact, message, fallback)` reutiliza o `buildWhatsAppUrl` existente
  (`https://wa.me/5562981278294?text=…`, com `encodeURIComponent`). Não há lógica duplicada. Sem número
  configurado (uso do template para outro cliente), o link continua levando a `#contato`.
- **Experiência do clique:** o WhatsApp abre no próprio clique, sem espera artificial. O botão confirma o toque:
  inverte as cores (como no hover) e a seta sai pela direita e volta. Volta ao normal em 1,2 s, sem modal.
- **Textos da mensagem** em `site.ts` (`plans.message`), conforme o exemplo do usuário.

## 4. Arquivos e pastas criados

- `docs/relatorios/11-integracao-whatsapp-planos.md` (este relatório).

## 5. Arquivos modificados

- `src/content/site.ts`: `contact.whatsapp` com o número oficial (antes `pending(...)`); `plans.whatsappMessage`
  → `plans.message` (saudação, título, fechamento e rótulos).
- `src/content/types.ts`: `PlansContent.whatsappMessage` → `PlansContent.message`.
- `src/lib/plan-builder.ts`: `buildPlanMessage`, `LocationDetails`, `formatDistance`; `planCtaHref` passou a
  receber a mensagem pronta.
- `src/lib/plan-builder.test.ts`: testes da mensagem e do link; o preço de exemplo virou fixture compartilhada.
- `src/lib/cta.test.ts`: teste que garante que os CTAs de contato do site usam o número oficial e que as âncoras
  da hero continuam âncoras.
- `src/components/plans/PlanResult.tsx`: usa `buildPlanMessage` e o estado de interação do "Quero começar".
- `src/app/globals.css`: estilos `.pv-start.is-opening` e a animação `pv-start-go`, no bloco "Planos e valores".

## 6. Arquivos removidos

Nenhum.

## 7. Agentes utilizados

Nenhum. O agente `auditor` **não** foi acionado nesta etapa (ver Pendências).

## 8. Skills utilizadas

Nenhuma carregada formalmente.

## 9. Dependências

Nenhuma instalada, removida ou atualizada. Sem backend e sem chave de API.

## 10. Verificações e testes

- `npm run check` (typecheck + lint + testes): **34 testes, 34 passaram.** Os novos cobrem:
  - Método 01 — Planilha geral;
  - Método 01 — Planilha personalizada;
  - Método 02 — Individual (sem pessoas e sem desconto);
  - Método 02 — Small group com 2, 3 e 4 pessoas (20%, 25% e 30% OFF);
  - outro box/academia sem dados (sem endereço ou distância inventados);
  - outro box/academia com dados futuros ("Academia X", endereço, "12,8 km");
  - ausência de preço com valores pendentes e "Investimento estimado: R$ 360,00" com valores de exemplo;
  - link com o número oficial, acentos e quebras de linha codificados (`%C3%A9`, `%0A`) e decodificação idêntica
    à mensagem;
  - fallback para `#contato` sem número;
  - CTAs de contato do site → número oficial; âncoras da hero inalteradas.
- `npm run build`: compilado com sucesso, 7 páginas.
- `npm run check:content`: de 21 para 20 pendências (o WhatsApp saiu da lista).
- **Navegador** (Chrome headless via CDP, build de produção, 1440×900 e 390×844 com toque):
  - os 4 "Falar com o Coach Khoury" (cabeçalho, menu mobile, Método, CTA final) → `https://wa.me/5562981278294?text=…`,
    em nova aba com `noopener noreferrer`;
  - nenhum link para `#contato` restante; âncoras da hero e do menu inalteradas;
  - "Quero começar" (small group, 3 pessoas): texto do link decodificado idêntico ao esperado; o clique aplicou o
    estado de interação e abriu uma aba nova em `api.whatsapp.com/send/?phone=5562981278294&text=…`
    (redirecionamento do `wa.me`); o botão voltou ao normal;
  - Método 01 (Planilha personalizada, Híbrida, 12 meses): mensagem correta, sem "Pessoas";
  - sem overflow; console sem erros (só o 404 de `/favicon.ico`, já existente).
- **Regressão do configurador** (320, 390 e 1440): fluxos completos, CLS 0, sem overflow, teclado e movimento
  reduzido. Nenhuma falha.
- **Não verificado:**
  - abertura no aplicativo do WhatsApp em celular físico (o headless só confirma o redirecionamento web);
  - envio real da mensagem;
  - leitor de tela real.

## 11. Problemas encontrados

- Durante os testes, o botão "Quero começar" parecia não voltar ao estado normal no mobile. A causa era o
  navegador atrasando os timers enquanto a aba do WhatsApp estava em primeiro plano: ao voltar para a página,
  o botão volta. Não é defeito.
- No roteiro de teste, a deduplicação de links escondia CTAs repetidos; foi trocada por contagem direta. Era
  erro do teste, não do site.

## 12. Decisões técnicas

- **Número em `site.contact.whatsapp`, e não em constante de código ou variável de ambiente:** o número é
  público, é conteúdo do cliente (o template separa conteúdo de estrutura) e todos os CTAs já liam daí.
  Variável de ambiente seria desnecessária: não é segredo e acabaria no bundle de qualquer forma.
- **Reaproveitar `buildWhatsAppUrl`** em vez de criar outra função de link: evita duplicar a validação do número
  e a codificação.
- **Mensagem separada do resumo da tela** (`buildPlanMessage` × `summaryRows`): o formato do WhatsApp (linhas
  "Rótulo: valor", "Pessoas" e "Desconto" em linhas próprias) é diferente do layout da tela.
- **Abrir o WhatsApp no próprio clique (link nativo com `target="_blank"`)**, com o retorno visual em paralelo:
  atrasar a navegação faria navegadores bloquearem a nova aba como pop-up.

## 13. O que NÃO foi realizado

- Sistema de localização (Google Maps/geocoding, campo de endereço, cálculo de distância): fora desta etapa;
  `buildPlanMessage` já aceita os dados.
- Preços reais: continuam "Valor a definir"; a mensagem não traz valor.
- Auditoria pelo agente `auditor`.
- Commit, push e deploy.
- A parte final do pedido (cortada no item 13) não foi lida.

## 14. Pendências

- Rodar o agente `auditor` nesta etapa (exigido pelo CLAUDE.md §3/§20 para considerá-la concluída), se o usuário quiser.
- Confirmar o restante do pedido que chegou cortado.
- Validar em celular físico (abertura do app e mensagem preenchida).
- Preços reais, unidade e regra do desconto (ver relatório 10).
- Sistema de localização para outro box/academia.
- Itens fora do escopo, ainda desatualizados: menu "Como treinar", `finalCta.text`, `docs/planejamento.md`.

## 15. Próxima etapa

Definida pelo usuário. Sugestões:
- auditoria desta etapa;
- inserir os preços reais;
- implementar o sistema de localização.

## 16. Estado atual do projeto

- Site do Coach Khoury (Next.js 16.3.6, React 19.3, Tailwind 4) com o configurador de planos completo e o WhatsApp
  oficial configurado em um único ponto. Todos os CTAs de contato e o "Quero começar" abrem o WhatsApp, este
  com as escolhas na mensagem.
- Build, typecheck, lint e 34 testes passando.
- 20 pendências de conteúdo antes de publicar (`npm run check:content`): preços, CREF, prova social, dados
  jurídicos/LGPD etc.
- Sem commit, push ou deploy.
