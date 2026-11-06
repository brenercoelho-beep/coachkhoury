import Image from "next/image";
import Link from "next/link";
import { site } from "@/content/site";
import { siteCta } from "@/lib/site-cta";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { MobileMenu } from "./MobileMenu";

export function SiteHeader() {
  const cta = siteCta(site.headerCta);
  const { logo } = site.brand;

  return (
    <header className="site-header theme-dark sticky top-0 z-40 border-b border-line">
      <div className="container-page flex h-[var(--header-height)] items-center justify-between gap-6">
        <Link href="/#topo" className="-my-1 shrink-0 py-1">
          <Image
            src={logo.src}
            width={logo.width}
            height={logo.height}
            alt={`${logo.alt} — início`}
            priority
            className="h-10 w-auto lg:h-12"
          />
        </Link>

        <nav aria-label="Principal" className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {site.navigation.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="relative inline-flex min-h-11 items-center text-sm font-semibold text-fg-muted transition-colors duration-200 hover:text-fg after:absolute after:inset-x-0 after:bottom-2 after:h-px after:origin-left after:scale-x-0 after:bg-brand after:transition-transform after:duration-300 hover:after:scale-x-100"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden md:block">
            <ButtonLink cta={cta} size="sm" />
          </div>
          <MobileMenu items={site.navigation} cta={cta} logo={logo} />
        </div>
      </div>
    </header>
  );
}
