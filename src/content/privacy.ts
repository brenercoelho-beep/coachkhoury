import { isPending, type MaybePending } from "./pending.ts";
import { site } from "./site.ts";

/*
 * Política de Privacidade, escrita a partir do funcionamento real do site em 2026-11-06 (material gratuito revisto em 2026-11-27): site estático
 * (Cloudflare Pages), sem banco de dados e sem formulário que envie dados ao site; os dados só saem quando o
 * próprio visitante abre o WhatsApp. Se o site passar a coletar dados (formulário, analytics, pixel), atualizar
 * antes. Recomendado: revisão por profissional jurídico (CLAUDE.md, seção 12).
 */

export interface PrivacySection {
  title: string;
  paragraphs: MaybePending<string>[];
}

/** Marcador trocado, na página, pelo e-mail de privacidade como link `mailto:` (site.legal.privacyEmail). */
export const EMAIL_TOKEN = "{email}";

const { controllerName, professionalRegistry, privacyEmail } = site.legal;

/**
 * Parágrafo com os dados do responsável lidos de `site.legal` (única fonte). Se algum ainda estiver pendente,
 * o parágrafo vira o próprio marcador de pendência, que a página exibe como tal.
 */
function withLegal(build: (legal: { name: string; registry: string }) => string): MaybePending<string> {
  for (const value of [controllerName, professionalRegistry, privacyEmail]) if (isPending(value)) return value;
  return build({ name: controllerName as string, registry: professionalRegistry as string });
}

export const privacy = {
  title: "Política de Privacidade",
  reviewNotice: "Última atualização: 27 de novembro de 2026.",
  sections: [
    {
      title: "Quem é o responsável pelos seus dados",
      paragraphs: [
        withLegal(
          ({ name, registry }) =>
            `O responsável (controlador) pelos dados pessoais tratados a partir deste site é ${name}, profissional de educação física (CREF ${registry}), que atende como ${site.brand.name}.`,
        ),
        withLegal(() => `Para qualquer assunto sobre privacidade e dados pessoais, escreva para ${EMAIL_TOKEN}.`),
      ],
    },
    {
      title: "Como este site funciona",
      paragraphs: [
        "Este site é estático: não tem cadastro, login, banco de dados nem formulário que envie informações para nós. O que você digita nas ferramentas, no configurador de planos e no material gratuito fica apenas no seu navegador e não é guardado pelo site.",
        "Seus dados só chegam até nós quando você decide abrir uma conversa no WhatsApp e enviar a mensagem.",
      ],
    },
    {
      title: "Quais dados podem chegar até nós",
      paragraphs: [
        "Configurador de planos: as suas escolhas (plano, modalidade, quantidade de pessoas, frequência e valor-base), o nome da academia e, se você informar, o bairro ou a cidade. A busca de academias é feita no seu próprio aparelho, numa lista que faz parte do site. Tudo isso entra numa mensagem que aparece na tela antes de abrir o WhatsApp.",
        "Material gratuito: o nome e o número de WhatsApp que você digitar ficam só no seu navegador, enquanto a aba estiver aberta, para liberar os downloads das planilhas e montar a mensagem pronta para o WhatsApp (com o seu nome, o seu WhatsApp e a planilha baixada). Eles não são enviados ao site e só chegam até nós se você tocar em \"Avisar o Coach no WhatsApp\" e enviar a mensagem. Você pode apagá-los em \"Alterar dados\" ou fechando a aba.",
        "Ferramentas (IMC, estimativa de gordura corporal e gasto energético): peso, altura, idade, medidas e resultados são calculados só no seu navegador, não são enviados a ninguém e somem quando você fecha a ferramenta. O botão de WhatsApp do resultado abre uma mensagem padrão, sem nenhum desses números.",
        "Conversa no WhatsApp: o seu número, o nome do seu perfil e o que você escrever. O site não pede dados de saúde. Se, durante o atendimento, você contar algo sobre a sua saúde (por exemplo, uma lesão), essa informação será usada só para planejar o seu treino com segurança.",
      ],
    },
    {
      title: "Para que usamos",
      paragraphs: [
        "Para responder ao seu contato, enviar orçamentos, combinar e acompanhar os treinos e, se você nos avisou que baixou uma planilha gratuita, tirar as suas dúvidas sobre ela.",
        "Não vendemos seus dados e não os usamos para anúncios.",
      ],
    },
    {
      title: "Base legal",
      paragraphs: [
        "Atendimento e orçamentos: execução de contrato e de procedimentos preliminares a pedido do próprio titular (art. 7º, V, da LGPD).",
        "Mensagem sobre a planilha gratuita: consentimento (art. 7º, I), dado quando você decide enviar a mensagem. Você pode retirá-lo a qualquer momento.",
        "Informações de saúde que você decidir compartilhar no atendimento: consentimento específico, para a finalidade de planejar o seu treino (art. 11, I).",
        "Dados técnicos de acesso tratados pela hospedagem: legítimo interesse em manter o site no ar e protegido (art. 7º, IX).",
      ],
    },
    {
      title: "Com quem compartilhamos",
      paragraphs: [
        "Cloudflare (hospedagem do site): como em qualquer site, ao acessar as páginas o seu navegador se conecta aos servidores da Cloudflare, que recebem dados técnicos, como o endereço IP e o tipo de navegador, para entregar o conteúdo e proteger o site contra ataques. A Cloudflare pode tratar esses dados fora do Brasil, conforme a política de privacidade dela.",
        "WhatsApp (Meta): é o nosso canal de atendimento. Ao tocar num botão do site que abre o WhatsApp, a mensagem pré-preenchida já é carregada no app do WhatsApp antes do envio: você pode revisar, editar ou desistir. O que você enviar segue os termos e a política de privacidade do WhatsApp.",
        "A lista de academias do configurador foi montada a partir do OpenStreetMap (© OpenStreetMap contributors). A sua visita não envia nenhum dado a esse serviço.",
        "Fora esses casos, só compartilhamos dados se a lei ou uma autoridade exigir.",
      ],
    },
    {
      title: "Por quanto tempo guardamos",
      paragraphs: [
        "O site não guarda nenhum dado seu.",
        withLegal(
          () =>
            `As conversas do WhatsApp ficam guardadas pelo tempo necessário para o atendimento. Se você se tornar aluno, enquanto durar o acompanhamento e pelo prazo que a lei exigir. Você pode pedir a exclusão a qualquer momento pelo e-mail ${EMAIL_TOKEN}.`,
        ),
      ],
    },
    {
      title: "Cookies e rastreamento",
      paragraphs: [
        "Este site não usa cookies de rastreamento, pixels de anúncios nem ferramentas de análise de marketing. Se isso mudar, eles só serão ativados depois do seu consentimento e esta política será atualizada antes.",
        "O material gratuito usa o armazenamento da sessão do navegador (sessionStorage), que não é um cookie de rastreamento: guarda o nome e o WhatsApp só neste aparelho, para não pedir de novo se você baixar outra planilha, e é apagado quando a aba é fechada.",
      ],
    },
    {
      title: "Seus direitos",
      paragraphs: [
        "Pela Lei nº 13.709/2018 (LGPD), você pode pedir: confirmação de que tratamos seus dados, acesso, correção, exclusão, informações sobre com quem foram compartilhados e a retirada do consentimento, entre outros direitos.",
        withLegal(
          () =>
            `Para exercer qualquer um deles, escreva para ${EMAIL_TOKEN}. Você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).`,
        ),
      ],
    },
  ] satisfies PrivacySection[],
};
