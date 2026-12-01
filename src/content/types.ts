import type { MaybePending } from "./pending.ts";

/*
 * Modelo de conteúdo do template. Não contém nada de uma marca específica:
 * cada cliente fornece um objeto `SiteContent` (ex.: `src/content/site.ts`).
 */

export interface ImageAsset {
  src: string;
  width: number;
  height: number;
  /** Texto alternativo; string vazia para imagem decorativa. */
  alt: string;
}

/** Vídeo decorativo (mudo, em loop, sem controles nativos); `width`/`height` do arquivo definem a proporção do quadro. */
export interface DecorativeVideoAsset {
  src: string;
  type: string;
  width: number;
  height: number;
  /** Cobre o carregamento, a economia de dados e o movimento reduzido. */
  poster: ImageAsset;
}

/** Rótulos do botão de pausa, exigido para movimento em loop por mais de 5 s (WCAG 2.2.2). */
export interface VideoControlLabels {
  pauseVideo: string;
  playVideo: string;
}

/**
 * Foto editorial de fundo de uma seção. As posições (valores de `object-position`, ex.: "55% 20%")
 * mantêm rosto e corpo no quadro, que tem recorte diferente no celular e do desktop em diante.
 */
export interface SectionPhoto extends ImageAsset {
  position: { mobile: string; desktop: string };
}

export interface SocialLink {
  network: "instagram" | "youtube" | "tiktok" | "facebook" | "linkedin" | "outro";
  handle: string;
  url: string;
}

export interface BrandIdentity {
  name: string;
  /** Cor da barra do navegador no celular; igual ao fundo do cabeçalho. */
  themeColor: string;
  logo: ImageAsset;
  /** Hashtags oficiais, sem o "#". */
  hashtags: string[];
  /** Arte oficial da hashtag principal, quando existir. */
  hashtagArt?: ImageAsset;
  social: SocialLink[];
}

/** Destinos de contato. O número de WhatsApp é só dígitos, com DDI e DDD (ex.: 5511999999999). */
export interface ContactContent {
  whatsapp: MaybePending<string>;
  /** Mensagens pré-preenchidas por intenção, usadas no link do WhatsApp. */
  messages: Record<CtaIntent, string>;
}

/** `tools`: CTA do resultado das ferramentas (a mensagem não leva nenhum dado digitado na ferramenta). */
export type CtaIntent = "personal" | "programs" | "general" | "tools";

/**
 * Um CTA ou abre o WhatsApp com a mensagem da intenção (`intent`) ou leva a uma âncora/rota (`href`).
 * Sem WhatsApp configurado, os CTAs de intenção levam à seção de contato (ver `resolveCta` em lib/cta.ts).
 */
export type Cta = { label: string; intent: CtaIntent } | { label: string; href: string };

export interface NavItem {
  label: string;
  href: string;
}

export interface SeoContent {
  /** Domínio público, sem barra no final (canonical, Open Graph, sitemap, robots). NEXT_PUBLIC_SITE_URL substitui. */
  url: string;
  title: string;
  description: string;
  /** Enquanto houver conteúdo pendente, manter `false`: gera noindex e bloqueia o robots. */
  indexable: boolean;
}

/**
 * Mídia do hero. `image` e `video` estão implementados. As técnicas de scroll (MP4 controlado
 * por scroll, sequência de frames) entram como novos `kind` — ver `docs/arquitetura.md`.
 */
export type HeroMedia =
  | ({ kind: "image" } & ImageAsset)
  | ({ kind: "video"; labels: VideoControlLabels } & DecorativeVideoAsset);

/**
 * Abertura cinematográfica do hero: vídeo atmosférico de fundo e o logo montado camada a camada
 * conforme o scroll. Opcional; sem ela o hero abre direto no título.
 */
/**
 * Papel de cada camada na montagem do logo (hero-intro-motion.ts):
 * symbol (barra) → name (palavra de baixo) → title (palavra de cima) → outline (contorno, opcional).
 */
export type HeroIntroLayerRole = "symbol" | "name" | "title" | "outline";

export interface HeroIntro {
  /** Vídeo decorativo, mudo, em loop (também no celular); o pôster cobre o carregamento e o movimento reduzido. */
  video: { src: string; type: string; poster: ImageAsset };
  logo: {
    /**
     * SVG com uma camada por elemento, referenciadas por id (via `<use>` externo). O arquivo precisa ser autossuficiente:
     * cores e `fill-rule` como atributos de cada camada, sem `<style>`/classes e sem `clip-path="url(#…)"`. O Safari
     * (WebKit) não aplica estilos nem recortes do documento externo num `<use>`: letras sumiam e a barra virava uma faixa.
     */
    src: string;
    /** viewBox no sistema de coordenadas dos paths (já descontado o transform do grupo, se houver). */
    viewBox: string;
    /**
     * Regra de preenchimento declarada no <svg> raiz do arquivo. Estilos herdados do raiz não atravessam o
     * `<use>`; sem repetir aqui, contornos com furos viram silhuetas sólidas. Padrão do SVG: "nonzero".
     */
    fillRule?: "nonzero" | "evenodd";
    /**
     * Camadas na ordem de pintura do arquivo. Cada uma reúne um ou mais ids que se movem juntos, como uma
     * peça só (ex.: preenchimento e contorno da barra). Papel ausente = etapa sem efeito, mesmo timing.
     */
    layers: { role: HeroIntroLayerRole; ids: string[] }[];
    /** Id da forma usada no brilho breve ao fim da montagem (ex.: preenchimento vermelho das anilhas). Opcional. */
    glowId?: string;
  };
  labels: { scrollCue: string; pauseVideo: string; playVideo: string };
}

export interface HeroContent {
  intro?: HeroIntro;
  eyebrow: string;
  /** Cada item vira uma linha do título, animada em sequência. */
  titleLines: string[];
  lead: string;
  /** Frase do Coach logo abaixo do texto de apoio, em estilo de citação (Quote.tsx). Opcional. */
  quote?: string;
  primaryCta: Cta;
  secondaryCta: Cta;
  media: MaybePending<HeroMedia>;
}

/**
 * Destaque em vídeo logo depois do hero: só mídia, sem texto na tela. Opcional; sem ele a seção não existe.
 * Vídeo decorativo, mudo, em loop; o pôster cobre o carregamento, a economia de dados e o movimento reduzido.
 */
export interface ShowcaseContent {
  /** Nome acessível da seção (não aparece na tela): descreve o que o vídeo mostra, sem slogan. */
  label: string;
  video: DecorativeVideoAsset;
  labels: VideoControlLabels;
}

export interface SectionIntro {
  /** Id da âncora da seção (sem "#"). */
  id: string;
  eyebrow: string;
  title: string;
  intro?: string;
  /** Frase do Coach abaixo do texto de abertura, em estilo de citação (Quote.tsx). Opcional. */
  quote?: string;
  /** "below": o rótulo (eyebrow) aparece logo abaixo do título, e não acima. Padrão: "above". */
  eyebrowPlacement?: "above" | "below";
}

export interface ObjectiveItem {
  title: string;
  /** Uma lista vira lista com marcadores (texto longo, como o de Grupos especiais). */
  description: string | string[];
}

/** Sem `title`, o próprio rótulo (eyebrow) vira o h2 da seção e o texto de abertura assume o destaque. */
export interface ObjectivesContent extends Omit<SectionIntro, "title"> {
  title?: string;
  items: ObjectiveItem[];
  photo?: SectionPhoto;
}

export interface MethodStep {
  title: string;
  description: string;
}

export interface MethodContent extends SectionIntro {
  /** Etapas exibidas uma por vez, em abas numeradas (MethodSteps.tsx). */
  steps: MaybePending<MethodStep[]>;
  stepLabels: {
    /** Título visível da lista e nome acessível das abas. */
    heading: string;
    /** "Etapa" e "de" em "Etapa 02 de 05". */
    step: string;
    of: string;
    previous: string;
    next: string;
  };
  cta: Cta;
  photo?: SectionPhoto;
}

/*
 * Prova social: todo item exige autorização registrada. Sem material real e autorizado,
 * a lista fica pendente (ou a seção é desativada com `enabled: false`).
 */
export interface UsageAuthorization {
  /** Autorização de uso de imagem/depoimento por escrito, guardada fora do repositório. */
  writtenConsent: true;
  /** Como a pessoa autorizou ser identificada. */
  displayName: string;
}

export interface StudentVideo {
  src: string;
  /** Tipo MIME do arquivo (ex.: "video/mp4"). */
  type: string;
  /** Dimensões do arquivo: definem a proporção (9:16, 16:9…) do slide. */
  width: number;
  height: number;
  /** Capa: imagem de mesmo nome do vídeo ou, sem ela, o primeiro quadro não preto, na mesma proporção. */
  poster: ImageAsset;
  /**
   * Legenda obrigatória quando há fala: arquivo .vtt, ou `openCaptions` quando já está gravada na imagem.
   * Sem fala, declarar explicitamente.
   */
  captions: { src: string } | { openCaptions: true } | { noSpeech: true };
  authorization: UsageAuthorization;
}

export interface SocialProofContent extends SectionIntro {
  enabled: boolean;
  disclaimer: string;
  /** Vitrine de depoimentos em vídeo; cada vídeo já traz o relato e o antes e depois da aluna. */
  videos: MaybePending<StudentVideo[]>;
  /** Âncora da vitrine (ex.: botão "Ver resultados" do hero leva direto aos vídeos). */
  videosId: string;
}

/*
 * Planos e valores: configurador em etapas (ver lib/plan-builder.ts).
 * Os ids são estáveis e servem de chave nas tabelas de preço; os textos ficam nas opções.
 */
export type PlanMethodId = "spreadsheets" | "personal";
export type SpreadsheetServiceId = "general" | "custom";
export type TrainingTypeId = "strength" | "cross" | "hybrid";
/** Planos das planilhas: a geral tem 4 e 8 meses; a personalizada, mensal/trimestral/semestral. */
export type DurationId = "4m" | "8m" | "monthly" | "quarterly" | "semiannual";
export type PersonalFormatId = "individual" | "small-group";
export type GroupSizeId = "1" | "2" | "3" | "4";
export type FrequencyId = "2x" | "3x" | "4x";
/** `box-khoury` é a K30X CrossFit, o box do Khoury (id interno estável). */
export type LocationId = "box-khoury" | "other";

export interface PlanOption<Id extends string> {
  id: Id;
  label: string;
  description?: string;
}

export interface PlanMethodOption extends PlanOption<PlanMethodId> {
  eyebrow: string;
}

/** Cada plano pertence a um tipo de planilha; só os do tipo escolhido aparecem. */
export interface DurationOption extends PlanOption<DurationId> {
  service: SpreadsheetServiceId;
}

export interface GroupSizeOption extends PlanOption<GroupSizeId> {
  people: number;
  /** Desconto do small group, em %. */
  discountPercent: number;
}

export interface LocationOption extends PlanOption<LocationId> {
  /** `base`: sem cobrança de deslocamento (K30X). `distance`: tabela externa + acréscimo por distância. */
  pricing: "base" | "distance";
}

/** Uma lista de opções por pergunta; a chave é o id da pergunta. */
export interface PlanOptions {
  method: PlanMethodOption[];
  service: PlanOption<SpreadsheetServiceId>[];
  spreadsheetType: PlanOption<TrainingTypeId>[];
  duration: DurationOption[];
  format: PlanOption<PersonalFormatId>[];
  groupSize: GroupSizeOption[];
  frequency: PlanOption<FrequencyId>[];
  personalType: PlanOption<TrainingTypeId>[];
  location: LocationOption[];
}

export type PlanStepId = keyof PlanOptions;

export interface SpreadsheetPrice {
  amount: number;
  /** `true`: valor mensal ("/mês"); `false`: valor do plano inteiro. */
  perMonth: boolean;
}

/**
 * Acréscimo por deslocamento (outro box/academia), sobre a distância estimada arredondada a 0,1 km:
 * até `freeUpToKm`, nada; acima, `stepAmount` a cada `stepKm` iniciados — `ceil((d − livre) / passo) × valor`.
 */
export interface DistanceSurchargeRule {
  /**
   * Cálculo automático do adicional pela distância de carro (base de academias com distância pré-calculada,
   * docs/localizacao.md). `false` (hoje): o site mostra o valor-base e o Coach calcula o adicional pelo WhatsApp;
   * a tabela abaixo só é exibida como referência. A K30X nunca tem adicional.
   */
  automatic: boolean;
  freeUpToKm: number;
  stepKm: number;
  stepAmount: number;
  /** Última distância com preço automático (km, 1 casa decimal). */
  maxKm: number;
  /** Acima de `maxKm`: "consult" = valor sob consulta (WhatsApp); "continue" = segue a mesma progressão. */
  aboveMax: "consult" | "continue";
}

/**
 * Tabela comercial (valores em reais), fornecida pelo cliente. A modalidade de treino não altera o preço.
 * Ordem do personal: frequência → local (tabela) → acréscimo de distância → pessoas → desconto do grupo.
 */
export interface PlanPricing {
  spreadsheets: Record<DurationId, SpreadsheetPrice>;
  /** Valor mensal do personal individual por local e frequência (antes do acréscimo de distância). */
  personal: Record<LocationId, Record<FrequencyId, number>>;
  distance: DistanceSurchargeRule;
}

/** Ponto de partida do Coach para o cálculo da distância (dado público, não é segredo). */
export interface PlanOrigin {
  /** Exibido como origem na cena do configurador. */
  name: string;
  /** Exibido quando a K30X é o local escolhido. */
  address: string;
  latitude: number;
  longitude: number;
}

/** Textos da subtela de localização (Personal presencial → Outro box / academia). */
export interface PlanLocationLabels {
  eyebrow: string;
  title: string;
  text: string;
  /** Campo principal: só o nome do box/academia (o endereço é resultado, não entrada). */
  nameLabel: string;
  namePlaceholder: string;
  nameError: string;
  search: string;
  searching: string;
  /** Cabeçalho da lista quando há várias unidades / quando há um único local. */
  resultsMany: string;
  resultSingle: string;
  /** Ação de cada resultado. */
  select: string;
  notFoundTitle: string;
  notFound: string;
  searchError: string;
  /**
   * "Não encontrei minha academia": nome (obrigatório) + bairro/cidade (opcional) entram na mensagem do WhatsApp;
   * o cálculo é feito pelo Coach. Nada é enviado a serviço de mapa.
   */
  notListed: string;
  notListedText: string;
  academyLabel: string;
  academyError: string;
  areaLabel: string;
  areaHint: string;
  /** Fecha o formulário e volta à busca pelo nome. */
  backToSearch: string;
  /** Quando o nome digitado é a própria origem (K30X): ela é a opção "box do Khoury", sem deslocamento. */
  originMatch: string;
  originMatchAction: string;
  /** Atribuições exigidas: dados do OpenStreetMap (ODbL) e distâncias do openrouteservice. */
  attribution: string;
  attributionUrl: string;
  routingAttribution: string;
  routingAttributionUrl: string;
  privacyNotice: string;
  /** Título do local já escolhido, ao voltar para a tela (cálculo automático desligado). */
  chosen: string;
  origin: string;
  destination: string;
  defined: string;
  distanceLabel: string;
  /** "{km}" = distância já formatada ("≈ 12,3 km"). */
  distanceCaption: string;
  /** Legenda da linha na cena: ilustrativa, a distância é a do trajeto de carro. */
  lineCaption: string;
  surcharge: string;
  noSurcharge: string;
  seeResult: string;
  change: string;
}

export interface ServiceArea {
  cities: string[];
  /** Sigla da UF ("GO"). */
  state: string;
}


export interface PlansContent extends SectionIntro {
  photo?: SectionPhoto;
  /** Rótulos das 5 etapas da barra de progresso: método, formato, treino, plano, resultado. */
  stages: [string, string, string, string, string];
  /** Pergunta exibida no topo de cada tela do configurador. */
  prompts: Record<PlanStepId | "result", string>;
  /** Rótulos das linhas do resumo final. */
  summaryLabels: Record<PlanStepId | "academy" | "address" | "distance", string>;
  options: PlanOptions;
  pricing: PlanPricing;
  location: {
    /** Origem de toda distância (K30X CrossFit). Pendente num template novo. */
    origin: MaybePending<PlanOrigin>;
    /** Texto curto da K30X como local ("Box do Khoury"). */
    originTagline: string;
    /** Distância exibida quando o local é a K30X ("Local do Khoury"), com o seu rótulo. */
    originDistance: string;
    originDistanceLabel: string;
    /** Nomes que identificam a origem numa busca de "Outro box" (ex.: "K30X"); vazio desliga o atalho. */
    originAliases: string[];
    /**
     * Cidades atendidas: o script `npm run academias` monta a base só com academias delas. O preço depende apenas
     * da distância de carro até a origem. Cadastro manual: src/data/academias-manuais.json.
     */
    serviceArea: ServiceArea;
    labels: PlanLocationLabels;
  };
  labels: {
    progress: string;
    /** Lido por leitores de tela junto das etapas já respondidas, que também servem de atalho. */
    completed: string;
    back: string;
    continue: string;
    soFar: string;
    person: string;
    people: string;
    discountOff: string;
    /** "de desconto", no anúncio do small group para leitores de tela. */
    discountWord: string;
    noDiscount: string;
    perMonth: string;
    fromPrice: string;
    plusDistance: string;
    investment: string;
    individualBase: string;
    gross: string;
    groupDiscount: string;
    groupTotal: string;
    perPerson: string;
    /** Local a confirmar: valor exibido no lugar do preço e explicação. */
    pricePending: string;
    groupPending: string;
    edit: string;
    startPersonal: string;
    startSpreadsheet: string;
  };
  /**
   * Outra academia com cálculo automático DESLIGADO (`pricing.distance.automatic: false`): o resultado mostra o
   * valor-base, a nota do adicional e a tabela; a mensagem é montada por `buildBaseQuoteMessage`.
   */
  baseQuote: {
    greeting: string;
    labels: { plan: string; training: string; modality: string; frequency: string; academy: string; basePrice: string };
    individual: string;
    /** "{n}" = "3 pessoas". */
    group: string;
    /** "{valor}" = valor-base mensal ("R$ 1.400/mês"). */
    basePriceIndividual: string;
    /** "{total}" e "{porPessoa}" = valores do grupo sobre o valor-base. */
    basePriceGroup: string;
    closing: string;
    priceLabel: string;
    surchargeNote: string;
    cta: string;
    previewTitle: string;
    /** Tabela de referência: "{free}", "{step}", "{amount}", "{max}" vêm de `pricing.distance`. */
    table: { title: string; free: string; step: string; above: string };
    /** Linha "Distância" do resumo. */
    summaryDistance: string;
    /** Botão do formulário "Não encontrei minha academia". */
    notListedSubmit: string;
  };
  /**
   * Valor sob consulta, só com cálculo automático LIGADO (academia fora da lista, sem distância ou acima de
   * `pricing.distance.maxKm`): mensagem do WhatsApp montada por `buildConsultMessage` (lib/plan-builder.ts).
   */
  consult: {
    greeting: string;
    labels: { plan: string; modality: string; training: string; frequency: string; academy: string; distance: string };
    /** "{n}" = "3 pessoas" / "1 pessoa" (small group, só quando a quantidade já foi escolhida). */
    groupPeople: string;
    /** "{km}" = distância formatada ("≈ 27,3 km"). */
    distanceValue: string;
    /** Última frase, por motivo; "{max}" = limite da tabela em km. */
    closing: Record<"not-listed" | "no-distance" | "above-max", string>;
    price: string;
    priceNote: string;
    cta: string;
    previewTitle: string;
  };
  /** Mensagem do WhatsApp enviada pelo CTA final (montada por `buildPlanMessage`, lib/plan-builder.ts). */
  message: {
    greeting: string;
    heading: string;
    closing: string;
    /** Rótulos das linhas "Rótulo: valor"; só entram as linhas que se aplicam ao caminho escolhido. */
    labels: {
      method: string;
      format: string;
      training: string;
      plan: string;
      frequency: string;
      location: string;
      academy: string;
      address: string;
      distance: string;
      /** Qualificador da distância Haversine na mensagem ("linha reta"). */
      straightLine: string;
      people: string;
      discount: string;
      investment: string;
      individualBase: string;
      groupTotal: string;
      perPerson: string;
    };
  };
}

/**
 * Ferramentas interativas (IMC, gordura estimada, gasto energético). Os textos das ferramentas, sem marca, ficam em
 * `content/calculators.ts`; aqui ficam o cabeçalho da seção, as fotos e o CTA do resultado.
 */
export interface ToolsContent extends SectionIntro {
  disclaimer: string;
  /** Duas fotos entre o cabeçalho e as ferramentas: uma principal e uma de detalhe, menor. Opcional. */
  photos?: { main: SectionPhoto; detail: SectionPhoto };
  /** CTA da tela de resultado de cada ferramenta. */
  cta: Cta;
}

export type PlanilhaAudience = "feminino" | "masculino";
export type PlanilhaModality = "musculacao" | "cross-training";

/** Uma planilha gratuita (lista em src/config/planilha.ts). */
export interface Planilha {
  id: string;
  /** Nome completo, usado na mensagem do WhatsApp (ex.: "Musculação Feminina"). */
  title: string;
  audience: PlanilhaAudience;
  modality: PlanilhaModality;
  /** Caminho público (ex.: "/downloads/planilhas/x.pdf" → public/downloads/planilhas/x.pdf). */
  href: string;
  /** Nome sugerido ao navegador no download. */
  downloadName: string;
}

/** Campos do formulário nome + WhatsApp (lista de espera e liberação das planilhas). */
export interface LeadFormFields {
  nameLabel: string;
  whatsappLabel: string;
  whatsappHint: string;
  submitLabel: string;
  /** Finalidade no ponto de coleta (LGPD). */
  notice: string;
}

/**
 * Material gratuito. Com `PLANILHAS_DISPONIVEIS` (src/config/planilha.ts) e os arquivos em `public/downloads/planilhas/`:
 * nome + WhatsApp liberam os downloads; senão, estado "Em breve" com lista de espera pelo WhatsApp.
 * Ver docs/COMO-INSERIR-PLANILHA.md.
 */
export interface LeadMagnetContent extends SectionIntro {
  enabled: boolean;
  offerName: string;
  bullets: MaybePending<string[]>;
  /** Planilhas disponíveis: formulário de liberação, cartões de download e aviso ao Coach. */
  downloads: {
    /** Etapa 1 (antes de liberar). */
    unlock: LeadFormFields & { text: string };
    /** Título após liberar; "{nome}" é trocado pelo primeiro nome. */
    unlockedTitle: string;
    unlockedText: string;
    /** Botão para trocar nome/WhatsApp guardados nesta visita. */
    changeData: string;
    /** Rótulo do seletor Feminino / Masculino. */
    audienceLabel: string;
    audiences: Record<PlanilhaAudience, { label: string; adjective: string }>;
    modalities: Record<PlanilhaModality, { label: string; description: string }>;
    duration: string;
    downloadLabel: string;
    downloadedLabel: string;
    /** Etapa 3. "{planilha}" é trocado pelo `title` da planilha. */
    startedTitle: string;
    startedText: string;
    notifyLabel: string;
    /** Mensagem do WhatsApp; "{nome}" e "{planilha}" são trocados. */
    message: string;
    /** Linha acrescentada à mensagem; "{whatsapp}" é trocado pelo número digitado. */
    phoneLine: string;
    retryText: string;
    retryLabel: string;
  };
  /** Estado "Em breve" (nenhuma planilha publicada): lista de espera pelo WhatsApp. */
  comingSoon: LeadFormFields & {
    eyebrow: string;
    text: string;
    /** Mensagem do WhatsApp; "{nome}" é trocado pelo nome digitado. */
    message: string;
    /** Linha acrescentada à mensagem; "{whatsapp}" é trocado pelo número digitado. */
    phoneLine: string;
    opened: string;
  };
}

/** Trecho de uma linha de título; `{ em }` sai em itálico (ex.: o "OU" da chamada final). */
export type TitleSegment = string | { em: string };

export interface FinalCtaContent {
  id: string;
  /** Cada item é uma linha do título, formada por trechos. */
  titleLines: TitleSegment[][];
  text: string;
  cta: Cta;
  photo?: SectionPhoto;
}

export interface LegalContent {
  /** Nome ou razão social responsável pelo site (controlador, LGPD). */
  controllerName: MaybePending<string>;
  /** CPF/CNPJ: opcional, só aparece no rodapé se preenchido. */
  document?: MaybePending<string>;
  professionalRegistry: MaybePending<string>;
  privacyEmail: MaybePending<string>;
  healthNotice: string;
}

/** Página 404 (app/not-found.tsx). */
export interface NotFoundContent {
  eyebrow: string;
  title: string;
  text: string;
  cta: string;
}

export interface SiteContent {
  locale: "pt-BR";
  brand: BrandIdentity;
  seo: SeoContent;
  contact: ContactContent;
  navigation: NavItem[];
  headerCta: Cta;
  hero: HeroContent;
  showcase?: ShowcaseContent;
  objectives: ObjectivesContent;
  method: MethodContent;
  socialProof: SocialProofContent;
  plans: PlansContent;
  tools: ToolsContent;
  leadMagnet: LeadMagnetContent;
  finalCta: FinalCtaContent;
  legal: LegalContent;
  notFound: NotFoundContent;
}
