"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import type { ImageAsset, NavItem } from "@/content/types";
import type { ResolvedCta } from "@/lib/cta";
import { ButtonLink } from "@/components/ui/ButtonLink";

interface MobileMenuProps {
  items: NavItem[];
  cta: ResolvedCta;
  logo: ImageAsset;
}

const SCROLL_LOCK_CLASS = "overflow-hidden";

/**
 * Menu mobile com `<dialog>` nativo: `showModal()` torna o resto da página inerte,
 * `Esc` fecha e o foco volta ao botão que abriu.
 */
export function MobileMenu({ items, cta, logo }: MobileMenuProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  function openMenu() {
    dialogRef.current?.showModal();
    document.documentElement.classList.add(SCROLL_LOCK_CLASS);
    setOpen(true);
  }

  // Destrava a rolagem antes de fechar: o link âncora clicado precisa conseguir rolar a página.
  function closeMenu() {
    document.documentElement.classList.remove(SCROLL_LOCK_CLASS);
    dialogRef.current?.close();
  }

  function handleClose() {
    document.documentElement.classList.remove(SCROLL_LOCK_CLASS);
    setOpen(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={openMenu}
        aria-expanded={open}
        aria-controls="menu-mobile"
        className="inline-flex size-11 shrink-0 items-center justify-center rounded-sm border border-line-strong text-fg transition-colors hover:border-fg lg:hidden"
      >
        <span className="sr-only">Abrir menu</span>
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 7h18M3 12h18M3 17h18" strokeLinecap="square" />
        </svg>
      </button>

      <dialog
        id="menu-mobile"
        ref={dialogRef}
        aria-label="Menu"
        onClose={handleClose}
        className="mobile-menu theme-dark fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none p-0 backdrop:bg-black"
      >
        <div className="container-page flex min-h-full flex-col pb-[max(2rem,env(safe-area-inset-bottom))]">
          <div className="flex h-[var(--header-height)] items-center justify-between">
            <Image src={logo.src} width={logo.width} height={logo.height} alt="" className="h-10 w-auto" />
            <button
              type="button"
              onClick={closeMenu}
              className="inline-flex size-11 items-center justify-center rounded-sm border border-line-strong text-fg transition-colors hover:border-fg"
            >
              <span className="sr-only">Fechar menu</span>
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 5l14 14M19 5 5 19" strokeLinecap="square" />
              </svg>
            </button>
          </div>

          <nav aria-label="Principal" className="mt-10 flex-1">
            <ul className="border-t border-line">
              {items.map((item, index) => (
                <li key={item.href} className="border-b border-line">
                  <Link
                    href={item.href}
                    onClick={closeMenu}
                    className="flex min-h-16 items-center gap-5 py-3 text-subtitle font-display text-fg transition-colors hover:text-brand"
                  >
                    <span aria-hidden="true" className="eyebrow w-6 text-fg-muted">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <ButtonLink cta={cta} onClick={closeMenu} className="mt-10 w-full" />
        </div>
      </dialog>
    </>
  );
}
