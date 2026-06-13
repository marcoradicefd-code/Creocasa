import type { Metadata } from "next";
import Link from "next/link";
import { Star } from "lucide-react";
import { AGENCY, TEAM, MISSION } from "@/lib/agency";
import { getSoldCount, getAvailable } from "@/lib/data";
import { CtaBanner } from "@/components/marketing/CtaBanner";

export const metadata: Metadata = {
  title: "Chi siamo",
  description:
    "Creocasa è un gruppo immobiliare attivo a Solaro dal 1988. Conosciamo ogni strada della Brianza Ovest e mettiamo al centro le esigenze di chi compra e vende casa.",
};

export default async function AboutPage() {
  const years = new Date().getFullYear() - AGENCY.foundedYear;
  const active = (await getAvailable()).length;
  const sold = await getSoldCount();

  const facts = [
    { value: `${years}`, label: "anni di esperienza" },
    { value: `${active}`, label: "immobili in vendita" },
    { value: `${sold}+`, label: "venduti di recente" },
    { value: AGENCY.googleRating, label: "su Google" },
  ];

  return (
    <div className="pt-24 md:pt-28">
      <section className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="max-w-3xl">
          <p className="eyebrow">Chi siamo</p>
          <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.05] text-paper md:text-6xl">
            La casa giusta nasce da chi
            <br />
            <em className="text-gold">conosce ogni strada</em>
          </h1>
          <p className="mt-6 text-lg font-light leading-relaxed text-paper-dim">
            {MISSION}
          </p>
        </div>

        <dl className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border hairline bg-line-soft lg:grid-cols-4">
          {facts.map((f) => (
            <div key={f.label} className="bg-surface px-6 py-9 text-center">
              <dd className="font-display text-4xl font-semibold text-gold md:text-5xl">
                {f.value}
              </dd>
              <dt className="mt-2 text-xs uppercase tracking-[0.15em] text-mist">
                {f.label}
              </dt>
            </div>
          ))}
        </dl>
      </section>

      {/* Team */}
      <section className="mx-auto mt-24 max-w-7xl px-5 md:px-8">
        <p className="eyebrow">Le persone</p>
        <h2 className="mt-3 font-display text-3xl font-semibold text-paper md:text-4xl">
          Chi ti accompagna
        </h2>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {TEAM.map((m) => (
            <div key={m.name} className="rounded-2xl border hairline bg-surface p-8">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-gold/30 bg-gold/10 font-display text-xl font-semibold text-gold">
                {m.name
                  .split(" ")
                  .map((w) => w[0])
                  .slice(0, 2)
                  .join("")}
              </div>
              <h3 className="mt-5 font-display text-xl font-semibold text-paper">
                {m.name}
              </h3>
              <p className="mt-1 text-sm text-gold">{m.role}</p>
              <p className="mt-3 text-sm leading-relaxed text-mist">{m.bio}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 flex items-center gap-3 text-sm text-paper-dim">
          <span className="flex gap-0.5 text-gold">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="h-4 w-4 fill-current" aria-hidden />
            ))}
          </span>
          Valutazione {AGENCY.googleRating} su Google, con la fiducia di chi ci ha
          già scelto.
        </div>

        <p className="mt-8 text-sm text-mist">
          Vuoi lavorare con noi?{" "}
          <Link href="/lavora-con-noi" className="text-gold underline underline-offset-4">
            Scopri le opportunità
          </Link>
          .
        </p>
      </section>

      <div className="mt-8">
        <CtaBanner />
      </div>
    </div>
  );
}
