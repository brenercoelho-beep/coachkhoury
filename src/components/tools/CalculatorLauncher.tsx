"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import { calculatorsCopy, type CalculatorId } from "@/content/calculators";
import type { ResolvedCta } from "@/lib/cta";
import { BmiTool } from "./BmiTool";
import { BodyFatTool } from "./BodyFatTool";
import { EnergyTool } from "./EnergyTool";
import { ToolPreview } from "./visuals";

const TOOLS: Record<CalculatorId, ComponentType<{ cta: ResolvedCta; onCancel: () => void }>> = {
  bmi: BmiTool,
  bodyFat: BodyFatTool,
  energy: EnergyTool,
};

const SCROLL_LOCK_CLASS = "overflow-hidden";

/**
 * Cards das três ferramentas + o modal onde cada uma roda. `<dialog>` nativo com `showModal()`: o resto da página
 * fica inerte e `Esc` fecha. Ao fechar, a ferramenta é desmontada (os dados digitados somem) e o foco volta ao
 * botão que a abriu.
 */
export function CalculatorLauncher({ cta }: { cta: ResolvedCta }) {
  const copy = calculatorsCopy;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const [active, setActive] = useState<CalculatorId | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!active || !dialog || dialog.open) return;
    document.documentElement.classList.add(SCROLL_LOCK_CLASS);
    dialog.showModal();
  }, [active]);

  function close() {
    dialogRef.current?.close();
  }

  function handleClose() {
    document.documentElement.classList.remove(SCROLL_LOCK_CLASS);
    setActive(null);
    triggerRef.current?.focus();
  }

  const card = copy.cards.find((item) => item.id === active);
  const Tool = active ? TOOLS[active] : null;

  return (
    <>
      <ul className="calc-cards">
        {copy.cards.map((item, index) => (
          <li key={item.id} className="calc-card theme-dark">
            <div className="flex items-center justify-between gap-4">
              <span className="eyebrow text-accent-text">{String(index + 1).padStart(2, "0")}</span>
              <span className="eyebrow text-fg-muted">{item.eyebrow}</span>
            </div>
            <ToolPreview id={item.id} />
            <h3 className="calc-card-title font-display">{item.name}</h3>
            <p className="mt-3 leading-relaxed text-fg-muted">{item.description}</p>
            <div className="calc-card-footer">
              <span className="text-sm text-fg-muted">{item.meta}</span>
              {/* O botão cobre o card inteiro (::after): a área de toque é o card, o nome acessível é curto. */}
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={(event) => {
                  triggerRef.current = event.currentTarget;
                  setActive(item.id);
                }}
                className="calc-card-button"
              >
                {copy.start}
                <span className="sr-only">: {item.name}</span>
                <svg aria-hidden="true" viewBox="0 0 20 20" className="calc-card-arrow" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 10h13M11 4.5 16.5 10 11 15.5" strokeLinecap="square" />
                </svg>
              </button>
            </div>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-labelledby="calc-dialog-title"
        onClose={handleClose}
        className="calc-dialog theme-dark"
      >
        {card && Tool && (
          <div className="calc-dialog-inner">
            <header className="calc-dialog-header">
              <div className="min-w-0">
                <p className="eyebrow text-accent-text">{card.eyebrow}</p>
                <h2 id="calc-dialog-title" className="calc-dialog-title font-display">
                  {card.name}
                </h2>
              </div>
              <button type="button" onClick={close} className="calc-close">
                <span className="sr-only">{copy.close}</span>
                <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 5l14 14M19 5 5 19" strokeLinecap="square" />
                </svg>
              </button>
            </header>
            <Tool cta={cta} onCancel={close} />
          </div>
        )}
      </dialog>
    </>
  );
}
