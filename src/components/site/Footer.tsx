import Link from "next/link";
import { AGENCY } from "@/lib/agency";
import { Logo } from "./Logo";

const NAV = [
  { href: "/immobili", label: "Immobili in vendita" },
  { href: "/immobili/mappa", label: "Cerca sulla mappa" },
  { href: "/vendi", label: "Vendi casa" },
  { href: "/cerca-casa", label: "Cerca casa" },
  { href: "/calcola-mutuo", label: "Calcola il mutuo" },
  { href: "/preferiti", label: "I tuoi preferiti" },
];

const AGENZIA = [
  { href: "/chi-siamo", label: "Chi siamo" },
  { href: "/servizi", label: "Servizi" },
  { href: "/contatti", label: "Contatti" },
  { href: "/lavora-con-noi", label: "Lavora con noi" },
];

export function Footer() {
  return (
    <footer className="print-hide border-t hairline bg-ink-deep">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-[1.4fr_1fr_1fr] md:px-8 md:py-20">
        <div>
          <Link href="/" aria-label="Creocasa, home" className="inline-flex">
            <Logo alt="" imgClassName="h-9 w-auto" />
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-mist">
            Agenzia immobiliare a Solaro dal 1988. Compravendite e locazioni a
            Solaro, Saronno, Limbiate, Ceriano Laghetto, Cogliate, Cesate e
            Caronno Pertusella.
          </p>
          <p className="mt-6 text-sm leading-relaxed text-paper-dim">
            {AGENCY.legalName}
            <br />
            {AGENCY.address}
          </p>
        </div>

        <nav aria-label="Immobili">
          <p className="eyebrow">Immobili</p>
          <ul className="mt-5 space-y-3">
            {NAV.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="text-sm text-paper-dim transition-colors duration-200 hover:text-gold"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="eyebrow">Agenzia</p>
          <ul className="mt-5 space-y-3">
            {AGENZIA.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="text-sm text-paper-dim transition-colors duration-200 hover:text-gold"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="eyebrow mt-8">Contatti</p>
          <ul className="mt-5 space-y-3 text-sm text-paper-dim">
            <li>
              <a href={`tel:${AGENCY.phoneHref}`} className="transition-colors hover:text-gold">
                Tel. {AGENCY.phone}
              </a>
            </li>
            <li>
              <a href={`tel:${AGENCY.mobileHref}`} className="transition-colors hover:text-gold">
                Cell. {AGENCY.mobile}
              </a>
            </li>
            <li>
              <a href={`mailto:${AGENCY.email}`} className="transition-colors hover:text-gold">
                {AGENCY.email}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t hairline">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-6 text-xs text-mist md:flex-row md:items-center md:justify-between md:px-8">
          <p>
            © {new Date().getFullYear()} {AGENCY.name} · Agenzia immobiliare dal{" "}
            {AGENCY.foundedYear}
          </p>
          <p className="flex gap-5">
            <Link href="/privacy" className="transition-colors hover:text-paper-dim">
              Privacy
            </Link>
            <Link href="/cookie-policy" className="transition-colors hover:text-paper-dim">
              Cookie policy
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
