"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Fragment, type ReactNode } from "react";

/*
 * EXPERIMENTAL (rota /hero-test). O site é exportado como estático, então a query (?mode=&format=) é lida no
 * navegador: o servidor pré-renderiza todas as variantes no build e aqui só a escolhida é montada.
 */

export interface HeroTestVariant {
  key: string;
  mode: string;
  format?: string;
  label: string;
  node: ReactNode;
}

export function HeroTestSwitch({ variants, formats }: { variants: HeroTestVariant[]; formats: string[] }) {
  const params = useSearchParams();
  const mode = params.get("mode");
  const format = params.get("format");
  const current =
    variants.find((variant) => variant.mode === mode && (!variant.format || variant.format === (format ?? "auto"))) ??
    variants.find((variant) => variant.mode === mode) ??
    variants[0];
  if (!current) return null;
  const modes = variants.filter((variant, index) => variants.findIndex((other) => other.mode === variant.mode) === index);

  return (
    <>
      {/* key: trocar só a query não remonta a árvore; sem isso o modo anterior vaza para o seguinte. */}
      <Fragment key={current.key}>{current.node}</Fragment>

      <nav
        aria-label="Modos do teste da abertura"
        className="fixed bottom-3 left-3 z-50 flex flex-wrap items-center gap-2 rounded-sm border border-line-strong bg-black/80 p-2 text-xs text-fg"
      >
        {modes.map((item) => (
          <Link
            key={item.mode}
            href={`/hero-test?mode=${item.mode}`}
            aria-current={item.mode === current.mode ? "page" : undefined}
            className="inline-flex min-h-11 items-center rounded-sm px-3 font-semibold aria-[current=page]:bg-brand aria-[current=page]:text-on-brand"
          >
            {item.label}
          </Link>
        ))}
        {current.format &&
          formats.map((item) => (
            <Link
              key={item}
              href={`/hero-test?mode=${current.mode}&format=${item}`}
              aria-current={item === current.format ? "true" : undefined}
              className="inline-flex min-h-11 items-center rounded-sm border border-line px-3 aria-[current=true]:border-fg"
            >
              {item}
            </Link>
          ))}
      </nav>
    </>
  );
}
