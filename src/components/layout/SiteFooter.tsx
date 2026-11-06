import Image from "next/image";
import Link from "next/link";
import { isPending, type MaybePending } from "@/content/pending";
import { site } from "@/content/site";
import { PendingInline } from "@/components/ui/Pending";

const networkLabel: Record<string, string> = {
  instagram: "Instagram",
  youtube: "YouTube",
  tiktok: "TikTok",
  facebook: "Facebook",
  linkedin: "LinkedIn",
  outro: "Rede social",
};

function LegalValue({ value }: { value: MaybePending<string> }) {
  return isPending(value) ? <PendingInline item={value} /> : <>{value}</>;
}

export function SiteFooter() {
  const { brand, legal } = site;
  const year = new Date().getFullYear();

  return (
    <footer className="theme-dark border-t border-line">
      <div className="container-page grid gap-12 py-16 md:grid-cols-12 md:py-20">
        <div className="md:col-span-5">
          <Image
            src={brand.logo.src}
            width={brand.logo.width}
            height={brand.logo.height}
            alt={brand.logo.alt}
            className="h-16 w-auto"
          />
          <ul aria-label="Hashtags oficiais" className="mt-6 flex flex-wrap gap-3">
            {brand.hashtags.map((tag) => (
              <li key={tag} className="font-display text-lg text-fg">
                #{tag}
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-3">
          <h2 className="eyebrow text-fg-muted">Redes sociais</h2>
          <ul className="mt-4 space-y-1">
            {brand.social.map((social) => (
              <li key={social.url}>
                <a
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 font-semibold text-fg underline-offset-4 hover:text-brand hover:underline"
                >
                  <span>
                    {networkLabel[social.network]}: {social.handle}
                  </span>
                  <span className="sr-only">(abre em nova aba)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-4">
          <h2 className="eyebrow text-fg-muted">Privacidade</h2>
          <ul className="mt-4 space-y-1">
            <li>
              <Link
                href="/politica-de-privacidade"
                className="inline-flex min-h-11 items-center font-semibold text-fg underline-offset-4 hover:text-brand hover:underline"
              >
                Política de Privacidade
              </Link>
            </li>
            <li className="text-sm leading-relaxed text-fg-muted">
              Seus dados (LGPD):{" "}
              {isPending(legal.privacyEmail) ? (
                <PendingInline item={legal.privacyEmail} />
              ) : (
                <a
                  href={`mailto:${legal.privacyEmail}`}
                  className="inline-flex min-h-11 items-center break-all font-semibold text-fg underline-offset-4 hover:text-brand hover:underline"
                >
                  {legal.privacyEmail}
                </a>
              )}
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="container-page space-y-4 py-8 text-sm leading-relaxed text-fg-muted">
          <p className="max-w-3xl">{legal.healthNotice}</p>
          <p className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-3">
            <span>
              © {year} <LegalValue value={legal.controllerName} />
            </span>
            {legal.document && (
              <>
                <span aria-hidden="true" className="hidden sm:inline">·</span>
                <span>
                  <LegalValue value={legal.document} />
                </span>
              </>
            )}
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span>
              CREF: <LegalValue value={legal.professionalRegistry} />
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
