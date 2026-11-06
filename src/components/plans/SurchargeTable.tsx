import type { DistanceSurchargeRule, PlansContent } from "@/content/types";
import { surchargeTable } from "@/lib/plan-builder";

/** Tabela de referência do adicional de deslocamento, discreta (texto pequeno, sem destaque). */
export function SurchargeTable({ rule, text }: { rule: DistanceSurchargeRule; text: PlansContent["baseQuote"]["table"] }) {
  return (
    <div className="pv-surcharge-table">
      <p className="eyebrow text-fg-muted">{text.title}</p>
      <ul>
        {surchargeTable(rule, text).map((row) => (
          <li key={row}>{row}</li>
        ))}
      </ul>
    </div>
  );
}
