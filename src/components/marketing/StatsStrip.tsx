import { CountUp } from "@/components/motion/Reveal";
import { AGENCY } from "@/lib/agency";

export function StatsStrip({
  activeCount,
  soldCount,
}: {
  activeCount: number;
  soldCount: number;
}) {
  const years = new Date().getFullYear() - AGENCY.foundedYear;
  const stats = [
    { value: years, suffix: "", label: "anni sul territorio" },
    { value: activeCount, suffix: "", label: "immobili in vendita oggi" },
    { value: soldCount, suffix: "+", label: "venduti di recente" },
    { value: 4.9, suffix: "", decimals: 1, label: "valutazione Google" },
  ];

  return (
    <section className="border-y hairline bg-ink-deep" aria-label="L'agenzia in numeri">
      <dl className="mx-auto grid max-w-7xl grid-cols-2 lg:grid-cols-4">
        {stats.map((s, i) => (
          <div
            key={s.label}
            className={`flex flex-col items-center gap-1 px-4 py-10 text-center md:py-14 ${
              i > 0 ? "border-l hairline" : ""
            } ${i === 2 ? "max-lg:border-l-0 max-lg:border-t" : ""} ${i === 3 ? "max-lg:border-t" : ""}`}
          >
            <dd className="font-display text-5xl font-semibold tabular-nums text-gold md:text-6xl">
              <CountUp to={s.value} suffix={s.suffix} decimals={s.decimals ?? 0} />
            </dd>
            <dt className="text-xs uppercase tracking-[0.15em] text-mist">{s.label}</dt>
          </div>
        ))}
      </dl>
    </section>
  );
}
