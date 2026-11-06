import type { BmiCategoryId } from "../lib/calculators/bmi.ts";
import type { ActivityLevelId } from "../lib/calculators/energy.ts";

/*
 * Textos das três ferramentas educacionais (IMC, gordura estimada, gasto energético). Não contêm nada de uma marca:
 * servem a qualquer profissional. O CTA final (WhatsApp) vem de `site.tools.cta`.
 * Regras: CLAUDE.md seção 14 e skill fitness-website — linguagem neutra, fórmula e limitações informadas,
 * sem diagnóstico, sem prescrição de dieta e sem promessa de resultado.
 */

export type CalculatorId = "bmi" | "bodyFat" | "energy";

export interface CalculatorCard {
  id: CalculatorId;
  eyebrow: string;
  name: string;
  description: string;
  /** Duração e tamanho, exibidos no card (ex.: "2 etapas · menos de 1 min"). */
  meta: string;
}

export interface CalculatorIntro {
  eyebrow: string;
  title: string;
  text: string;
  /** Nome da fórmula ou método, exibido na abertura e no resultado. */
  method: string;
}

export const calculatorsCopy = {
  start: "Começar",
  open: "Abrir ferramenta",
  close: "Fechar",
  cancel: "Cancelar",
  back: "Voltar",
  next: "Continuar",
  seeResult: "Ver resultado",
  restart: "Refazer cálculo",
  /** "Etapa {n} de {total}". */
  stepOf: "Etapa {n} de {total}",
  resultStage: "Resultado",
  methodLabel: "Método",
  /** Aviso obrigatório junto do resultado (CLAUDE.md, seção 14). */
  disclaimer:
    "Resultado estimado, com finalidade educacional. Não substitui avaliação de médico, nutricionista ou profissional de educação física.",
  privacy: "Os cálculos são feitos no seu navegador. Nada do que você digita é enviado ou guardado.",
  nextStepTitle: "Próximo passo",
  nextStepText: "Um profissional pode interpretar este número junto com a sua rotina, o seu histórico e os seus objetivos.",
  errors: {
    empty: "Preencha este campo.",
    invalid: "Use apenas números, com vírgula para decimais (ex.: 72,5).",
    /** "{min}", "{max}" e "{unit}" são trocados pelos limites do campo. */
    range: "Informe um valor entre {min} e {max} {unit}.",
    minor: "Esta ferramenta é para adultos (18 anos ou mais).",
    choice: "Escolha uma opção.",
  },
  units: { kg: "kg", cm: "cm", years: "anos", kcal: "kcal/dia" },
  sex: {
    legend: "Sexo usado pela fórmula",
    hint: "As equações foram desenvolvidas com dados separados por sexo biológico. Escolha a versão que corresponde à sua fisiologia.",
    male: "Masculino",
    female: "Feminino",
  },
  fields: {
    weight: "Peso",
    height: "Altura",
    age: "Idade",
    neck: "Pescoço",
    waistMale: "Abdômen (na altura do umbigo)",
    waistFemale: "Cintura (no ponto mais estreito)",
    hip: "Quadril",
    sliderSuffix: "ajuste rápido",
  },

  cards: [
    {
      id: "bmi",
      eyebrow: "Índice corporal",
      name: "Calculadora de IMC",
      description: "Relação entre peso e altura, com a faixa de referência da OMS para adultos.",
      meta: "2 etapas · menos de 1 min",
    },
    {
      id: "bodyFat",
      eyebrow: "Composição corporal",
      name: "Estimativa de gordura",
      description: "Percentual de gordura estimado a partir de medidas com fita métrica.",
      meta: "2 etapas · fita métrica",
    },
    {
      id: "energy",
      eyebrow: "Gasto energético",
      name: "Calorias diárias",
      description: "Metabolismo basal e gasto total estimados pela sua rotina de atividade.",
      meta: "3 etapas · 1 min",
    },
  ] satisfies CalculatorCard[],

  bmi: {
    intro: {
      eyebrow: "Índice corporal",
      title: "Calculadora de IMC",
      text: "O IMC relaciona peso e altura. É uma referência rápida, usada em estudos de população, para adultos.",
      method: "IMC = peso (kg) ÷ altura (m)², com as faixas da Organização Mundial da Saúde (OMS) para adultos.",
    } satisfies CalculatorIntro,
    stages: ["Perfil", "Medidas"],
    adult: {
      legend: "Você tem 18 anos ou mais?",
      hint: "As faixas de IMC usadas aqui valem só para adultos.",
      yes: "Sim, tenho 18 anos ou mais",
      no: "Não, tenho menos de 18 anos",
    },
    minorTitle: "Para menores de 18 anos, o IMC é lido de outro jeito",
    minorText:
      "Em crianças e adolescentes, o IMC é interpretado por curvas de crescimento que consideram idade e sexo. Para essa avaliação, procure um pediatra ou nutricionista.",
    implausible: "Esse peso e essa altura juntos não formam uma combinação plausível. Confira os valores.",
    resultLabel: "Seu IMC",
    scaleLabel: "Faixas de IMC para adultos (OMS)",
    categories: {
      underweight: "Baixo peso",
      normal: "Peso adequado",
      overweight: "Sobrepeso",
      obesity1: "Obesidade grau I",
      obesity2: "Obesidade grau II",
      obesity3: "Obesidade grau III",
    } satisfies Record<BmiCategoryId, string>,
    rangeLabels: {
      underweight: "< 18,5",
      normal: "18,5 – 24,9",
      overweight: "25 – 29,9",
      obesity1: "30 – 34,9",
      obesity2: "35 – 39,9",
      obesity3: "≥ 40",
    } satisfies Record<BmiCategoryId, string>,
    /** "{faixa}" é trocado pelo nome da faixa. */
    meaning: "Pela referência da OMS para adultos, este valor está na faixa {faixa}.",
    limitation:
      "O IMC não diferencia massa muscular de gordura nem mostra onde a gordura está. Sozinho, não avalia saúde nem condicionamento físico: pessoas com muita massa muscular, por exemplo, podem ter IMC alto. Também pode não se aplicar bem a atletas, idosos e gestantes.",
  },

  bodyFat: {
    intro: {
      eyebrow: "Composição corporal",
      title: "Estimativa de gordura",
      text: "Estimativa do percentual de gordura corporal a partir de altura e circunferências. Você vai precisar de uma fita métrica.",
      method: "Equação da Marinha dos EUA (US Navy; Hodgdon e Beckett, 1984), com medidas em centímetros.",
    } satisfies CalculatorIntro,
    stages: ["Perfil", "Medidas"],
    ageHint: "Usada para confirmar que a equação se aplica a você (adultos).",
    howToTitle: "Como medir",
    howTo: {
      general: "Fita justa sobre a pele, sem apertar, paralela ao chão. Meça em pé, relaxado, ao fim de uma expiração normal.",
      neck: "Pescoço: logo abaixo do pomo de Adão, com a fita levemente inclinada para a frente.",
      waistMale: "Abdômen: na altura do umbigo.",
      waistFemale: "Cintura: no ponto mais estreito do tronco.",
      hip: "Quadril: no ponto mais largo dos glúteos.",
    },
    inconsistent:
      "Essas medidas não são compatíveis com a fórmula (a medida do tronco precisa ser maior que a do pescoço). Confira se os valores não foram trocados.",
    outOfRange:
      "Com essas medidas a fórmula dá um valor fora do que ela consegue estimar. Confira as medidas e o protocolo de cada uma.",
    resultLabel: "Gordura corporal estimada",
    ringLabel: "Percentual de gordura estimado em relação à massa corporal total",
    /** "{valor}" é trocado pelo percentual. */
    meaning:
      "Pela equação, cerca de {valor} da sua massa corporal seria gordura. É uma estimativa por medidas externas, com erro de alguns pontos percentuais para mais ou para menos.",
    limitation:
      "A precisão depende de medir no ponto certo, do mesmo jeito, com a fita bem posicionada. Avaliações como dobras cutâneas feitas por profissional, bioimpedância ou DEXA são mais adequadas para acompanhar a composição corporal. Este número não é diagnóstico.",
  },

  energy: {
    intro: {
      eyebrow: "Gasto energético",
      title: "Calorias diárias",
      text: "Estimativa de quanta energia o seu corpo usa em repouso e ao longo de um dia, considerando a sua rotina de atividade.",
      method: "Metabolismo basal pela equação de Mifflin–St Jeor (1990) × fator de atividade (de 1,2 a 1,9).",
    } satisfies CalculatorIntro,
    stages: ["Perfil", "Corpo", "Atividade"],
    activityLegend: "Como é a sua semana?",
    activityHint: "Considere a rotina das últimas semanas, não a de um dia isolado.",
    activityLevels: {
      sedentary: { label: "Sedentário", description: "Pouco ou nenhum exercício; rotina principalmente sentada." },
      light: { label: "Levemente ativo", description: "Exercício leve de 1 a 3 dias por semana." },
      moderate: { label: "Moderadamente ativo", description: "Exercício moderado de 3 a 5 dias por semana." },
      very: { label: "Muito ativo", description: "Treino intenso de 6 a 7 dias por semana." },
      extra: {
        label: "Extremamente ativo",
        description: "Treino intenso todos os dias e trabalho físico, ou dois treinos por dia.",
      },
    } satisfies Record<ActivityLevelId, { label: string; description: string }>,
    /** "{fator}" é trocado pelo fator (ex.: "1,55"). */
    factorLabel: "Fator de atividade × {fator}",
    bmrLabel: "Metabolismo basal",
    bmrText: "Energia que o corpo usa em repouso para manter as funções vitais.",
    tdeeLabel: "Gasto diário total",
    tdeeText: "O basal somado ao gasto das atividades e da rotina do dia.",
    chartLabel: "Comparação entre metabolismo basal e gasto diário total",
    meaning:
      "A diferença entre os dois números é a energia estimada das suas atividades do dia a dia e dos treinos.",
    limitation:
      "São estimativas populacionais: o gasto real varia com a composição corporal, a rotina, o sono, a saúde e outras condições individuais. Estes números não são uma recomendação de quanto comer; para isso, procure um nutricionista.",
  },
};
