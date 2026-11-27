"use client";

import { useState } from "react";
import type { LeadMagnetContent } from "@/content/types";
import { buildWhatsAppUrl, openWhatsApp } from "@/lib/whatsapp";
import { buildWaitlistMessage } from "@/lib/waitlist";
import { LeadForm } from "@/components/forms/LeadForm";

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
  const [opened, setOpened] = useState(false);

  return (
    <LeadForm
      content={content}
      privacyHref={privacyHref}
      submitSrSuffix="(abre o WhatsApp)"
      onInvalid={() => setOpened(false)}
      onValid={(data) => {
        openWhatsApp(buildWhatsAppUrl(whatsapp, buildWaitlistMessage(content.message, content.phoneLine, data)));
        setOpened(true);
      }}
      status={opened && <p className="rounded-sm border border-line-strong p-4 font-semibold">{content.opened}</p>}
    />
  );
}
