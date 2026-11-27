import type { Planilha } from "../content/types.ts";

/*
 * Planilhas gratuitas (seção "Material gratuito"). ÚNICO lugar a mudar para trocar, incluir ou tirar uma planilha:
 * 1. coloque o arquivo em public/downloads/planilhas/ com o nome usado em `href`;
 * 2. mantenha PLANILHAS_DISPONIVEIS em true (false volta a seção inteira para "Em breve");
 * 3. gere o build e publique (a página é estática: o estado da seção é decidido no build).
 * Passo a passo: docs/COMO-INSERIR-PLANILHA.md.
 *
 * Cada planilha só aparece se o arquivo existir no build (nunca um link quebrado; o build avisa a que faltar).
 * Sem nenhum arquivo, a seção continua em "Em breve".
 */

export const PLANILHAS_DISPONIVEIS = true;

export const PLANILHAS: readonly Planilha[] = [
  {
    id: "musculacao-feminina",
    title: "Musculação Feminina",
    audience: "feminino",
    modality: "musculacao",
    href: "/downloads/planilhas/planilha-15-dias-musculacao-feminina.pdf",
    downloadName: "planilha-15-dias-musculacao-feminina-coach-khoury.pdf",
  },
  {
    id: "cross-training-feminina",
    title: "Cross Training Feminina",
    audience: "feminino",
    modality: "cross-training",
    href: "/downloads/planilhas/planilha-15-dias-cross-training-feminina.pdf",
    downloadName: "planilha-15-dias-cross-training-feminina-coach-khoury.pdf",
  },
  {
    id: "musculacao-masculina",
    title: "Musculação Masculina",
    audience: "masculino",
    modality: "musculacao",
    href: "/downloads/planilhas/planilha-15-dias-musculacao-masculina.pdf",
    downloadName: "planilha-15-dias-musculacao-masculina-coach-khoury.pdf",
  },
  {
    id: "cross-training-masculina",
    title: "Cross Training Masculina",
    audience: "masculino",
    modality: "cross-training",
    href: "/downloads/planilhas/planilha-15-dias-cross-training-masculina.pdf",
    downloadName: "planilha-15-dias-cross-training-masculina-coach-khoury.pdf",
  },
];
