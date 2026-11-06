/*
 * Planilha gratuita (seção "Material gratuito"). ÚNICO lugar a mudar quando a planilha chegar:
 * 1. coloque o arquivo em public/downloads/ com o nome usado em PLANILHA_ARQUIVO;
 * 2. troque PLANILHA_DISPONIVEL para true;
 * 3. gere o build e publique (a página é estática: o estado da seção é decidido no build).
 * Passo a passo: docs/COMO-INSERIR-PLANILHA.md.
 *
 * Com a flag em true mas sem o arquivo, a seção continua em "Em breve" (nunca um link quebrado) e o build avisa.
 */

export const PLANILHA_DISPONIVEL = false;

/** Caminho público: "/downloads/x.pdf" = arquivo public/downloads/x.pdf. */
export const PLANILHA_ARQUIVO = "/downloads/planilha-treino-14-dias.pdf";

/** Nome com que o arquivo é salvo no aparelho de quem baixa. */
export const PLANILHA_NOME_DOWNLOAD = "planilha-treino-14-dias-coach-khoury.pdf";
