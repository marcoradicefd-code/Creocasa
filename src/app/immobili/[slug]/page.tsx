import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, MapPin, Phone, Hash } from "lucide-react";
import { getAvailable, getBySlug, getSimilar } from "@/lib/data";
import { formatPrice, formatNumber, TYPE_LABEL } from "@/lib/format";
import { AGENCY, SITE_URL, waLink } from "@/lib/agency";
import { Gallery } from "@/components/property/Gallery";
import { EnergyBadge } from "@/components/property/EnergyBadge";
import { MortgageCalc } from "@/components/property/MortgageCalc";
import { ShareActions } from "@/components/property/ShareActions";
import { InquiryForm } from "@/components/property/InquiryForm";
import { FavoriteButton } from "@/components/property/FavoriteButton";
import { PropertyCard } from "@/components/property/PropertyCard";
import { GoogleMap } from "@/components/map/GoogleMap";

export async function generateStaticParams() {
  return (await getAvailable()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const p = await getBySlug(slug);
  if (!p) return { title: "Immobile non trovato" };

  const description =
    p.description?.slice(0, 155).trim() ??
    `${TYPE_LABEL[p.type]} in vendita a ${p.city} (${p.province}). ${formatPrice(p.price)}.`;
  const url = `${SITE_URL}/immobili/${p.slug}`;

  return {
    title: p.shortTitle,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: `${p.shortTitle} · ${formatPrice(p.price)}`,
      description,
      url,
      type: "website",
      images: p.cover ? [{ url: p.cover, width: 1200, height: 900, alt: p.title }] : [],
    },
  };
}

const SCHEMA_TYPE: Record<string, string> = {
  apartment: "Apartment",
  villa: "SingleFamilyResidence",
  new_construction: "SingleFamilyResidence",
  commercial: "Place",
};

export default async function PropertyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = await getBySlug(slug);
  if (!p) notFound();

  const url = `${SITE_URL}/immobili/${p.slug}`;
  const similar = await getSimilar(p, 3);

  const specs: { label: string; value: string }[] = [
    { label: "Tipologia", value: TYPE_LABEL[p.type] },
    { label: "Comune", value: `${p.city} (${p.province})` },
    p.surfaceSqm ? { label: "Superficie", value: `${p.surfaceSqm} m²` } : null,
    p.gardenSqm ? { label: "Giardino", value: `${p.gardenSqm} m²` } : null,
    p.rooms ? { label: "Locali", value: String(p.rooms) } : null,
    p.baths ? { label: "Bagni", value: String(p.baths) } : null,
    p.pricePerSqm
      ? { label: "Prezzo al m²", value: `€ ${formatNumber(p.pricePerSqm)}` }
      : null,
    p.availability ? { label: "Disponibilità", value: p.availability } : null,
  ].filter((x): x is { label: string; value: string } => x !== null);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": SCHEMA_TYPE[p.type] ?? "Residence",
    name: p.title,
    description: p.description ?? undefined,
    url,
    image: p.cover
      ? p.cover.startsWith("http")
        ? p.cover
        : `${SITE_URL}${p.cover}`
      : undefined,
    numberOfRooms: p.rooms ?? undefined,
    floorSize: p.surfaceSqm
      ? { "@type": "QuantitativeValue", value: p.surfaceSqm, unitCode: "MTK" }
      : undefined,
    address: {
      "@type": "PostalAddress",
      addressLocality: p.city,
      addressRegion: p.province,
      addressCountry: "IT",
    },
    geo:
      p.lat && p.lng
        ? { "@type": "GeoCoordinates", latitude: p.lat, longitude: p.lng }
        : undefined,
    ...(p.price
      ? {
          offers: {
            "@type": "Offer",
            price: p.price,
            priceCurrency: "EUR",
            availability: "https://schema.org/InStock",
            seller: { "@type": "RealEstateAgent", name: AGENCY.name },
          },
        }
      : {}),
  };

  const waMessage = `Buongiorno, vorrei informazioni sull'immobile "${p.shortTitle}" (rif. ${p.code ?? p.slug}). ${url}`;

  return (
    <article className="pb-24 pt-24 md:pt-28">
      <script
        type="application/ld+json"
        // Escape "<" so a "</script>" inside a description can't break out of the tag.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <div className="mx-auto max-w-7xl px-5 md:px-8">
        {/* Breadcrumb */}
        <nav aria-label="Percorso" className="flex flex-wrap items-center gap-1.5 text-xs text-mist">
          <Link href="/" className="transition-colors hover:text-paper-dim">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden />
          <Link href="/immobili" className="transition-colors hover:text-paper-dim">
            Immobili
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden />
          <span className="text-paper-dim">{p.shortTitle}</span>
        </nav>

        {/* Title row */}
        <header className="mt-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div className="max-w-3xl">
            <p className="eyebrow">{TYPE_LABEL[p.type]} in vendita</p>
            <h1 className="mt-3 font-display text-3xl font-semibold leading-tight text-paper md:text-5xl">
              {p.shortTitle}
            </h1>
            <p className="mt-3 flex items-center gap-2 text-sm text-mist">
              <MapPin className="h-4 w-4 text-gold" aria-hidden />
              {p.city} ({p.province})
              {p.code ? (
                <span className="ml-2 flex items-center gap-1 text-mist/70">
                  <Hash className="h-3.5 w-3.5" aria-hidden />
                  {p.code}
                </span>
              ) : null}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <p className="font-display text-3xl font-semibold tabular-nums text-gold md:text-4xl">
              {formatPrice(p.price)}
            </p>
            <FavoriteButton
              slug={p.slug}
              className="relative right-0 top-0 border hairline bg-surface"
            />
          </div>
        </header>

        <div className="mt-8">
          <Gallery images={p.images} title={p.title} />
        </div>

        {/* Body: content + sticky sidebar */}
        <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_minmax(340px,380px)] lg:gap-14">
          <div className="min-w-0 space-y-12">
            {p.description ? (
              <section>
                <h2 className="font-display text-2xl font-semibold text-paper">
                  Descrizione
                </h2>
                <span className="mt-4 block h-px w-12 bg-gold" aria-hidden />
                <div className="mt-5 space-y-4 text-[0.95rem] leading-relaxed text-paper-dim">
                  {p.description.split(/\n{2,}|\n/).filter(Boolean).map((para, i) => (
                    <p key={i}>{para.trim()}</p>
                  ))}
                </div>
              </section>
            ) : null}

            <section>
              <h2 className="font-display text-2xl font-semibold text-paper">
                Caratteristiche
              </h2>
              <span className="mt-4 block h-px w-12 bg-gold" aria-hidden />
              <dl className="mt-5 grid grid-cols-1 gap-x-10 sm:grid-cols-2">
                {specs.map((s) => (
                  <div
                    key={s.label}
                    className="flex items-center justify-between gap-4 border-b hairline py-3.5"
                  >
                    <dt className="text-sm text-mist">{s.label}</dt>
                    <dd className="text-right text-sm font-medium text-paper">
                      {s.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            <section>
              <h2 className="font-display text-2xl font-semibold text-paper">
                Efficienza energetica
              </h2>
              <span className="mt-4 block h-px w-12 bg-gold" aria-hidden />
              <div className="mt-5 max-w-md">
                <EnergyBadge value={p.energyClass} kwh={p.energyKwh} />
              </div>
            </section>

            {p.lat && p.lng ? (
              <section>
                <h2 className="font-display text-2xl font-semibold text-paper">Posizione</h2>
                <span className="mt-4 block h-px w-12 bg-gold" aria-hidden />
                <p className="mt-4 text-sm text-mist">
                  Zona di {p.city} ({p.province}). La posizione esatta viene
                  comunicata in fase di appuntamento.
                </p>
                <div className="mt-5">
                  <GoogleMap
                    lat={p.lat}
                    lng={p.lng}
                    zoom={14}
                    label={`Mappa di ${p.shortTitle}`}
                    height="420px"
                  />
                </div>
              </section>
            ) : null}

            <section>
              <h2 className="font-display text-2xl font-semibold text-paper">
                Simula il mutuo
              </h2>
              <span className="mt-4 block h-px w-12 bg-gold" aria-hidden />
              <div className="mt-5">
                <MortgageCalc price={p.price} />
              </div>
            </section>

            <ShareActions title={p.shortTitle} url={url} />
          </div>

          {/* Sidebar */}
          <aside className="lg:sticky lg:top-28 lg:h-fit lg:self-start">
            <div className="space-y-5">
              <div className="rounded-2xl border hairline bg-surface p-6">
                <p className="text-sm text-paper-dim">Interessato a questo immobile?</p>
                <p className="mt-1 font-display text-xl font-semibold text-paper">
                  Parla con {AGENCY.name}
                </p>
                <p className="mt-3 text-xs leading-relaxed text-mist">
                  Agenzia a Solaro dal {AGENCY.foundedYear}. Ti rispondiamo in
                  giornata, anche su WhatsApp.
                </p>
                <div className="mt-5 flex flex-col gap-2.5">
                  <a
                    href={waLink(waMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-gold py-3 text-center text-sm font-medium text-ink transition-colors hover:bg-gold-bright"
                  >
                    Scrivi su WhatsApp
                  </a>
                  <a
                    href={`tel:${AGENCY.mobileHref}`}
                    className="flex items-center justify-center gap-2 rounded-full border hairline py-3 text-sm text-paper transition-colors hover:border-gold hover:text-gold"
                  >
                    <Phone className="h-4 w-4" aria-hidden />
                    {AGENCY.mobile}
                  </a>
                </div>
              </div>

              <InquiryForm propertyTitle={p.shortTitle} propertyUrl={url} />
            </div>
          </aside>
        </div>
      </div>

      {/* Similar */}
      {similar.length > 0 ? (
        <section className="mt-24 border-t hairline">
          <div className="mx-auto max-w-7xl px-5 pt-16 md:px-8">
            <p className="eyebrow">Potrebbero interessarti</p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-paper md:text-4xl">
              Immobili <em className="text-gold">simili</em>
            </h2>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {similar.map((s) => (
                <PropertyCard key={s.slug} property={s} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </article>
  );
}
