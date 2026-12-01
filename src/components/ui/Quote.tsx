interface QuoteProps {
  text: string;
  className?: string;
}

/** Frase do próprio Coach em destaque discreto: itálico, entre aspas, com filete da cor da marca. */
export function Quote({ text, className = "" }: QuoteProps) {
  return (
    <p className={`max-w-xl border-l-2 border-brand pl-4 font-medium italic leading-relaxed text-fg text-pretty ${className}`}>
      “{text}”
    </p>
  );
}
