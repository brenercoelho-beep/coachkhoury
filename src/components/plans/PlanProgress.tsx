import type { PlanScreen, StageStatus } from "@/lib/plan-builder";

interface PlanProgressProps {
  stages: readonly string[];
  statuses: StageStatus[];
  /** Tela de entrada de cada etapa concluída; ausente quando não dá para ir até ela. */
  targets: (PlanScreen | undefined)[];
  label: string;
  completedLabel: string;
  onJump: (screen: PlanScreen) => void;
}

export const pad = (value: number) => String(value).padStart(2, "0");

/**
 * Barra de progresso das 5 etapas. Etapas concluídas viram atalho para voltar a elas.
 * No celular só aparecem os traços e os números; o nome da etapa atual fica na legenda abaixo.
 */
export function PlanProgress({ stages, statuses, targets, label, completedLabel, onJump }: PlanProgressProps) {
  const current = statuses.indexOf("current");

  return (
    <nav aria-label={label}>
      <ol className="pv-progress">
        {stages.map((stage, index) => {
          const status = statuses[index] ?? "upcoming";
          const target = status === "complete" ? targets[index] : undefined;
          const content = (
            <>
              <span aria-hidden="true" className="pv-progress-bar" />
              <span className="pv-progress-text eyebrow">
                <span className="pv-progress-num">{pad(index + 1)}</span>
                <span className="pv-progress-label max-md:sr-only">{stage}</span>
              </span>
            </>
          );

          return (
            <li key={stage} data-status={status} aria-current={status === "current" ? "step" : undefined}>
              {target ? (
                <button type="button" className="pv-progress-step" onClick={() => onJump(target)}>
                  {content}
                  <span className="sr-only">({completedLabel})</span>
                </button>
              ) : (
                <span className="pv-progress-step">{content}</span>
              )}
            </li>
          );
        })}
      </ol>
      <p aria-hidden="true" className="pv-progress-caption eyebrow md:hidden">
        <span className="text-accent-text">{pad(current + 1)}</span>
        <span className="text-fg-muted"> / {pad(stages.length)}</span>
        <span className="ml-3 text-fg">{stages[current]}</span>
      </p>
    </nav>
  );
}
