import { pending, type MaybePending } from "./pending.ts";

/*
 * Modelo da Política de Privacidade. NÃO é texto jurídico definitivo: deve ser revisado por
 * profissional jurídico antes da publicação (CLAUDE.md, seção 12).
 * Os trechos descritivos refletem o que o site faz hoje; os pendentes dependem de decisões do cliente.
 */

export interface PrivacySection {
  title: string;
  paragraphs: MaybePending<string>[];
}

export const privacy = {
  title: "Política de Privacidade",
  reviewNotice:
    "Modelo em elaboração. O texto definitivo será revisado por profissional jurídico antes da publicação do site.",
  sections: [
    {
      title: "Quem é o responsável pelos seus dados",
      paragraphs: [pending("[CONTROLADOR — nome ou razão social, documento e contato do responsável]")],
    },
    {
      title: "Quais dados coletamos",
      paragraphs: [
        "No formulário do material gratuito: seu nome, seu e-mail e, se você marcar a opção, a sua autorização para receber novidades por e-mail. Não pedimos dados de saúde nesse formulário. Hoje, nome e e-mail são apenas conferidos no servidor para liberar o download e não são guardados: o armazenamento de contatos ainda não está ativo. O formulário também só funciona quando o material estiver disponível.",
        "Quando o armazenamento de contatos for ativado, guardaremos nome, e-mail, data do pedido e, se você autorizar, o registro da sua autorização para novidades (data e texto exibido). Esta política será atualizada antes disso.",
        "Nas ferramentas (IMC, estimativa de gordura e gasto energético): peso, altura, idade, medidas e resultados são calculados apenas no seu navegador. Não são enviados ao nosso servidor nem a terceiros, não são guardados e somem quando você fecha a ferramenta. O botão de WhatsApp do resultado abre uma mensagem padrão, sem nenhum desses dados.",
        "Se você nos chamar pelo WhatsApp, a conversa acontece no aplicativo do WhatsApp, com as regras de privacidade dele.",
        "No configurador de planos, se você escolher treinar em outro box ou academia: a busca pelo nome é feita no seu próprio aparelho, numa lista de academias que faz parte do site, já com a distância de carro até a K30X CrossFit calculada. O que você digita não é enviado ao nosso servidor nem a nenhum serviço externo e não é guardado.",
        "Se a sua academia não estiver na lista (ou a distância passar do limite da tabela), o nome da academia e o bairro/cidade que você informar ficam só na página e entram, com as suas escolhas no configurador, numa mensagem de WhatsApp que aparece na tela antes do envio. Quem abre a conversa e decide enviar é você: a partir daí, os dados seguem pelo WhatsApp, com as regras de privacidade dele.",
      ],
    },
    {
      title: "Para que usamos",
      paragraphs: [
        "Para liberar o material solicitado e responder ao seu contato. Não vendemos seus dados.",
        "Novidades, promoções e informações sobre clínicas de aprendizagem do Coach Khoury por e-mail: somente se você marcar a autorização, que é opcional e não é condição para baixar o material. Cada e-mail terá um link para cancelar o recebimento.",
        "Para limitar abusos no formulário, o servidor mantém o endereço IP de quem envia apenas em memória, por até 10 minutos, e não o grava.",
      ],
    },
    {
      title: "Base legal",
      paragraphs: [
        pending(
          "[BASE LEGAL — definir com o jurídico: entrega do material solicitado e consentimento para e-mails de marketing]",
        ),
      ],
    },
    {
      title: "Com quem compartilhamos",
      paragraphs: [
        "Configurador de planos: o site não compartilha nada do que você digita. A lista de academias foi montada antes, a partir do OpenStreetMap (© OpenStreetMap contributors), e as distâncias de carro foram calculadas antes pelo openrouteservice (HeiGIT); a sua visita não envia nenhum dado a esses serviços.",
        pending("[OPERADORES — ferramenta de armazenamento/e-mail marketing dos contatos, quando escolhida, e hospedagem]"),
      ],
    },
    {
      title: "Por quanto tempo guardamos",
      paragraphs: [pending("[RETENÇÃO — prazo de guarda dos contatos e forma de exclusão]")],
    },
    {
      title: "Cookies e rastreamento",
      paragraphs: [
        "No momento, este site não usa cookies de rastreamento, pixels de anúncios nem ferramentas de análise de marketing. Se passar a usar, eles só serão ativados depois do seu consentimento.",
      ],
    },
    {
      title: "Seus direitos",
      paragraphs: [
        "Você pode pedir acesso, correção ou exclusão dos seus dados, e revogar o consentimento a qualquer momento, conforme a Lei nº 13.709/2018 (LGPD).",
        pending("[CANAL DO TITULAR — e-mail para solicitações de privacidade]"),
      ],
    },
  ] satisfies PrivacySection[],
};
