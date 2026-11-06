import type { CSSProperties } from "react";

export interface ChoiceOption {
  id: string;
  label: string;
  description?: string;
  eyebrow?: string;
  people?: number;
  discountPercent?: number;
  /** Valor exibido no cartão (plano, frequência, local). */
  price?: string;
}

export type ChoiceVariant = "method" | "group" | "default";

interface PlanChoicesProps {
  options: ChoiceOption[];
  selected: string | undefined;
  variant: ChoiceVariant;
  /** Classes de grid; fixas por pergunta (ver `GRID` em PlanBuilder). */
  gridClassName: string;
  labelledBy: string;
  /** Classe extra de cada item: a primeira tela entra pelo reveal da seção. */
  itemClassName: string;
  firstIndex: number;
  labels: { person: string; people: string; discountOff: string; noDiscount: string };
  onChoose: (id: string) => void;
}

/**
 * Escolhas em cartões (botões com `aria-pressed`, não rádios: escolher já avança, e as setas
 * de um grupo de rádios escolheriam sem querer). Com uma opção marcada, as outras recuam.
 */
export function PlanChoices({
  options,
  selected,
  variant,
  gridClassName,
  labelledBy,
  itemClassName,
  firstIndex,
  labels,
  onChoose,
}: PlanChoicesProps) {
  return (
    <div role="group" aria-labelledby={labelledBy} className={`grid gap-3 md:gap-4 ${gridClassName}`}>
      {options.map((option, index) => {
        const isSelected = option.id === selected;
        const order = { "--i": firstIndex + index, "--enter-i": firstIndex + index } as CSSProperties;

        return (
          <div key={option.id} className={itemClassName} style={order}>
            <button
              type="button"
              aria-pressed={isSelected}
              data-dimmed={selected !== undefined && !isSelected ? "" : undefined}
              className={`pv-card pv-card-${variant}`}
              onClick={() => onChoose(option.id)}
            >
              <span className="flex items-start justify-between gap-4">
                {option.eyebrow ? (
                  <span className="eyebrow text-accent-text">{option.eyebrow}</span>
                ) : (
                  <span aria-hidden="true" />
                )}
                <CheckMark />
              </span>

              {variant === "group" ? (
                <>
                  <span className="pv-card-title font-display mt-6">{option.label}</span>
                  <span className="mt-1 text-sm text-fg-muted">{option.people === 1 ? labels.person : labels.people}</span>
                  {option.discountPercent !== undefined && (
                    <span className="pv-discount">
                      {option.discountPercent > 0 ? `${option.discountPercent}% ${labels.discountOff}` : labels.noDiscount}
                    </span>
                  )}
                </>
              ) : (
                <>
                  <span className="pv-card-title font-display mt-6 text-balance">{option.label}</span>
                  {option.description && (
                    <span className="mt-3 max-w-sm leading-relaxed text-fg-muted text-pretty">{option.description}</span>
                  )}
                  {option.price && <span className="pv-card-price">{option.price}</span>}
                </>
              )}

              {variant === "method" && (
                <span aria-hidden="true" className="pv-card-arrow">
                  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" className="size-6">
                    <path d="M3 10h13M11 4.5 16.5 10 11 15.5" strokeLinecap="square" />
                  </svg>
                </span>
              )}
            </button>
          </div>
        );
      })}
    </div>
  );
}

function CheckMark() {
  return (
    <span aria-hidden="true" className="pv-check">
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.25" className="size-3.5">
        <path d="m3.5 8.5 3 3 6-7" strokeLinecap="square" />
      </svg>
    </span>
  );
}
