import { useEffect, useState, type CSSProperties } from "react";
import { formatMoney, type GroupPrice } from "@/lib/plan-builder";

interface GroupPricingProps {
  /** Valor individual mensal (já com local e deslocamento). */
  individual: number;
  group: GroupPrice;
  maxPeople: number;
  labels: {
    individualBase: string;
    gross: string;
    groupDiscount: string;
    groupTotal: string;
    perPerson: string;
    perMonth: string;
    person: string;
    people: string;
    noDiscount: string;
  };
  /** No resultado: sem animação de troca. */
  instant?: boolean;
}

// Saída do cálculo anterior antes do novo entrar: curta, para acompanhar o toque sem atrasar.
const SWAP_MS = 200;
const order = (index: number) => ({ "--i": index }) as CSSProperties;

/**
 * Decomposição do small group: individual × pessoas = bruto; desconto; total do grupo; por pessoa.
 * Ao trocar o número de pessoas, o cálculo anterior desfoca e recua e o novo entra nítido (só com movimento).
 * A troca é anunciada pelo PlanBuilder (região viva sempre montada); a lista em si é lida normalmente.
 */
export function GroupPricing({ individual, group, maxPeople, labels, instant = false }: GroupPricingProps) {
  const [shown, setShown] = useState(group);
  const changing = shown.people !== group.people || shown.total !== group.total;

  useEffect(() => {
    if (!changing) return;
    const reduced = instant || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => setShown(group), reduced ? 0 : SWAP_MS);
    return () => window.clearTimeout(timer);
  }, [changing, group, instant]);

  const peopleWord = (count: number) => (count === 1 ? labels.person : labels.people);
  const money = (value: number) => `${formatMoney(value)}${labels.perMonth}`;

  return (
    <div className="pv-group">
      {/* Progressão 01–04: quantas pessoas dividem o treino. */}
      <ol className="pv-group-steps" aria-hidden="true">
        {Array.from({ length: maxPeople }, (_, index) => (
          <li key={index} data-active={index < group.people ? "" : undefined}>
            {String(index + 1).padStart(2, "0")}
          </li>
        ))}
      </ol>

      <dl key={`${shown.people}-${shown.total}`} className="pv-calc" data-leaving={changing ? "" : undefined}>
        <div className="pv-calc-row" style={order(0)}>
          <dt>{labels.individualBase}</dt>
          <dd>{money(individual)}</dd>
        </div>
        <div className="pv-calc-row" style={order(1)}>
          <dt>
            {labels.gross} · {shown.people} {peopleWord(shown.people)}
          </dt>
          <dd>{money(shown.gross)}</dd>
        </div>
        <div className="pv-calc-row pv-calc-discount" style={order(2)}>
          <dt>{labels.groupDiscount}</dt>
          <dd className="pv-calc-percent">{shown.discountPercent > 0 ? `−${shown.discountPercent}%` : labels.noDiscount}</dd>
        </div>
        <div className="pv-calc-row pv-calc-total" style={order(3)}>
          <dt>{labels.groupTotal}</dt>
          <dd>{money(shown.total)}</dd>
        </div>
        <div className="pv-calc-row pv-calc-person" style={order(4)}>
          <dt>{labels.perPerson}</dt>
          <dd className="font-display">{money(shown.perPerson)}</dd>
        </div>
      </dl>
    </div>
  );
}
