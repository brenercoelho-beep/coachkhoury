"use client";

import { useEffect, useState, type CSSProperties } from "react";
import type { CalculatorId } from "@/content/calculators";
import { BMI_CATEGORIES, type BmiCategoryId } from "@/lib/calculators/bmi";
import { formatNumber } from "./format";

/*
 * Visualizações construídas só com os números calculados (sem imagens). As animações de entrada são CSS
 * (`.calc-*` em globals.css) e somem com movimento reduzido; o contador numérico também.
 */

/** Conta de 0 até o valor em ~0,9 s (desaceleração no fim). Com movimento reduzido, mostra o valor direto. */
function useCountUp(target: number, duration = 900): number {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const total = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : duration;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = total === 0 ? 1 : Math.min((now - start) / total, 1);
      setValue(target * (1 - Math.pow(1 - progress, 3)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
}

interface ResultNumberProps {
  value: number;
  decimals: number;
  unit?: string;
}

/** Número grande do resultado. O valor animado é só visual; o leitor de tela recebe o valor final. */
export function ResultNumber({ value, decimals, unit }: ResultNumberProps) {
  const shown = useCountUp(value);
  return (
    <p className="calc-result-number font-display">
      <span aria-hidden="true">{formatNumber(shown, decimals)}</span>
      <span className="sr-only">{formatNumber(value, decimals)}</span>
      {unit && <span className="calc-result-unit">{unit}</span>}
    </p>
  );
}

/* ---------- IMC: escala das faixas da OMS ---------- */

const SCALE = { min: 15, max: 45 };
const toScale = (value: number) => (Math.min(Math.max(value, SCALE.min), SCALE.max) - SCALE.min) / (SCALE.max - SCALE.min);

interface BmiScaleProps {
  value: number;
  category: BmiCategoryId;
  label: string;
  names: Record<BmiCategoryId, string>;
  ranges: Record<BmiCategoryId, string>;
}

export function BmiScale({ value, category, label, names, ranges }: BmiScaleProps) {
  return (
    <figure className="calc-bmi">
      <figcaption className="eyebrow text-fg-muted">{label}</figcaption>
      <div className="calc-bmi-track" aria-hidden="true">
        {BMI_CATEGORIES.map((range) => {
          const from = toScale(Math.max(range.min, SCALE.min));
          const to = toScale(Math.min(range.max, SCALE.max));
          return (
            <span
              key={range.id}
              className="calc-bmi-segment"
              data-active={range.id === category ? "" : undefined}
              style={{ flexGrow: to - from }}
            />
          );
        })}
        <span className="calc-bmi-marker-rail" style={{ "--pos": `${toScale(value) * 100}%` } as CSSProperties}>
          <span className="calc-bmi-marker" />
        </span>
      </div>
      <div className="calc-bmi-ticks" aria-hidden="true">
        {BMI_CATEGORIES.slice(1).map((range) => (
          <span key={range.id} style={{ left: `${toScale(range.min) * 100}%` }}>
            {formatNumber(range.min, range.min % 1 ? 1 : 0)}
          </span>
        ))}
      </div>
      <ul className="calc-bmi-legend">
        {BMI_CATEGORIES.map((range) => (
          <li key={range.id} data-active={range.id === category ? "" : undefined}>
            <span>{names[range.id]}</span>
            <span className="text-fg-muted">{ranges[range.id]}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

/* ---------- Gordura estimada: anel ---------- */

const RING_RADIUS = 52;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

export function FatRing({ percent, label }: { percent: number; label: string }) {
  const offset = RING_LENGTH * (1 - percent / 100);
  return (
    <figure className="calc-ring">
      <figcaption className="sr-only">{label}</figcaption>
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r={RING_RADIUS} className="calc-ring-track" />
        <circle
          cx="60"
          cy="60"
          r={RING_RADIUS}
          className="calc-ring-fill"
          style={{ "--ring-length": RING_LENGTH, "--ring-offset": offset } as CSSProperties}
        />
      </svg>
      <div className="calc-ring-center">
        <ResultNumber value={percent} decimals={1} unit="%" />
      </div>
    </figure>
  );
}

/* ---------- Energia: basal × total ---------- */

interface EnergyBarsProps {
  bmr: number;
  tdee: number;
  label: string;
  rows: { bmr: string; tdee: string };
  unit: string;
}

export function EnergyBars({ bmr, tdee, label, rows, unit }: EnergyBarsProps) {
  const items = [
    { key: "bmr", name: rows.bmr, value: bmr, share: bmr / tdee },
    { key: "tdee", name: rows.tdee, value: tdee, share: 1 },
  ];
  return (
    <figure className="calc-energy">
      <figcaption className="sr-only">{label}</figcaption>
      {items.map((item, index) => (
        <div key={item.key} className="calc-energy-row">
          <div className="flex items-baseline justify-between gap-4">
            <span className="font-semibold">{item.name}</span>
            <span className="calc-energy-value font-display">
              {formatNumber(item.value)} <span className="text-sm font-semibold text-fg-muted">{unit}</span>
            </span>
          </div>
          <span className="calc-energy-track" aria-hidden="true">
            <span
              className="calc-energy-fill"
              data-kind={item.key}
              style={{ "--fill": item.share, animationDelay: `${index * 160}ms` } as CSSProperties}
            />
          </span>
        </div>
      ))}
    </figure>
  );
}

/* ---------- Prévias dos cards (decorativas) ---------- */

export function ToolPreview({ id }: { id: CalculatorId }) {
  if (id === "bmi") {
    return (
      <svg viewBox="0 0 160 64" aria-hidden="true" className="calc-preview calc-preview-bmi">
        {[0, 1, 2, 3, 4, 5].map((index) => (
          <rect key={index} x={4 + index * 26} y="34" width="22" height="6" className={index === 1 ? "is-active" : ""} />
        ))}
        <g className="calc-preview-marker">
          <path d="M44 26 L50 18 L56 26 Z" />
        </g>
      </svg>
    );
  }
  if (id === "bodyFat") {
    return (
      <svg viewBox="0 0 160 64" aria-hidden="true" className="calc-preview calc-preview-ring">
        <circle cx="80" cy="32" r="24" className="calc-preview-ring-track" />
        <circle cx="80" cy="32" r="24" className="calc-preview-ring-fill" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 160 64" aria-hidden="true" className="calc-preview calc-preview-bars">
      <rect x="4" y="18" width="152" height="6" className="calc-preview-bar-track" />
      <rect x="4" y="18" width="152" height="6" className="calc-preview-bar is-short" />
      <rect x="4" y="38" width="152" height="6" className="calc-preview-bar-track" />
      <rect x="4" y="38" width="152" height="6" className="calc-preview-bar is-long" />
    </svg>
  );
}
