"use client";

import Link from "next/link";
import { useId, useState, type FormEvent } from "react";
import type { LeadMagnetContent } from "@/content/types";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { WAITLIST_NAME_MAX, buildWaitlistMessage, validateWaitlist, type WaitlistField } from "@/lib/waitlist";
import { FieldError } from "@/components/ui/FieldError";

const fieldClass =
  "mt-2 block min-h-12 w-full rounded-sm border border-line-strong bg-surface px-4 py-3 text-base text-fg transition-colors placeholder:text-fg-muted focus:border-fg aria-[invalid=true]:border-brand";

interface WaitlistFormProps {
  content: LeadMagnetContent["comingSoon"];
  /** Número oficial do Coach (DDI + DDD + número). */
  whatsapp: string;
  privacyHref: string;
}

/**
 * "Em breve": nome + WhatsApp viram uma mensagem pré-preenchida para o Coach. Nada é enviado ao servidor nem
 * guardado; a pessoa vê a mensagem no WhatsApp e decide se envia.
 */
export function WaitlistForm({ content, whatsapp, privacyHref }: WaitlistFormProps) {
  const id = useId();
  const [errors, setErrors] = useState<Partial<Record<WaitlistField, string>>>({});
  const [opened, setOpened] = useState(false);
  const ids = { name: `${id}-name`, whatsapp: `${id}-whatsapp`, hint: `${id}-hint`, notice: `${id}-notice` };

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = validateWaitlist({ name: String(form.get("name") ?? ""), whatsapp: String(form.get("whatsapp") ?? "") });

    if (!result.ok) {
      setErrors(result.errors);
      setOpened(false);
      const firstInvalid = (["name", "whatsapp"] as const).find((field) => result.errors[field]);
      if (firstInvalid) document.getElementById(ids[firstInvalid])?.focus();
      return;
    }

    setErrors({});
    const url = buildWhatsAppUrl(whatsapp, buildWaitlistMessage(content.message, content.phoneLine, result.data));
    // Nova aba no desktop; se o navegador bloquear, abre na mesma aba (no celular, o app do WhatsApp assume).
    if (!window.open(url, "_blank", "noopener,noreferrer")) window.location.href = url;
    setOpened(true);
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
        <span className="sr-only"> (abre o WhatsApp)</span>
      </button>

      <div role="status" aria-live="polite" className="text-sm leading-relaxed">
        {opened && <p className="rounded-sm border border-line-strong p-4 font-semibold">{content.opened}</p>}
      </div>
    </form>
  );
}
