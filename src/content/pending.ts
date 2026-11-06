/**
 * Conteúdo que o cliente ainda não forneceu. Em vez de texto inventado, o dado vira um
 * marcador explícito, que os componentes exibem como "conteúdo pendente" e que o script
 * `npm run check:content` lista antes de publicar.
 *
 * Convenção do label: colchete + título em maiúsculas + travessão + instrução, entre colchetes
 * (ex.: o número de WhatsApp em site.ts). Fácil de achar por busca.
 */
export interface PendingItem {
  readonly kind: "pending";
  readonly label: string;
}

export type MaybePending<T> = T | PendingItem;

export function pending(label: string): PendingItem {
  return { kind: "pending", label };
}

export function isPending(value: unknown): value is PendingItem {
  return (
    typeof value === "object" &&
    value !== null &&
    (value as { kind?: unknown }).kind === "pending"
  );
}
