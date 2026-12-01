import type { SiteContent, StudentVideo } from "./types.ts";

/*
 * Depoimentos em vídeo (seção "Resultados reais"), na ordem do carrossel. Para adicionar um:
 * 1. o .mp4 vai em public/videos/depoimentos/ (H.264 + AAC, com faststart);
 * 2. capa na mesma proporção e tamanho do vídeo (.webp/.jpg/.png); sem arte própria, o primeiro quadro não preto:
 *    ffmpeg -ss 1 -i nome.mp4 -frames:v 1 -c:v libwebp -quality 85 nome.webp
 * 3. `width`/`height` do vídeo (ffprobe), que definem a proporção do slide (vertical ou horizontal).
 * Os quatro atuais têm a fala legendada na própria imagem; um vídeo sem isso precisa de `captions: { src: ".vtt" }`.
 */
interface VideoEntry {
  file: string;
  name: string;
  cover: string;
  width: number;
  height: number;
}

const depoimento = ({ file, name, cover, width, height }: VideoEntry): StudentVideo => ({
  src: `/videos/depoimentos/${file}`,
  type: "video/mp4",
  width,
  height,
  poster: { src: `/videos/depoimentos/${cover}`, width, height, alt: "" },
  captions: { openCaptions: true },
  authorization: { writtenConsent: true, displayName: name },
});

const studentVideos: StudentVideo[] = [
  { file: "debora-e-daniela.mp4", name: "Débora e Daniela", cover: "debora-e-daniela.webp", width: 720, height: 1280 },
  { file: "marizia.mp4", name: "Marizia", cover: "marizia.webp", width: 720, height: 1280 },
  { file: "gleice.mp4", name: "Gleice", cover: "gleice.webp", width: 720, height: 1280 },
  { file: "fernanda.mp4", name: "Fernanda", cover: "fernanda.webp", width: 720, height: 1280 },
].map(depoimento);

/*
 * Conteúdo do Coach Khoury.
 * Fontes: identidade visual oficial (docs/identidade-visual/khoury.pdf) e briefing do cliente.
 * Textos de copy são propostas iniciais a validar com o Coach; não contêm números, resultados
 * ou promessas. O que faltar do cliente deve ser marcado com `pending(...)` (src/content/pending.ts).
 */
export const site: SiteContent = {
  locale: "pt-BR",

  brand: {
    name: "Coach Khoury",
    themeColor: "#000000",
    // Mesmo arquivo da abertura (logo com halteres vermelhos); proporção do viewBox: 15078 × 8089.
    logo: { src: "/brand/logo-coach-khoury-halteres-vermelhos.svg", width: 746, height: 400, alt: "Coach Khoury" },
    hashtags: ["TEAMKHOURY"],
    hashtagArt: {
      src: "/brand/team-khoury-hashtag.svg",
      width: 340,
      height: 148,
      alt: "#TEAMKHOURY",
    },
    social: [
      {
        network: "instagram",
        // Perfil informado pelo cliente em 2026-10-09 (substitui o @khoury_crossfit da peça de identidade).
        handle: "@coachkhourytreinador",
        url: "https://www.instagram.com/coachkhourytreinador/",
      },
    ],
  },

  seo: {
    url: "https://coachkhoury.com",
    title: "Coach Khoury | Personal trainer e programas de treino",
    description:
      "Treinamento para quem busca qualidade de vida, estética, saúde ou performance, com o Coach Khoury: treino particular personalizado ou programa de treino on-line.",
    // Ligado em 2026-11-06: sem placeholder visível (o conteúdo pendente da planilha não aparece na página).
    indexable: true,
  },

  contact: {
    // Único ponto do número oficial (DDI + DDD + número): todos os CTAs de contato e o configurador leem daqui.
    whatsapp: "5562981278294",
    messages: {
      personal:
        "Olá, Coach Khoury! Vim pelo site e quero saber sobre o acompanhamento de personal particular.",
      programs: "Olá, Coach Khoury! Vim pelo site e quero conhecer os programas de treino.",
      general: "Olá, Coach Khoury! Vim pelo site e gostaria de conversar.",
      tools: "Olá, Coach Khoury! Usei as ferramentas do site e quero conversar sobre meus próximos passos.",
    },
  },

  navigation: [
    { label: "Objetivos", href: "/#objetivos" },
    { label: "Método", href: "/#metodo" },
    { label: "Resultados", href: "/#resultados" },
    { label: "Orçamento", href: "/#orcamento" },
    { label: "Material gratuito", href: "/#material-gratuito" },
  ],

  headerCta: { label: "Falar com o Coach Khoury", intent: "general" },

  hero: {
    intro: {
      video: {
        src: "/videos/khoury-background.mp4",
        type: "video/mp4",
        // Frame do próprio vídeo (t = 3,9 s), extraído sem alterar o MP4.
        poster: { src: "/videos/khoury-background-poster.webp", width: 1280, height: 720, alt: "" },
      },
      logo: {
        // Camadas com cor e fill-rule próprios, sem clipPath nem classes (requisito do Safari: ver HeroIntro em types.ts).
        src: "/brand/logo-coach-khoury-halteres-vermelhos.svg",
        viewBox: "6468 -13654 15078 8089",
        fillRule: "evenodd",
        // Ordem de pintura do arquivo: letras embaixo, barra por cima. Este logo não tem contorno (outline).
        layers: [
          { role: "title", ids: ["letras-1"] },
          { role: "name", ids: ["letras-2"] },
          { role: "symbol", ids: ["barra-vermelho", "barra-contorno"] },
        ],
        glowId: "barra-vermelho",
      },
      labels: {
        scrollCue: "Role para entrar",
        pauseVideo: "Pausar vídeo de fundo",
        playVideo: "Reproduzir vídeo de fundo",
      },
    },
    eyebrow: "Coach Khoury",
    titleLines: ["QUEM É BOM EM DESCULPAS,", "NÃO É BOM EM MAIS NADA."],
    // Texto de apoio e citação pedidos pelo Coach em 2026-12-01.
    lead: "Treinamento para quem busca qualidade de vida, estética, saúde ou performance. Do treinamento particular personalizado ao programa de treino on-line estruturado pessoalmente.",
    quote:
      "Objetivo, certeiro e sem enrolação. Se você está nessa página é porque quer resultados. Então pare de arrumar desculpas e arrume um motivo!",
    primaryCta: { label: "VER RESULTADOS", href: "/#depoimentos" },
    secondaryCta: { label: "PLANOS E EXPERIÊNCIAS", href: "/#orcamento" },
    media: {
      kind: "video",
      src: "/media/khoury/video/khoury-training-web-8s.mp4",
      type: "video/mp4",
      width: 900,
      height: 1600,
      // Frame do próprio vídeo (t = 5,5 s), extraído sem alterar o MP4.
      poster: { src: "/media/khoury/video/khoury-training-web-8s-poster.webp", width: 900, height: 1600, alt: "" },
      labels: { pauseVideo: "Pausar vídeo", playVideo: "Reproduzir vídeo" },
    },
  },

  objectives: {
    id: "objetivos",
    eyebrow: "Objetivos",
    photo: {
      src: "/media/khoury/images/khoury-training-01.webp",
      width: 1600,
      height: 2400,
      alt: "",
      position: { mobile: "55% 18%", desktop: "55% 28%" },
    },
    // Sem título grande: "Objetivos" vira o h2 e o parágrafo do Coach (2026-12-01) assume o destaque.
    intro:
      "Meu objetivo com cada aluno é trazer o melhor do treinamento com o resultado esperado, tirando o aluno da dor e trazendo resultados satisfatórios e duradouros.",
    quote:
      "Não se engane! Não existe essa tal de MOTIVAÇÃO! Motivação vem de RESULTADOS, e resultados vêm de trabalho duro, esforço e persistência.",
    // Textos dos cards enviados pelo Coach em 2026-12-01.
    items: [
      {
        title: "Saúde",
        description:
          "Trabalhar no sentido de trazer os benefícios do treinamento para a vida cotidiana do aluno. Melhorar os indicadores de dor e metabólicos, assim como benefícios indiretos, como melhora do sono, da energia diária e da sua relação com o próprio corpo.",
      },
      {
        title: "Grupos especiais",
        // Texto do Coach dividido nos ";" originais, sem mudar as palavras, para o card não ficar desproporcional.
        description: [
          "Reabilitação ortopédica e cardíaca;",
          "treino adaptado para quem tem restrições cardíacas, com protocolos seguros e liberação médica;",
          "trabalho voltado para a segurança da gestante e do bebê nas diferentes fases da gravidez;",
          "melhora da qualidade de vida de idosos, com ganhos de autonomia e independência nas tarefas cotidianas, aumento da massa muscular e saúde vascular;",
          "e treino adaptado para quem está voltando às atividades depois de lesão ortopédica ou cirurgia, com segurança e sem colocar a saúde em risco.",
        ],
      },
      {
        title: "Estética",
        description:
          "Para você que deseja conquistar o tão sonhado “shape”. Treinos intensos, periodizados para seus objetivos pessoais, com tratamento exclusivo de nuances adaptativas.",
      },
    ],
  },

  method: {
    id: "metodo",
    eyebrow: "Método Khoury",
    // Musculação 03 (rosca com barra W, rosto no terço de cima). Também usada em Ferramentas, por pedido do cliente.
    photo: {
      src: "/media/khoury/images/khoury-musculacao-03.jpeg",
      width: 1066,
      height: 1600,
      alt: "",
      position: { mobile: "45% 14%", desktop: "45% 22%" },
    },
    title: "Como o trabalho é conduzido",
    intro: "Cinco etapas, da primeira conversa às aulas. Cada uma orienta a seguinte.",
    // Etapas fornecidas pelo cliente em 2026-10-09. A 03 deixa claro que não há diagnóstico médico.
    steps: [
      {
        title: "Questionário de anamnese",
        description:
          "Coleta de informações sobre histórico de saúde, rotina, objetivos, experiência com exercícios e possíveis limitações, para orientar o planejamento individualizado.",
      },
      {
        title: "Avaliação biomecânica",
        description:
          "Observação de movimentos, mobilidade e padrões de execução relevantes para orientar a escolha e a adaptação dos exercícios.",
      },
      {
        title: "Avaliação de dados médicos",
        description:
          "Análise das informações de saúde fornecidas pelo aluno e de eventuais orientações de profissionais de saúde, considerando cuidados e limitações importantes para o treinamento. Não substitui avaliação nem diagnóstico médico.",
      },
      {
        title: "Estruturação do programa",
        description:
          "Organização do treinamento de acordo com os objetivos, a experiência, a disponibilidade, a avaliação inicial e a progressão planejada.",
      },
      {
        title: "Aplicação das aulas",
        description:
          "Execução orientada dos exercícios, correção da técnica, acompanhamento da evolução e ajustes do programa conforme a resposta ao treinamento.",
      },
    ],
    stepLabels: {
      heading: "Etapas do método",
      step: "Etapa",
      of: "de",
      previous: "Etapa anterior",
      next: "Próxima etapa",
    },
    cta: { label: "Falar com o Coach Khoury", intent: "personal" },
  },

  socialProof: {
    id: "resultados",
    eyebrow: "Prova social",
    title: "Resultados reais, com autorização",
    intro: "Histórias reais de alunas, contadas por elas.",
    enabled: true,
    disclaimer: "Resultados variam de pessoa para pessoa e dependem de fatores individuais.",
    videos: studentVideos,
    videosId: "depoimentos",
  },

  plans: {
    // Âncora estável do item "Orçamento" do menu e do botão "Planos e experiências" do hero.
    id: "orcamento",
    eyebrow: "Orçamento",
    eyebrowPlacement: "below",
    // Musculação 01 (rosca no cabo, câmera baixa; rosto em ~25% da altura).
    photo: {
      src: "/media/khoury/images/khoury-musculacao-01.jpeg",
      width: 1066,
      height: 1600,
      alt: "",
      position: { mobile: "40% 22%", desktop: "40% 28%" },
    },
    title: "Planos e experiências",
    intro:
      "Você não está apenas escolhendo um plano, está escolhendo o seu futuro. Não trate seu corpo como promoção de final de ano: ele é um templo e necessita de cuidados o ano todo.",
    stages: ["Método", "Formato", "Treino", "Plano", "Resultado"],
    prompts: {
      method: "Escolha como você quer treinar.",
      service: "Como você quer ser acompanhado?",
      spreadsheetType: "Escolha seu treinamento",
      duration: "Escolha seu plano",
      format: "Como você quer treinar?",
      personalType: "Tipo de treino",
      frequency: "Frequência",
      location: "Onde você vai treinar?",
      groupSize: "Quantas pessoas?",
      result: "Sua experiência",
    },
    summaryLabels: {
      method: "Método",
      service: "Formato",
      spreadsheetType: "Treino",
      duration: "Plano",
      format: "Formato",
      personalType: "Treino",
      frequency: "Frequência",
      location: "Local",
      academy: "Academia",
      address: "Endereço",
      distance: "Distância estimada",
      groupSize: "Pessoas",
    },
    options: {
      method: [
        {
          id: "spreadsheets",
          eyebrow: "Método 01",
          label: "Planilhas",
          description: "Planilha geral ou planilha personalizada individual.",
        },
        {
          id: "personal",
          eyebrow: "Método 02",
          label: "Personal presencial",
          description: "Individual ou em small group. As planilhas estão incluídas.",
        },
      ],
      service: [
        { id: "general", label: "Planilha geral", description: "Uma estrutura organizada para sua rotina de treino." },
        {
          id: "custom",
          label: "Planilha personalizada individual",
          description: "Um programa estruturado individualmente para você.",
        },
      ],
      spreadsheetType: [
        { id: "strength", label: "Musculação" },
        { id: "cross", label: "Cross training" },
        { id: "hybrid", label: "Híbrida", description: "Musculação + cross training" },
      ],
      duration: [
        { id: "4m", service: "general", label: "4 meses" },
        { id: "8m", service: "general", label: "8 meses" },
        { id: "monthly", service: "custom", label: "Mensal" },
        { id: "quarterly", service: "custom", label: "Trimestral" },
        { id: "semiannual", service: "custom", label: "Semestral" },
      ],
      format: [
        { id: "individual", label: "Individual", description: "Atendimento exclusivo." },
        { id: "small-group", label: "Small group", description: "Até 4 pessoas, com desconto progressivo." },
      ],
      personalType: [
        { id: "strength", label: "Musculação" },
        { id: "cross", label: "Cross training" },
        { id: "hybrid", label: "Híbrido" },
      ],
      frequency: [
        { id: "2x", label: "2x por semana" },
        { id: "3x", label: "3x por semana" },
        { id: "4x", label: "4x por semana" },
      ],
      location: [
        { id: "box-khoury", label: "K30X CrossFit", description: "Box do Khoury", pricing: "base" },
        { id: "other", label: "Outro box / academia", pricing: "distance" },
      ],
      groupSize: [
        { id: "1", label: "01", people: 1, discountPercent: 0 },
        { id: "2", label: "02", people: 2, discountPercent: 20 },
        { id: "3", label: "03", people: 3, discountPercent: 25 },
        { id: "4", label: "04", people: 4, discountPercent: 30 },
      ],
    },
    // Tabela comercial fornecida pelo cliente (valores em reais). A modalidade não altera o preço.
    pricing: {
      spreadsheets: {
        "4m": { amount: 99, perMonth: false },
        "8m": { amount: 129, perMonth: false },
        monthly: { amount: 300, perMonth: true },
        quarterly: { amount: 275, perMonth: true },
        semiannual: { amount: 250, perMonth: true },
      },
      personal: {
        "box-khoury": { "2x": 720, "3x": 1240, "4x": 1620 },
        other: { "2x": 900, "3x": 1400, "4x": 1850 },
      },
      // Outro box/academia (distância de carro até a K30X, 1 casa decimal): até 5 km sem acréscimo; depois, +R$ 100
      // a cada 5 km iniciados, até 25 km. Acima de 25 km: ÚNICO lugar para mudar a regra (`aboveMax`).
      // `automatic: false` (decisão do cliente em 2026-11-06): sem cálculo de distância no site; o valor-base aparece
      // e o Coach calcula o adicional pelo WhatsApp. Para ligar no futuro, ver docs/localizacao.md.
      distance: { automatic: false, freeUpToKm: 5, stepKm: 5, stepAmount: 100, maxKm: 25, aboveMax: "consult" },
    },
    location: {
      // Ponto de partida oficial de toda distância (fornecido pelo cliente; não geocodificar).
      origin: {
        name: "K30X CrossFit",
        address: "Av. Madrid, quadra 75 - lote 06 - St. Faiçalville, Goiânia - GO, 74350-730",
        latitude: -16.7481242,
        longitude: -49.3194995,
      },
      originTagline: "Box do Khoury",
      originDistance: "Local do Khoury",
      originDistanceLabel: "Distância",
      originAliases: ["K30X"],
      // Atendimento presencial fora da K30X: só nestas cidades (base de academias gerada por `npm run academias`).
      serviceArea: { cities: ["Goiânia", "Aparecida de Goiânia", "Senador Canedo", "Trindade"], state: "GO" },
      labels: {
        eyebrow: "Personal presencial / Localização",
        title: "Onde vamos treinar?",
        text: "Seu treino. Seu local. Seu investimento.",
        nameLabel: "Digite o nome do box ou academia",
        namePlaceholder: "Ex.: Smart Fit, K30X, Bluefit...",
        nameError: "Digite o nome do box ou academia (pelo menos 3 letras).",
        search: "Buscar academia",
        searching: "Buscando academias…",
        resultsMany: "Escolha a unidade certa",
        resultSingle: "Encontramos este local",
        select: "Selecionar",
        notFoundTitle: "Não encontramos esse local",
        notFound: "Ela pode não estar na lista do site. Informe abaixo para seguir com o orçamento.",
        searchError: "Não conseguimos carregar a lista de academias agora. Informe a sua abaixo para seguir com o orçamento.",
        notListed: "Não encontrei minha academia",
        notListedText: "Sem problema: informe a academia. O adicional de deslocamento é calculado pelo Coach Khoury.",
        academyLabel: "Nome da academia onde você quer treinar",
        academyError: "Informe o nome da academia (pelo menos 3 letras).",
        areaLabel: "Bairro / cidade",
        areaHint: "Opcional. Ex.: Setor Bueno, Goiânia.",
        backToSearch: "Voltar para a busca",
        // "{origem}" é trocado pelo nome da origem (location.origin.name).
        originMatch: "A {origem} é o box do Khoury: escolha essa opção, sem acréscimo de deslocamento.",
        originMatchAction: "Treinar na {origem}",
        attribution: "© OpenStreetMap contributors",
        attributionUrl: "https://www.openstreetmap.org/copyright",
        routingAttribution: "Distâncias: openrouteservice",
        routingAttributionUrl: "https://openrouteservice.org/",
        privacyNotice:
          "A busca é feita no seu aparelho, numa lista de academias do próprio site: nada do que você digita é enviado.",
        chosen: "Academia escolhida",
        origin: "Origem",
        destination: "Destino",
        defined: "Local definido",
        distanceLabel: "Distância de carro",
        distanceCaption: "{km} de carro a partir do K30X.",
        lineCaption: "Linha ilustrativa · a distância considera o trajeto de carro",
        surcharge: "de deslocamento",
        noSurcharge: "Sem acréscimo de deslocamento",
        seeResult: "Continuar",
        change: "Alterar local",
      },
    },
    labels: {
      progress: "Etapas da sua experiência",
      completed: "concluída, voltar para esta etapa",
      back: "Alterar escolha",
      continue: "Continuar",
      soFar: "Até aqui",
      person: "pessoa",
      people: "pessoas",
      discountOff: "OFF",
      discountWord: "de desconto",
      noDiscount: "Sem desconto",
      perMonth: "/mês",
      fromPrice: "a partir de",
      plusDistance: "+ deslocamento",
      investment: "Investimento",
      individualBase: "Valor individual base",
      gross: "Valor bruto",
      groupDiscount: "Desconto do grupo",
      groupTotal: "Valor final do grupo",
      perPerson: "Valor por pessoa",
      pricePending: "Sob consulta",
      groupPending:
        "O valor do grupo é calculado pelo Coach no WhatsApp; o desconto da quantidade de pessoas continua valendo.",
      edit: "Editar experiência",
      startPersonal: "Quero começar",
      startSpreadsheet: "Quero esse plano",
    },
    baseQuote: {
      greeting: "Olá, Coach Khoury! Fiz a simulação no site e quero um orçamento.",
      labels: {
        plan: "Plano",
        training: "Treino",
        modality: "Modalidade",
        frequency: "Frequência semanal",
        academy: "Academia",
        basePrice: "Valor-base",
      },
      individual: "Individual",
      group: "Em grupo, com {n}",
      basePriceIndividual: "{valor} (sem o adicional de deslocamento)",
      basePriceGroup: "{total} para o grupo, {porPessoa} por pessoa (sem o adicional de deslocamento)",
      closing: "Pode calcular o adicional de deslocamento para essa academia?",
      priceLabel: "Valor-base",
      surchargeNote: "+ adicional de deslocamento, calculado pelo Coach Khoury conforme a distância",
      cta: "Finalizar orçamento no WhatsApp",
      previewTitle: "Mensagem que vai para o WhatsApp",
      table: {
        title: "Adicional de deslocamento",
        free: "Até {free} km: {zero}",
        step: "+{amount} a cada {step} km, até {max} km",
        above: "Acima de {max} km: sob consulta",
      },
      summaryDistance: "Calculada pelo Coach",
      notListedSubmit: "Continuar com esta academia",
    },
    consult: {
      greeting: "Olá, Coach Khoury! Fiz a simulação no site e quero um orçamento.",
      labels: {
        plan: "Plano",
        modality: "Modalidade",
        training: "Treino",
        frequency: "Frequência",
        academy: "Academia",
        distance: "Distância",
      },
      groupPeople: "com {n}",
      distanceValue: "{km} de carro a partir do K30X",
      closing: {
        "not-listed": "Minha academia não está na lista do site, pode calcular o valor para mim?",
        "no-distance": "A distância até a minha academia ainda não foi calculada no site, pode calcular o valor para mim?",
        "above-max": "A academia fica a mais de {max} km do K30X, pode calcular o valor para mim?",
      },
      price: "Valor sob consulta",
      priceNote: "O Coach Khoury calcula o valor com você pelo WhatsApp, com as mesmas regras de preço e de desconto do grupo.",
      cta: "Calcular com o Coach Khoury no WhatsApp",
      previewTitle: "Mensagem que vai para o WhatsApp",
    },
    message: {
      greeting: "Olá, Khoury! Quero começar meu acompanhamento.",
      heading: "MINHA EXPERIÊNCIA",
      closing: "Gostaria de saber mais detalhes e finalizar meu atendimento.",
      labels: {
        method: "Método",
        format: "Formato",
        training: "Treino",
        plan: "Plano",
        frequency: "Frequência",
        location: "Local",
        academy: "Academia",
        address: "Endereço",
        distance: "Distância estimada",
        straightLine: "linha reta",
        people: "Pessoas",
        discount: "Desconto",
        investment: "Investimento",
        individualBase: "Valor individual base",
        groupTotal: "Valor do grupo",
        perPerson: "Valor por pessoa",
      },
    },
  },

  tools: {
    id: "ferramentas",
    eyebrow: "Ferramentas",
    title: "Descubra seu ponto de partida",
    intro: "Três ferramentas interativas para entender melhor seu corpo e conhecer seus próximos passos.",
    disclaimer:
      "Ferramentas com finalidade educacional. Os resultados são estimativas e não substituem avaliação de médico, nutricionista ou profissional de educação física.",
    // Díptico entre o cabeçalho e as ferramentas: puxada alta de costas (principal) + rosca com barra W (detalhe).
    photos: {
      main: {
        src: "/media/khoury/images/khoury-musculacao-02.jpeg",
        width: 1066,
        height: 1600,
        alt: "",
        position: { mobile: "50% 30%", desktop: "50% 40%" },
      },
      detail: {
        src: "/media/khoury/images/khoury-musculacao-03.jpeg",
        width: 1066,
        height: 1600,
        alt: "",
        position: { mobile: "45% 12%", desktop: "45% 16%" },
      },
    },
    // A mensagem do WhatsApp (contact.messages.tools) não leva nenhum dado digitado nas ferramentas.
    cta: { label: "Conversar com o Coach Khoury", intent: "tools" },
  },

  leadMagnet: {
    id: "material-gratuito",
    eyebrow: "Material gratuito",
    title: "15 dias para sair da indecisão",
    intro:
      "Quatro planilhas gratuitas, de Musculação e de Cross Training, nas versões feminina e masculina. Escolha a sua e dê o primeiro passo para construir sua rotina.",
    enabled: true,
    // "15 dias": nome do material confirmado pelo cliente em 2026-11-27 (os PDFs mostram "Semana 1" e "Semana 2").
    offerName: "Planilhas de treino de 15 dias",
    // Resumo do conteúdo real dos 4 PDFs (public/downloads/planilhas/), lidos em 2026-11-27.
    bullets: [
      "Duas semanas de treino organizadas dia a dia, com séries, repetições e tempos.",
      "Musculação: máquinas, cabos, barra e halteres, com exercícios combinados em sequência e trabalho de abdômen e core.",
      "Cross Training: força e levantamento olímpico com cargas em percentual, mais treinos nos formatos AMRAP, EMOM e For Time.",
      "Trazem movimentos técnicos e cargas de referência: ajuste tudo ao seu nível antes de começar e, na dúvida, fale com o Coach.",
    ],
    // Arquivos e disponibilidade: src/config/planilha.ts. Ver docs/COMO-INSERIR-PLANILHA.md.
    downloads: {
      unlock: {
        text: "Informe seu nome e WhatsApp para liberar as quatro planilhas.",
        nameLabel: "Nome",
        whatsappLabel: "WhatsApp",
        whatsappHint: "Com DDD, ex.: (62) 99999-8888.",
        submitLabel: "Liberar minhas planilhas",
        notice:
          "Seus dados não são enviados ao site: ficam só neste navegador, para liberar os downloads e montar a mensagem para o Coach, que você decide se envia.",
      },
      unlockedTitle: "Planilhas liberadas, {nome}.",
      unlockedText: "Escolha a versão e baixe quantas quiser.",
      changeData: "Não é você? Alterar dados",
      audienceLabel: "Versão",
      audiences: {
        feminino: { label: "Feminino", adjective: "Feminina" },
        masculino: { label: "Masculino", adjective: "Masculina" },
      },
      modalities: {
        musculacao: { label: "Musculação", description: "Máquinas, cabos, barra e halteres, com abdômen e core." },
        "cross-training": { label: "Cross Training", description: "Força, levantamento olímpico e treinos AMRAP, EMOM e For Time." },
      },
      duration: "15 dias",
      downloadLabel: "Baixar planilha",
      downloadedLabel: "Baixada",
      startedTitle: "Download iniciado: {planilha}.",
      startedText: "Avise o Coach que você vai começar. A mensagem já vai pronta, é só enviar.",
      notifyLabel: "Avisar o Coach no WhatsApp",
      message:
        "Olá, Coach Khoury! Aqui é {nome}. Fiz o download da sua planilha de 15 dias de {planilha}, vou iniciar e qualquer dúvida te chamo aqui!",
      phoneLine: "Meu WhatsApp: {whatsapp}",
      retryText: "O download não começou?",
      retryLabel: "Baixar de novo",
    },
    comingSoon: {
      eyebrow: "Em breve",
      text: "A planilha está sendo finalizada. Deixe seu nome e WhatsApp para receber primeiro, assim que ela sair.",
      nameLabel: "Nome",
      whatsappLabel: "WhatsApp",
      whatsappHint: "Com DDD, ex.: (62) 99999-8888.",
      submitLabel: "Quero receber primeiro",
      notice:
        "Seus dados não são enviados ao site: eles só entram na mensagem que abre no seu WhatsApp, e você decide se envia.",
      message: "Olá! Quero receber a planilha gratuita assim que sair. Meu nome é {nome}",
      phoneLine: "Meu WhatsApp: {whatsapp}",
      opened: "Abrimos o WhatsApp com a sua mensagem. É só tocar em enviar.",
    },
  },

  finalCta: {
    id: "contato",
    photo: {
      src: "/media/khoury/images/khoury-coach.webp",
      width: 1600,
      height: 2400,
      alt: "",
      position: { mobile: "40% 22%", desktop: "42% 30%" },
    },
    // Título e texto do Coach, pedidos em 2026-12-01 (o título é escrito em caixa alta, como o slogan do hero).
    titleLines: [
      ["SEU CORPO NÃO É UMA MÁQUINA:"],
      ["#MÁQUINA: USE-A E PERCA-A"],
      ["#CORPO HUMANO: USE-O ", { em: "OU" }, " PERCA-O"],
    ],
    text: "Seu corpo não foi feito para ficar parado! A melhor hora para começar a atividade física é agora! Não adie o inadiável. Cada dia que você dá uma desculpa para a sua saúde é um dia a menos de qualidade de vida. Não deixe pra se arrepender depois, faça uma escolha melhor por você e pelos seus entes que te amam!",
    cta: { label: "Falar com o Coach Khoury", intent: "general" },
  },

  legal: {
    // Informados pelo cliente em 2026-11-06 (grafia oficial do nome, com dois L). Sem CPF/CNPJ no site, a pedido dele.
    controllerName: "Danillo Khoury Freitas",
    // Registro informado pelo cliente em 2026-10-09.
    professionalRegistry: "002265-G/GO",
    privacyEmail: "khoury.personal@gmail.com",
    healthNotice:
      "Antes de iniciar qualquer programa de exercícios, procure avaliação médica. O conteúdo deste site é informativo e não substitui a orientação de médico ou nutricionista.",
  },

  notFound: {
    eyebrow: "Erro 404",
    title: "Página não encontrada",
    text: "O endereço que você abriu não existe ou mudou de lugar.",
    cta: "Voltar ao início",
  },
};
