import { Hero } from "@/components/marketing/Hero";
import { StatsStrip } from "@/components/marketing/StatsStrip";
import { FeaturedProperties } from "@/components/marketing/FeaturedProperties";
import { ZoneGrid, type ZoneEntry } from "@/components/marketing/ZoneGrid";
import { ProcessSteps } from "@/components/marketing/ProcessSteps";
import { Testimonials } from "@/components/marketing/Testimonials";
import { CtaBanner } from "@/components/marketing/CtaBanner";
import {
  getAvailable,
  getFeatured,
  getSoldCount,
  getCitiesWithCount,
  getTestimonials,
} from "@/lib/data";
import { AGENCY, CORE_ZONES, SITE_URL } from "@/lib/agency";

const orgJsonLd = (reviewCount: number) => ({
  "@context": "https://schema.org",
  "@type": "RealEstateAgent",
  name: AGENCY.name,
  legalName: AGENCY.legalName,
  url: SITE_URL,
  telephone: AGENCY.phoneHref,
  email: AGENCY.email,
  foundingDate: String(AGENCY.foundedYear),
  address: {
    "@type": "PostalAddress",
    streetAddress: "Via Pertini 2",
    postalCode: "20020",
    addressLocality: "Solaro",
    addressRegion: "MI",
    addressCountry: "IT",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: AGENCY.office.lat,
    longitude: AGENCY.office.lng,
  },
  areaServed: CORE_ZONES.map((city) => ({ "@type": "City", name: city })),
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: AGENCY.googleRating.replace(",", "."),
    reviewCount,
  },
});

export default async function HomePage() {
  const available = await getAvailable();
  const featured = await getFeatured();
  const heroProperty =
    featured.find((p) => p.slug.includes("misinto")) ?? featured[0] ?? available[0];

  const counts = await getCitiesWithCount();
  const reviews = await getTestimonials();
  const zones: ZoneEntry[] = CORE_ZONES.map((city) => {
    const entry = counts.find((c) => c.city === city);
    const sample = available.find((p) => p.city === city);
    return {
      city,
      province: entry?.province ?? "MI",
      count: entry?.count ?? 0,
      cover: sample?.cover ?? null,
    };
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(orgJsonLd(reviews.length)).replace(/</g, "\\u003c"),
        }}
      />
      <Hero property={heroProperty} />
      <StatsStrip activeCount={available.length} soldCount={await getSoldCount()} />
      <FeaturedProperties
        properties={[heroProperty, ...featured.filter((p) => p.slug !== heroProperty.slug)].slice(0, 5)}
      />
      <ZoneGrid zones={zones} />
      <ProcessSteps />
      <Testimonials />
      <CtaBanner />
    </>
  );
}
