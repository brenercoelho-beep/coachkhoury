import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { ContactContent, PlansContent } from "@/content/types";
import {
  buildBaseQuoteMessage,
  buildConsultMessage,
  buildPlanMessage,
  formatMoney,
  hasPendingSurcharge,
  needsConsult,
  planCtaHref,
  quotePlan,
  summaryRows,
  type PlanSelection,
} from "@/lib/plan-builder";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { GroupPricing } from "./GroupPricing";
import { SurchargeTable } from "./SurchargeTable";

interface PlanResultProps {
  selection: PlanSelection;
  content: PlansContent;
  contact: ContactContent;
  fallbackHref: string;
  /** Presente quando o local é outro box/academia: volta à busca mantendo as demais escolhas. */
  onChangePlace?: () => void;
  /** Volta à primeira etapa com todas as escolhas preservadas. */
  onEdit: () => void;
}

// Duração do retorno visual do CTA: o WhatsApp abre na hora; o botão só confirma o toque.
const OPENING_FEEDBACK_MS = 1200;

const order = (index: number) => ({ "--i": index }) as CSSProperties;

/** "Sua experiência": as escolhas entram uma a uma, depois o investimento e o CTA. */
export function PlanResult({ selection, content, contact, fallbackHref, onChangePlace, onEdit }: PlanResultProps) {
  const { labels } = content;
  const [opening, setOpening] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const rows = summaryRows(selection, content);
  const quote = quotePlan(selection, content);
  // Outra academia sem cálculo automático: valor-base + adicional de deslocamento calculado pelo Coach.
  const baseQuoteMessage = hasPendingSurcharge(quote) ? buildBaseQuoteMessage(selection, content) : undefined;
  // Com cálculo automático, sem valor (fora da lista, sem distância ou acima do limite): valor sob consulta.
  const consult = !quote && needsConsult(selection, content);
  // Montado com as escolhas atuais; abre o WhatsApp com o texto preenchido, a pessoa decide se envia.
  const message =
    baseQuoteMessage ?? (consult ? buildConsultMessage(selection, content) : buildPlanMessage(selection, content));
  const cta = planCtaHref(contact, message, fallbackHref);
  const startLabel = baseQuoteMessage
    ? content.baseQuote.cta
    : consult
      ? content.consult.cta
      : selection.method === "spreadsheets"
      ? labels.startSpreadsheet
      : labels.startPersonal;

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function handleStart() {
    setOpening(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpening(false), OPENING_FEEDBACK_MS);
  }

  // Sem valor calculável e sem motivo conhecido não há resultado; por segurança, nada é exibido como preço.
  if (!quote && !consult) return null;

  return (
    <div>
      <dl className="pv-receipt">
        {rows.map((row, index) => (
          <div key={row.step} className="pv-item pv-receipt-row" style={order(index)}>
            <dt className="eyebrow text-fg-muted">{row.label}</dt>
            <dd className="pv-receipt-value font-display">{row.value}</dd>
          </div>
        ))}
      </dl>

      <div className="pv-item pv-result-actions" style={order(rows.length)}>
        <button type="button" className="pv-back eyebrow" onClick={onEdit}>
          <span aria-hidden="true">←</span>
          {labels.edit}
        </button>
        {onChangePlace && (
          <button type="button" className="pv-back eyebrow" onClick={onChangePlace}>
            <span aria-hidden="true">←</span>
            {content.location.labels.change}
          </button>
        )}
      </div>

      <div className="pv-item pv-receipt-total" style={order(rows.length + 1)}>
        {quote && baseQuoteMessage ? (
          <>
            <p className="eyebrow text-accent-text">{content.baseQuote.priceLabel}</p>
            {quote.kind === "personal" && quote.group ? (
              <GroupPricing
                individual={quote.individual}
                group={quote.group}
                maxPeople={content.options.groupSize.length}
                labels={labels}
                instant
              />
            ) : (
              <p className="pv-price font-display">
                {formatMoney(quote.kind === "personal" ? quote.individual : quote.amount)}
                <span className="pv-price-unit">{labels.perMonth}</span>
              </p>
            )}
            <p className="pv-price-note max-w-md">{content.baseQuote.surchargeNote}</p>
            <SurchargeTable rule={content.pricing.distance} text={content.baseQuote.table} />
            <div className="pv-consult-preview">
              <p className="eyebrow text-fg-muted">{content.baseQuote.previewTitle}</p>
              <p className="pv-consult-message">{message}</p>
            </div>
          </>
        ) : !quote ? (
          <>
            <p className="eyebrow text-fg-muted">{labels.investment}</p>
            <p className="pv-price font-display">{content.consult.price}</p>
            <p className="pv-price-note max-w-md">{content.consult.priceNote}</p>
            <div className="pv-consult-preview">
              <p className="eyebrow text-fg-muted">{content.consult.previewTitle}</p>
              <p className="pv-consult-message">{message}</p>
            </div>
          </>
        ) : quote.kind === "personal" && quote.group ? (
          <>
            <p className="eyebrow text-accent-text">{labels.investment}</p>
            <GroupPricing
              individual={quote.individual}
              group={quote.group}
              maxPeople={content.options.groupSize.length}
              labels={labels}
              instant
            />
          </>
        ) : (
          <>
            <p className="eyebrow text-fg-muted">{labels.investment}</p>
            <p className="pv-price font-display">
              {formatMoney(quote.kind === "spreadsheet" ? quote.amount : quote.individual)}
              {(quote.kind === "personal" || quote.perMonth) && <span className="pv-price-unit">{labels.perMonth}</span>}
            </p>
            {quote.kind === "personal" && quote.surcharge > 0 && (
              <p className="pv-price-note">
                {formatMoney(quote.base)} + {formatMoney(quote.surcharge)} {content.location.labels.surcharge}
              </p>
            )}
          </>
        )}
      </div>

      <div className="pv-item mt-10" style={order(rows.length + 2)}>
        <ButtonLink
          cta={{ label: startLabel, ...cta }}
          onClick={handleStart}
          className={`pv-start w-full sm:w-auto ${opening ? "is-opening" : ""}`}
        />
      </div>
    </div>
  );
}
