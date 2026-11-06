import Link from "next/link";
import type { MouseEventHandler } from "react";
import type { ResolvedCta } from "@/lib/cta";

type Variant = "primary" | "secondary" | "inverse";

type Size = "md" | "sm";

const base =
  "group inline-flex items-center justify-center gap-3 rounded-sm font-bold leading-tight transition-[background-color,color,border-color,transform] duration-200 ease-out active:scale-[0.98]";

const sizes: Record<Size, string> = {
  md: "min-h-12 px-6 py-3 text-base",
  sm: "min-h-11 px-5 py-2 text-sm",
};

const variants: Record<Variant, string> = {
  // Vermelho da marca com texto preto (5,25:1); no hover, branco (21:1).
  primary: "bg-brand text-on-brand hover:bg-white hover:text-black",
  secondary: "border border-line-strong text-fg hover:border-fg",
  // Para fundos vermelhos, onde o botão primário desapareceria.
  inverse: "bg-black text-white hover:bg-white hover:text-black",
};

interface ButtonLinkProps {
  cta: ResolvedCta;
  variant?: Variant;
  size?: Size;
  className?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}

export function ButtonLink({ cta, variant = "primary", size = "md", className = "", onClick }: ButtonLinkProps) {
  const classes = `${base} ${sizes[size]} ${variants[variant]} ${className}`;

  if (cta.external) {
    return (
      <a href={cta.href} target="_blank" rel="noopener noreferrer" className={classes} onClick={onClick}>
        <span>{cta.label}</span>
        <span className="sr-only">(abre em nova aba)</span>
        <ArrowIcon />
      </a>
    );
  }

  return (
    <Link href={cta.href} className={classes} onClick={onClick}>
      <span>{cta.label}</span>
      <ArrowIcon />
    </Link>
  );
}

function ArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className="size-5 shrink-0 transition-transform duration-200 ease-out group-hover:translate-x-1"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M3 10h13M11 4.5 16.5 10 11 15.5" strokeLinecap="square" />
    </svg>
  );
}
