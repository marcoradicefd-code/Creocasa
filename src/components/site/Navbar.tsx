"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X, Phone } from "lucide-react";
import { cn, EASE_OUT_STRONG } from "@/lib/utils";
import { AGENCY } from "@/lib/agency";
import { Logo } from "./Logo";

const LINKS = [
  { href: "/immobili", label: "Immobili" },
  { href: "/vendi", label: "Vendi casa" },
  { href: "/servizi", label: "Servizi" },
  { href: "/chi-siamo", label: "Chi siamo" },
  { href: "/contatti", label: "Contatti" },
  { href: "/lavora-con-noi", label: "Lavora con noi" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  // Dialog-like menu: Escape closes, focus moves in on open and back to the
  // toggle on close, and Tab is trapped within the overlay.
  useEffect(() => {
    if (!open) {
      // Restore focus to the toggle only when closing (not on initial mount).
      if (wasOpen.current) toggleRef.current?.focus();
      wasOpen.current = false;
      return;
    }
    wasOpen.current = true;
    const node = menuRef.current;
    const focusables = node
      ? Array.from(node.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'))
      : [];
    focusables[0]?.focus();

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
      if (e.key !== "Tab" || focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header className="print-hide fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:px-6 md:px-8 md:pt-6">
      <a
        href="#contenuto"
        className="sr-only focus:not-sr-only focus:absolute focus:left-6 focus:top-6 focus:z-50 focus:rounded-lg focus:bg-gold focus:px-4 focus:py-2 focus:text-ink"
      >
        Vai al contenuto
      </a>

      <div className="liquid-glass relative z-50 mx-auto flex max-w-7xl items-center justify-between rounded-xl px-4 py-2.5 md:px-5">
        <Link
          href="/"
          className="flex items-center rounded-lg transition-opacity duration-200 hover:opacity-90 focus-visible:opacity-90"
          aria-label="Creocasa, home"
        >
          <Logo alt="" priority imgClassName="h-7 w-auto md:h-[1.9rem]" />
        </Link>

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Principale">
          {LINKS.map((l) => {
            const active = pathname === l.href || pathname.startsWith(l.href + "/");
            return (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  "relative text-sm transition-colors duration-200",
                  active ? "text-gold" : "text-paper-dim hover:text-paper",
                )}
                aria-current={active ? "page" : undefined}
              >
                {l.label}
                {active ? (
                  <span className="absolute -bottom-1.5 left-0 h-px w-full bg-gold" aria-hidden />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/vendi"
            className="hidden rounded-lg bg-gold px-5 py-2 text-sm font-medium text-ink transition-colors duration-200 hover:bg-gold-bright sm:inline-flex"
          >
            Valuta la tua casa
          </Link>
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-paper transition-colors hover:bg-paper/10 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Chiudi il menu" : "Apri il menu"}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.nav
            ref={menuRef}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: EASE_OUT_STRONG }}
            className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-ink pt-24 lg:hidden"
            aria-label="Menu mobile"
          >
            <div className="flex flex-1 flex-col gap-1 px-6">
              {LINKS.map((l, i) => (
                <motion.div
                  key={l.href}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.04 * i, duration: 0.25, ease: EASE_OUT_STRONG }}
                >
                  <Link
                    href={l.href}
                    className="block border-b hairline py-4 font-display text-3xl font-medium text-paper"
                  >
                    {l.label}
                  </Link>
                </motion.div>
              ))}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.28, duration: 0.25 }}
                className="mt-8 flex flex-col gap-3 pb-10"
              >
                <Link
                  href="/vendi"
                  className="rounded-lg bg-gold px-6 py-3.5 text-center text-base font-medium text-ink"
                >
                  Valuta la tua casa
                </Link>
                <a
                  href={`tel:${AGENCY.phoneHref}`}
                  className="flex items-center justify-center gap-2 rounded-lg border hairline px-6 py-3.5 text-base text-paper"
                >
                  <Phone className="h-4 w-4 text-gold" />
                  {AGENCY.phone}
                </a>
              </motion.div>
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
