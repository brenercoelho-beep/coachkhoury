# Ferramentas interativas — "Descubra seu ponto de partida"

Seção `#ferramentas` (`components/sections/Tools.tsx`). Três ferramentas educacionais, cada uma num modal próprio
(`components/tools/`), sem trocar de página. Regras: CLAUDE.md seção 14 e skill `fitness-website`.

## Onde fica cada coisa

| O quê | Arquivo |
|---|---|
| Fórmulas, faixas e limites (lógica pura, com testes) | `src/lib/calculators/{input,bmi,body-fat,energy}.ts`, `calculators.test.ts` |
| Textos das ferramentas (sem marca, reutilizáveis) | `src/content/calculators.ts` |
| Cabeçalho da seção, fotos e CTA do resultado | `src/content/site.ts` → `tools` |
| Mensagem do WhatsApp do resultado | `src/content/site.ts` → `contact.messages.tools` |
| Cards + modal (`<dialog>` nativo) | `components/tools/CalculatorLauncher.tsx` |
| Roteiro comum (abertura → etapas → resultado) | `components/tools/CalculatorWizard.tsx` |
| Cada ferramenta | `BmiTool.tsx`, `BodyFatTool.tsx`, `EnergyTool.tsx` |
| Campos, gráficos e formatação | `fields.tsx`, `visuals.tsx`, `format.ts` |
| Estilos | `src/app/globals.css` → "Ferramentas interativas" |

## Fórmulas e fontes

- **IMC:** peso (kg) ÷ altura (m)², com uma casa decimal.
  - Faixas da OMS para adultos: < 18,5 / 18,5–24,9 / 25–29,9 / 30–34,9 / 35–39,9 / ≥ 40 (WHO Technical Report Series 894, 2000).
  - A faixa é decidida pelo valor exibido (ex.: 24,98 aparece como 25,0 e cai em sobrepeso).
  - Só para adultos: quem responde que tem menos de 18 anos recebe orientação, sem classificação.
- **Gordura estimada:** equação da Marinha dos EUA (Hodgdon & Beckett, Naval Health Research Center, 1984), versão
  métrica, com log10.
  - Homens: abdômen na altura do umbigo e pescoço.
  - Mulheres: cintura no ponto mais estreito, quadril e pescoço.
  - A idade é pedida só para confirmar que a pessoa é adulta (a equação não usa idade).
  - Medidas inconsistentes (tronco ≤ pescoço) ou resultado fora de 2–60% não geram percentual.
- **Gasto energético:** basal pela equação de Mifflin–St Jeor (Am J Clin Nutr 1990;51:241–247).
  - Homens: 10·kg + 6,25·cm − 5·idade + 5.
  - Mulheres: 10·kg + 6,25·cm − 5·idade − 161.
  - O gasto total é o basal multiplicado pelo fator de atividade: 1,2 / 1,375 / 1,55 / 1,725 / 1,9.
  - Os fatores são os multiplicadores populacionais de uso amplo, identificados na tela.
  - Não há sugestão de ingestão, dieta, perda ou ganho de peso.

## Limites de entrada (`RANGES` em `input.ts`)

| Medida | Faixa |
|---|---|
| Peso | 30–300 kg |
| Altura | 100–250 cm |
| Idade | 18–100 anos, inteiros (abaixo de 18: mensagem própria) |
| Pescoço | 20–70 cm |
| Cintura/abdômen | 40–200 cm |
| Quadril | 50–200 cm |

- Aceita vírgula ou ponto decimal.
- Recusa texto, negativos, milhar e notação científica.
- O IMC também recusa combinações impossíveis (< 10 ou > 80).

## Privacidade

- Tudo é calculado no navegador. Nenhuma requisição de rede acontece durante o uso (verificado no relatório 21).
- Nada é guardado: o estado vive no componente e some ao fechar o modal.
- A mensagem do WhatsApp é fixa e não leva dados corporais.
- Sem rastreamento.

## Como testar localmente

1. `npm run build && npm start` (ou `npm run dev`) e abrir `http://localhost:3000/#ferramentas`.
2. **IMC:** "Começar" → "Sim, tenho 18 anos ou mais" → peso 70, altura 175 → **22,9 · Peso adequado**.
   Teste também "Não" (aparece a orientação e o cálculo não acontece) e valores inválidos ("abc", 90 cm).
3. **Gordura:** Masculino, 30 anos, 178 cm → pescoço 38, abdômen 86 → **17,2%**.
   Feminino, 165 cm → pescoço 33, cintura 72, quadril 98 → **26,9%**.
   Com pescoço 45 e abdômen 45, aparece o aviso de medidas incompatíveis.
4. **Calorias:** Masculino, 30 anos → 80 kg, 180 cm → Moderadamente ativo → **basal 1.780 · total 2.759 kcal/dia**.
5. Em todas: "Voltar", "Cancelar", "Refazer cálculo", fechar pelo X ou Esc (o foco volta ao card) e o CTA abrindo o
   WhatsApp oficial em nova aba.
