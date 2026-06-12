import type { Metadata } from "next";
import { MapPin, Phone, Smartphone, Mail, Clock, Navigation } from "lucide-react";
import { AGENCY, SITE_URL, waLink } from "@/lib/agency";
import { InquiryForm } from "@/components/property/InquiryForm";
import { GoogleMap } from "@/components/map/GoogleMap";

export const metadata: Metadata = {
  title: "Contatti",
  description: `Vieni a trovarci in ${AGENCY.address}, oppure chiama il ${AGENCY.phone}. Creocasa, agenzia immobiliare a Solaro dal 1988.`,
};

const directions = `https://www.google.com/maps/dir/?api=1&destination=${AGENCY.office.lat},${AGENCY.office.lng}`;

export default function ContactPage() {
  const rows = [
    { Icon: MapPin, label: "Indirizzo", value: AGENCY.address },
    { Icon: Phone, label: "Telefono", value: AGENCY.phone, href: `tel:${AGENCY.phoneHref}` },
    {
      Icon: Smartphone,
      label: "Cellulare e WhatsApp",
      value: AGENCY.mobile,
      href: `tel:${AGENCY.mobileHref}`,
    },
    { Icon: Mail, label: "Email", value: AGENCY.email, href: `mailto:${AGENCY.email}` },
    { Icon: Clock, label: "Orari", value: "Lun-Sab · su appuntamento" },
  ];

  return (
    <div className="pt-24 md:pt-28">
      <section className="mx-auto max-w-7xl px-5 pb-20 md:px-8">
        <div className="max-w-2xl">
          <p className="eyebrow">Contatti</p>
          <h1 className="mt-4 font-display text-4xl font-semibold leading-tight text-paper md:text-6xl">
            Parliamo <em className="text-gold">di persona</em>
          </h1>
          <p className="mt-6 text-lg font-light leading-relaxed text-paper-dim">
            Siamo a Solaro, nel cuore della Brianza Ovest. Passa in agenzia,
            chiamaci o scrivici su WhatsApp: ti rispondiamo in giornata.
          </p>
        </div>

        <div className="mt-14 grid gap-12 lg:grid-cols-[1fr_minmax(380px,460px)] lg:gap-16">
          {/* Left: details + map */}
          <div>
            <dl className="divide-y divide-line-soft border-y hairline">
              {rows.map(({ Icon, label, value, href }) => (
                <div key={label} className="flex items-center gap-4 py-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold/12 text-gold">
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-xs uppercase tracking-wider text-mist">{label}</dt>
                    <dd className="mt-0.5 text-paper">
                      {href ? (
                        <a href={href} className="transition-colors hover:text-gold">
                          {value}
                        </a>
                      ) : (
                        value
                      )}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={waLink("Buongiorno, vi contatto dal sito Creocasa.")}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-gold px-6 py-3 text-sm font-medium text-ink transition-colors hover:bg-gold-bright"
              >
                Scrivici su WhatsApp
              </a>
              <a
                href={directions}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-full border hairline px-6 py-3 text-sm text-paper transition-colors hover:border-gold hover:text-gold"
              >
                <Navigation className="h-4 w-4" aria-hidden />
                Indicazioni stradali
              </a>
            </div>

            <div className="mt-8">
              <GoogleMap
                lat={AGENCY.office.lat}
                lng={AGENCY.office.lng}
                zoom={15}
                label={`Sede ${AGENCY.name}, ${AGENCY.address}`}
                height="380px"
                showDirections={false}
              />
            </div>
          </div>

          {/* Right: general contact form */}
          <div className="lg:sticky lg:top-28 lg:h-fit">
            <InquiryForm heading="Scrivici un messaggio" propertyUrl={`${SITE_URL}/contatti`} />
          </div>
        </div>
      </section>
    </div>
  );
}
