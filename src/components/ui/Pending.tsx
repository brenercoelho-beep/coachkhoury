import type { PendingItem } from "@/content/pending";

/*
 * Estado de "conteúdo pendente": mostra o que falta, em vez de inventar.
 * O script `npm run check:content` impede que isso chegue à produção sem ser notado.
 */

interface PendingBlockProps {
  item: PendingItem;
  title?: string;
  className?: string;
}

export function PendingBlock({ item, title = "Conteúdo pendente", className = "" }: PendingBlockProps) {
  return (
    <div role="note" className={`pending-surface rounded-sm border border-dashed border-line-strong p-5 ${className}`}>
      <p className="eyebrow text-fg-muted">{title}</p>
      <p className="mt-2 text-sm font-semibold leading-relaxed text-fg">{item.label}</p>
    </div>
  );
}

export function PendingInline({ item }: { item: PendingItem }) {
  return (
    <span className="rounded-sm border border-dashed border-line-strong px-1.5 py-0.5 text-xs font-semibold text-fg">
      {item.label}
    </span>
  );
}
