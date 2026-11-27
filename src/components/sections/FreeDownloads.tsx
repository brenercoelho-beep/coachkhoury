"use client";

import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { LeadMagnetContent, Planilha, PlanilhaAudience } from "@/content/types";
import {
  buildDownloadMessage,
  firstName,
  parseStoredLead,
  readStoredLead,
  saveStoredLead,
  subscribeStoredLead,
} from "@/lib/free-downloads";
import { buildWhatsAppUrl, openWhatsApp } from "@/lib/whatsapp";
import { LeadForm } from "@/components/forms/LeadForm";

/** Planilha com arquivo conferido no build. */
export interface AvailablePlanilha extends Planilha {
  /** Ex.: "PDF · 53 KB". */
  fileLabel: string;
}

interface FreeDownloadsProps {
  content: LeadMagnetContent["downloads"];
  offerName: string;
  planilhas: AvailablePlanilha[];
  /** Número oficial do Coach (DDI + DDD + número). */
  whatsapp: string;
  privacyHref: string;
}

const serverSnapshot = () => null;

/**
 * Etapa 1: nome + WhatsApp liberam os downloads (guardados só nesta aba, via sessionStorage).
 * Etapa 2: seletor Feminino/Masculino e cartões de download.
 * Etapa 3: depois de baixar, botão para avisar o Coach no WhatsApp. O WhatsApp nunca abre sozinho no clique do
 * download: o navegador bloquearia a aba nova e ainda poderia interromper o download.
 */
export function FreeDownloads({ content, offerName, planilhas, whatsapp, privacyHref }: FreeDownloadsProps) {
  const id = useId();
  const raw = useSyncExternalStore(subscribeStoredLead, readStoredLead, serverSnapshot);
  const lead = useMemo(() => parseStoredLead(raw), [raw]);

  const audiences = useMemo(
    () => [...new Set(planilhas.map((planilha) => planilha.audience))] as PlanilhaAudience[],
    [planilhas],
  );
  const [audience, setAudience] = useState<PlanilhaAudience | undefined>(audiences[0]);
  const [downloaded, setDownloaded] = useState<ReadonlySet<string>>(() => new Set());
  const [started, setStarted] = useState<AvailablePlanilha | null>(null);

  const headingRef = useRef<HTMLHeadingElement>(null);
  const startedRef = useRef<HTMLDivElement>(null);
  // Foco só depois de uma ação da pessoa (liberar / alterar dados), nunca ao restaurar a sessão no carregamento.
  const focusAfterChange = useRef(false);

  useEffect(() => {
    if (!focusAfterChange.current) return;
    focusAfterChange.current = false;
    headingRef.current?.focus();
  }, [lead]);

  useEffect(() => {
    if (!started) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    startedRef.current?.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
  }, [started]);

  const visible = planilhas.filter((planilha) => planilha.audience === audience);

  if (!lead) {
    return (
      <>
        <h3 ref={headingRef} tabIndex={-1} className="font-display text-subtitle outline-none">
          {offerName}
        </h3>
        <p className="mt-3 leading-relaxed text-fg-muted">{content.unlock.text}</p>
        <div className="mt-8">
          <LeadForm
            content={content.unlock}
            privacyHref={privacyHref}
            onValid={(data) => {
              focusAfterChange.current = true;
              saveStoredLead(data);
            }}
          />
        </div>
      </>
    );
  }

  return (
    <>
      <h3 ref={headingRef} tabIndex={-1} className="font-display text-subtitle text-balance outline-none">
        {content.unlockedTitle.replace("{nome}", firstName(lead.name))}
      </h3>
      <p className="mt-3 leading-relaxed text-fg-muted">
        {content.unlockedText}{" "}
        <button
          type="button"
          onClick={() => {
            focusAfterChange.current = true;
            setStarted(null);
            saveStoredLead(null);
          }}
          className="inline-flex min-h-11 items-center font-semibold text-fg underline underline-offset-4"
        >
          {content.changeData}
        </button>
      </p>

      {audiences.length > 1 && (
        <div className="mt-8">
          <p id={`${id}-audience`} className="eyebrow text-fg-muted">
            {content.audienceLabel}
          </p>
          <div role="group" aria-labelledby={`${id}-audience`} className="mt-3 grid grid-cols-2 gap-1 rounded-sm border border-line p-1">
            {audiences.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={audience === option}
                onClick={() => {
                  setAudience(option);
                  // O aviso fala da planilha baixada; com a outra versão na tela, ele confundiria.
                  if (option !== audience) setStarted(null);
                }}
                className="min-h-11 rounded-sm px-4 font-semibold text-fg-muted transition-colors duration-200 hover:text-fg aria-pressed:bg-fg aria-pressed:text-surface"
              >
                {content.audiences[option].label}
              </button>
            ))}
          </div>
        </div>
      )}

      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {visible.map((planilha) => {
          const modality = content.modalities[planilha.modality];
          const isDownloaded = downloaded.has(planilha.id);
          return (
            <li key={planilha.id} className="flex flex-col rounded-sm border border-line bg-surface p-5 md:p-6">
              <p className="eyebrow flex items-center justify-between gap-3 text-fg-muted">
                <span className="text-fg">{content.duration}</span>
                <span>{planilha.fileLabel}</span>
              </p>
              <h4 className="pv-card-title font-display mt-8">{modality.label}</h4>
              <p className="mt-2 text-sm font-semibold">{content.audiences[planilha.audience].adjective}</p>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-fg-muted">{modality.description}</p>
              <a
                href={planilha.href}
                download={planilha.downloadName}
                onClick={() => {
                  setDownloaded((current) => new Set(current).add(planilha.id));
                  setStarted(planilha);
                }}
                className="mt-6 inline-flex min-h-12 items-center justify-center gap-3 rounded-sm bg-brand px-5 py-3 font-bold text-on-brand transition-colors duration-200 hover:bg-white hover:text-black"
              >
                <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M10 3v10M5.5 8.5 10 13l4.5-4.5M4 16.5h12" strokeLinecap="square" />
                </svg>
                {content.downloadLabel}
                <span className="sr-only">: {planilha.title}</span>
              </a>
              {isDownloaded && (
                <p className="mt-3 flex items-center justify-center gap-2 text-sm text-fg-muted">
                  <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 text-fg" fill="none" stroke="currentColor" strokeWidth="2.25">
                    <path d="m3 8.5 3.2 3L13 4.5" />
                  </svg>
                  {content.downloadedLabel}
                </p>
              )}
            </li>
          );
        })}
      </ul>

      {/* Só o título fica na região live: os controles abaixo não devem ser lidos a cada download. */}
      <div ref={startedRef} className="scroll-mb-24">
        <p role="status" aria-live="polite" className="sr-only">
          {started ? content.startedTitle.replace("{planilha}", started.title) : ""}
        </p>
        {started && (
          <div className="mt-6 border-l-2 border-brand bg-surface p-5 md:p-6">
            <p aria-hidden="true" className="font-semibold">
              {content.startedTitle.replace("{planilha}", started.title)}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-fg-muted">{content.startedText}</p>
            <button
              type="button"
              onClick={() =>
                openWhatsApp(buildWhatsAppUrl(whatsapp, buildDownloadMessage(content.message, content.phoneLine, lead, started.title)))
              }
              className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-sm bg-white px-5 py-3 font-bold text-black transition-colors duration-200 hover:bg-brand hover:text-on-brand sm:w-auto"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 20l1.3-3.9A8 8 0 1 1 8 18.8L4 20Z" strokeLinejoin="round" />
              </svg>
              {content.notifyLabel}
              <span className="sr-only"> (abre o WhatsApp)</span>
            </button>
            <p className="mt-4 text-sm text-fg-muted">
              {content.retryText}{" "}
              <a
                href={started.href}
                download={started.downloadName}
                className="inline-flex min-h-11 items-center font-semibold text-fg underline underline-offset-4"
              >
                {content.retryLabel}
              </a>
            </p>
          </div>
        )}
      </div>
    </>
  );
}
