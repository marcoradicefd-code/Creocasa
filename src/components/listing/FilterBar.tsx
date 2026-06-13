"use client";

import { useCallback, useMemo, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { SlidersHorizontal, X, Search } from "lucide-react";
import { TYPE_LABEL } from "@/lib/format";
import { cn, EASE_OUT_STRONG } from "@/lib/utils";

const PRICE_STEPS = [50000, 100000, 150000, 200000, 250000, 300000, 400000, 500000, 650000];

const FILTER_KEYS = [
  "q",
  "comune",
  "tipo",
  "prezzo_min",
  "prezzo_max",
  "camere",
  "bagni",
  "mq_min",
  "classe",
] as const;

const LABELS: Record<string, (v: string) => string> = {
  q: (v) => `“${v}”`,
  comune: (v) => v.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
  tipo: (v) => TYPE_LABEL[v] ?? v,
  prezzo_min: (v) => `da € ${Number(v).toLocaleString("it-IT")}`,
  prezzo_max: (v) => `fino a € ${Number(v).toLocaleString("it-IT")}`,
  camere: (v) => `${v}+ camere`,
  bagni: (v) => `${v}+ bagni`,
  mq_min: (v) => `da ${v} m²`,
  classe: (v) => `Classe ${v}`,
};

export function FilterBar({
  cities,
  total,
}: {
  cities: { city: string; slug: string; count: number }[];
  total: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [, startTransition] = useTransition();

  const setParams = useCallback(
    (updates: Record<string, string | null>) => {
      const next = new URLSearchParams(sp.toString());
      for (const [k, v] of Object.entries(updates)) {
        if (v === null || v === "") next.delete(k);
        else next.set(k, v);
      }
      startTransition(() => {
        router.replace(`${pathname}?${next.toString()}`, { scroll: false });
      });
    },
    [router, pathname, sp],
  );

  const active = useMemo(
    () =>
      FILTER_KEYS.flatMap((k) => {
        const v = sp.get(k);
        return v ? [{ key: k, value: v, label: LABELS[k]?.(v) ?? v }] : [];
      }),
    [sp],
  );

  const select =
    "h-11 rounded-full border hairline bg-surface px-4 text-sm text-paper outline-none transition-colors focus-visible:border-gold";

  const controls = (
    <>
      <label className="relative flex-1 min-w-44">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-mist" aria-hidden />
        <span className="sr-only">Cerca per parola chiave</span>
        <input
          type="search"
          defaultValue={sp.get("q") ?? ""}
          onChange={(e) => setParams({ q: e.target.value || null })}
          placeholder="Cerca: zona, caratteristica…"
          className={cn(select, "w-full pl-11")}
        />
      </label>

      <label>
        <span className="sr-only">Comune</span>
        <select
          value={sp.get("comune") ?? ""}
          onChange={(e) => setParams({ comune: e.target.value || null })}
          className={select}
        >
          <option value="">Tutti i comuni</option>
          {cities.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.city} ({c.count})
            </option>
          ))}
        </select>
      </label>

      <label>
        <span className="sr-only">Tipologia</span>
        <select
          value={sp.get("tipo") ?? ""}
          onChange={(e) => setParams({ tipo: e.target.value || null })}
          className={select}
        >
          <option value="">Tutte le tipologie</option>
          {Object.entries(TYPE_LABEL).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </label>

      <label>
        <span className="sr-only">Prezzo minimo</span>
        <select
          value={sp.get("prezzo_min") ?? ""}
          onChange={(e) => setParams({ prezzo_min: e.target.value || null })}
          className={select}
        >
          <option value="">Prezzo da</option>
          {PRICE_STEPS.map((p) => (
            <option key={p} value={p}>
              € {p.toLocaleString("it-IT")}
            </option>
          ))}
        </select>
      </label>

      <label>
        <span className="sr-only">Prezzo massimo</span>
        <select
          value={sp.get("prezzo_max") ?? ""}
          onChange={(e) => setParams({ prezzo_max: e.target.value || null })}
          className={select}
        >
          <option value="">Prezzo fino a</option>
          {PRICE_STEPS.map((p) => (
            <option key={p} value={p}>
              € {p.toLocaleString("it-IT")}
            </option>
          ))}
        </select>
      </label>

      <label>
        <span className="sr-only">Camere minime</span>
        <select
          value={sp.get("camere") ?? ""}
          onChange={(e) => setParams({ camere: e.target.value || null })}
          className={select}
        >
          <option value="">Camere</option>
          {[1, 2, 3, 4].map((n) => (
            <option key={n} value={n}>
              {n}+
            </option>
          ))}
        </select>
      </label>

      <label>
        <span className="sr-only">Superficie minima</span>
        <select
          value={sp.get("mq_min") ?? ""}
          onChange={(e) => setParams({ mq_min: e.target.value || null })}
          className={select}
        >
          <option value="">Superficie da</option>
          {[50, 70, 90, 120, 150, 200].map((n) => (
            <option key={n} value={n}>
              {n} m²
            </option>
          ))}
        </select>
      </label>
    </>
  );

  return (
    <div>
      {/* Desktop: inline bar. Mobile: trigger + sheet. */}
      <div className="hidden flex-wrap items-center gap-3 lg:flex">{controls}</div>

      <div className="flex items-center gap-3 lg:hidden">
        <label className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-mist" aria-hidden />
          <span className="sr-only">Cerca</span>
          <input
            type="search"
            defaultValue={sp.get("q") ?? ""}
            onChange={(e) => setParams({ q: e.target.value || null })}
            placeholder="Cerca…"
            className={cn(select, "w-full pl-11")}
          />
        </label>
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className="flex h-11 items-center gap-2 rounded-full border hairline bg-surface px-5 text-sm text-paper"
        >
          <SlidersHorizontal className="h-4 w-4 text-gold" aria-hidden />
          Filtri
          {active.length > 0 ? (
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gold text-[0.65rem] font-semibold text-ink">
              {active.length}
            </span>
          ) : null}
        </button>
      </div>

      {/* Active filter chips */}
      <div className="mt-4 flex flex-wrap items-center gap-2" aria-live="polite">
        <AnimatePresence initial={false}>
          {active.map((f) => (
            <motion.button
              key={`${f.key}=${f.value}`}
              type="button"
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.15, ease: EASE_OUT_STRONG }}
              onClick={() => setParams({ [f.key]: null })}
              className="flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1.5 text-xs text-gold transition-colors hover:bg-gold/20"
            >
              {f.label}
              <X className="h-3 w-3" aria-hidden />
              <span className="sr-only">, rimuovi filtro</span>
            </motion.button>
          ))}
        </AnimatePresence>
        {active.length > 1 ? (
          <button
            type="button"
            onClick={() => setParams(Object.fromEntries(FILTER_KEYS.map((k) => [k, null])))}
            className="text-xs text-mist underline-offset-2 transition-colors hover:text-paper hover:underline"
          >
            Azzera tutto
          </button>
        ) : null}
        <span className="ml-auto text-xs tabular-nums text-mist">
          {total} {total === 1 ? "immobile" : "immobili"}
        </span>
      </div>

      {/* Mobile filter sheet */}
      <AnimatePresence>
        {sheetOpen ? (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 z-50 bg-ink-deep/75"
              onClick={() => setSheetOpen(false)}
              aria-hidden
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Filtri di ricerca"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
              className="fixed inset-x-0 bottom-0 z-50 max-h-[85dvh] overflow-y-auto rounded-t-3xl border-t hairline bg-ink p-5 pb-8"
              data-lenis-prevent
            >
              <div className="mb-5 flex items-center justify-between">
                <p className="font-display text-2xl font-semibold text-paper">Filtri</p>
                <button
                  type="button"
                  onClick={() => setSheetOpen(false)}
                  className="flex h-11 w-11 items-center justify-center rounded-full border hairline text-paper"
                  aria-label="Chiudi i filtri"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex flex-col gap-3 [&>label>select]:w-full [&>label]:w-full">
                {controls}
              </div>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                className="mt-6 w-full rounded-full bg-gold py-3.5 text-base font-medium text-ink"
              >
                Mostra {total} {total === 1 ? "immobile" : "immobili"}
              </button>
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
