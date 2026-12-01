import { Quote } from "@/components/ui/Quote";

interface SectionHeaderProps {
  /** Id aplicado ao h2, para o `aria-labelledby` da seção. */
  titleId: string;
  eyebrow: string;
  /** Sem título, o próprio rótulo vira o h2 (mesmo visual de rótulo). */
  title?: string;
  intro?: string;
  quote?: string;
  eyebrowPlacement?: "above" | "below";
  className?: string;
}

export function SectionHeader({
  titleId,
  eyebrow,
  title,
  intro,
  quote,
  eyebrowPlacement = "above",
  className = "",
}: SectionHeaderProps) {
  const label = (
    <>
      <span aria-hidden="true" className="h-0.5 w-8 bg-current" />
      {eyebrow}
    </>
  );
  const labelClass = "eyebrow flex items-center gap-3 text-accent-text";

  return (
    <header className={`max-w-3xl ${className}`}>
      {!title ? (
        <h2 id={titleId} className={labelClass}>
          {label}
        </h2>
      ) : (
        <>
          {eyebrowPlacement === "above" && <p className={`${labelClass} mb-5`}>{label}</p>}
          <h2 id={titleId} className="font-display text-title text-balance">
            {title}
          </h2>
          {eyebrowPlacement === "below" && <p className={`${labelClass} mt-5`}>{label}</p>}
        </>
      )}
      {intro && <p className="mt-6 max-w-2xl text-lead text-fg-muted text-pretty">{intro}</p>}
      {quote && <Quote text={quote} className="mt-6" />}
    </header>
  );
}
