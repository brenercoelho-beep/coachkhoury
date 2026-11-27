"use client";

import Link from "next/link";
import { useId, useState, type FormEvent, type ReactNode } from "react";
import type { LeadFormFields } from "@/content/types";
import { WAITLIST_NAME_MAX, validateWaitlist, type WaitlistData, type WaitlistField } from "@/lib/waitlist";
import { FieldError } from "@/components/ui/FieldError";

const fieldClass =
  "mt-2 block min-h-12 w-full rounded-sm border border-line-strong bg-surface px-4 py-3 text-base text-fg transition-colors placeholder:text-fg-muted focus:border-fg aria-[invalid=true]:border-brand";

interface LeadFormProps {
  content: LeadFormFields;
  privacyHref: string;
  /** Chamado só com nome e WhatsApp brasileiro válidos. */
  onValid: (data: WaitlistData) => void;
  /** Chamado quando o envio tem erro (ex.: para esconder um status anterior). */
  onInvalid?: () => void;
  /** Complemento lido só por leitores de tela no botão (ex.: "(abre o WhatsApp)"). */
  submitSrSuffix?: string;
  /** Região de status abaixo do botão (anunciada com aria-live). */
  status?: ReactNode;
}

/** Nome + WhatsApp, validados no navegador. Nada é enviado ao servidor: quem usa decide o que fazer com os dados. */
export function LeadForm({ content, privacyHref, onValid, onInvalid, submitSrSuffix, status }: LeadFormProps) {
  const id = useId();
  const [errors, setErrors] = useState<Partial<Record<WaitlistField, string>>>({});
  const ids = { name: `${id}-name`, whatsapp: `${id}-whatsapp`, hint: `${id}-hint`, notice: `${id}-notice` };

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = validateWaitlist({ name: String(form.get("name") ?? ""), whatsapp: String(form.get("whatsapp") ?? "") });

    if (!result.ok) {
      setErrors(result.errors);
      onInvalid?.();
      const firstInvalid = (["name", "whatsapp"] as const).find((field) => result.errors[field]);
      if (firstInvalid) document.getElementById(ids[firstInvalid])?.focus();
      return;
    }

    setErrors({});
    onValid(result.data);
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor={ids.name} className="font-semibold">
          {content.nameLabel} <span className="font-normal text-fg-muted">(obrigatório)</span>
        </label>
        <input
          id={ids.name}
          name="name"
          type="text"
          autoComplete="name"
          required
          maxLength={WAITLIST_NAME_MAX}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? `${ids.name}-error` : undefined}
          className={fieldClass}
        />
        <FieldError id={`${ids.name}-error`} message={errors.name} />
      </div>

      <div>
        <label htmlFor={ids.whatsapp} className="font-semibold">
          {content.whatsappLabel} <span className="font-normal text-fg-muted">(obrigatório)</span>
        </label>
        <input
          id={ids.whatsapp}
          name="whatsapp"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          required
          maxLength={20}
          aria-invalid={errors.whatsapp ? true : undefined}
          aria-describedby={errors.whatsapp ? `${ids.whatsapp}-error ${ids.hint}` : ids.hint}
          className={fieldClass}
        />
        <p id={ids.hint} className="mt-2 text-sm text-fg-muted">
          {content.whatsappHint}
        </p>
        <FieldError id={`${ids.whatsapp}-error`} message={errors.whatsapp} />
      </div>

      <p id={ids.notice} className="text-sm leading-relaxed text-fg-muted">
        {content.notice} Veja a{" "}
        <Link href={privacyHref} className="font-semibold text-fg underline underline-offset-4">
          Política de Privacidade
        </Link>
        .
      </p>

      <button
        type="submit"
        aria-describedby={ids.notice}
        className="inline-flex min-h-12 w-full items-center justify-center rounded-sm bg-brand px-6 py-3 font-bold text-on-brand transition-colors duration-200 hover:bg-white hover:text-black sm:w-auto"
      >
        {content.submitLabel}
        {submitSrSuffix && <span className="sr-only"> {submitSrSuffix}</span>}
      </button>

      {status !== undefined && (
        <div role="status" aria-live="polite" className="text-sm leading-relaxed">
          {status}
        </div>
      )}
    </form>
  );
}
