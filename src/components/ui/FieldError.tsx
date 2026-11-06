import type { ReactNode } from "react";

/** Mensagem de erro de um campo; o `id` entra no aria-describedby do campo, para ser lida junto dele. */
export function FieldError({ id, message, className = "" }: { id: string; message?: ReactNode; className?: string }) {
  if (!message) return null;
  return (
    <p id={id} className={`mt-2 flex items-start gap-2 text-sm font-semibold text-fg ${className}`}>
      <svg aria-hidden="true" viewBox="0 0 20 20" className="mt-0.5 size-4 shrink-0 text-brand" fill="currentColor">
        <path d="M10 1.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17Zm-.9 4h1.8v6h-1.8v-6Zm0 7.5h1.8v1.8h-1.8V13Z" />
      </svg>
      <span>
        <span className="sr-only">Erro: </span>
        {message}
      </span>
    </p>
  );
}
