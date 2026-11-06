interface SectionHeaderProps {
  /** Id aplicado ao h2, para o `aria-labelledby` da seção. */
  titleId: string;
  eyebrow: string;
  title: string;
  intro?: string;
  className?: string;
}

export function SectionHeader({ titleId, eyebrow, title, intro, className = "" }: SectionHeaderProps) {
  return (
    <header className={`max-w-3xl ${className}`}>
      <p className="eyebrow flex items-center gap-3 text-accent-text">
        <span aria-hidden="true" className="h-0.5 w-8 bg-current" />
        {eyebrow}
      </p>
      <h2 id={titleId} className="font-display mt-5 text-title text-balance">
        {title}
      </h2>
      {intro && <p className="mt-6 max-w-2xl text-lead text-fg-muted text-pretty">{intro}</p>}
    </header>
  );
}
