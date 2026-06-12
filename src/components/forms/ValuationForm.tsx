"use client";

import { useState } from "react";
import { useForm, type Path } from "react-hook-form";
import { z } from "zod";
import { zResolver } from "@/lib/form";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Home,
  Trees,
  Store,
  Castle,
} from "lucide-react";
import { AGENCY, waLink } from "@/lib/agency";
import { Field, GdprField, Honeypot, inputCls } from "./Fields";

const schema = z.object({
  propertyType: z.enum(["appartamento", "villa", "indipendente", "terreno", "commerciale"], {
    message: "Seleziona il tipo di immobile",
  }),
  comune: z.string().min(2, "Indica il comune"),
  zona: z.string().optional(),
  surface: z.string().optional(),
  rooms: z.string().optional(),
  baths: z.string().optional(),
  condition: z.enum(["nuovo", "ottimo", "buono", "da-ristrutturare", ""]).optional(),
  timing: z.enum(["subito", "3-6", "oltre-6", "valutazione", ""]).optional(),
  priceIdea: z.string().optional(),
  name: z.string().min(2, "Inserisci il tuo nome"),
  phone: z.string().min(6, "Inserisci un recapito telefonico valido"),
  email: z.string().email("Inserisci un'email valida").or(z.literal("")).optional(),
  gdpr: z.literal(true, { message: "Per ricontattarti serve il tuo consenso" }),
  company: z.string().max(0).optional(),
});

type FormData = z.infer<typeof schema>;

const TYPES = [
  { value: "appartamento", label: "Appartamento", Icon: Building2 },
  { value: "villa", label: "Villa", Icon: Castle },
  { value: "indipendente", label: "Casa indipendente", Icon: Home },
  { value: "commerciale", label: "Locale commerciale", Icon: Store },
  { value: "terreno", label: "Terreno", Icon: Trees },
] as const;

const CONDITIONS = [
  { value: "nuovo", label: "Nuovo / recente" },
  { value: "ottimo", label: "Ottimo stato" },
  { value: "buono", label: "Buono stato" },
  { value: "da-ristrutturare", label: "Da ristrutturare" },
] as const;

const TIMINGS = [
  { value: "subito", label: "Il prima possibile" },
  { value: "3-6", label: "Entro 3-6 mesi" },
  { value: "oltre-6", label: "Oltre 6 mesi" },
  { value: "valutazione", label: "Solo una valutazione" },
] as const;

const STEPS: { title: string; fields: Path<FormData>[] }[] = [
  { title: "Tipo di immobile", fields: ["propertyType"] },
  { title: "Dove si trova", fields: ["comune", "zona"] },
  { title: "Caratteristiche", fields: ["surface", "rooms", "baths", "condition"] },
  { title: "Il tuo obiettivo", fields: ["timing", "priceIdea"] },
  { title: "I tuoi recapiti", fields: ["name", "phone", "email", "gdpr"] },
];

const TYPE_LABELS = Object.fromEntries(TYPES.map((t) => [t.value, t.label]));
const COND_LABELS = Object.fromEntries(CONDITIONS.map((c) => [c.value, c.label]));
const TIMING_LABELS = Object.fromEntries(TIMINGS.map((t) => [t.value, t.label]));

const ease: [number, number, number, number] = [0.23, 1, 0.32, 1];

export function ValuationForm() {
  const [step, setStep] = useState(0);
  const [sent, setSent] = useState<FormData | null>(null);

  const {
    register,
    handleSubmit,
    trigger,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zResolver<FormData>(schema),
    mode: "onTouched",
    defaultValues: { propertyType: undefined, condition: "", timing: "" },
  });

  const selectedType = watch("propertyType");

  const next = async () => {
    const ok = await trigger(STEPS[step].fields);
    if (ok) setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };
  const back = () => setStep((s) => Math.max(s - 1, 0));

  const onSubmit = (data: FormData) => {
    if (data.company) return;
    setSent(data);
  };

  const summary = (d: FormData) =>
    [
      "Richiesta di valutazione",
      `Immobile: ${TYPE_LABELS[d.propertyType]}`,
      `Comune: ${d.comune}${d.zona ? ` (${d.zona})` : ""}`,
      d.surface ? `Superficie: ${d.surface} m²` : null,
      d.rooms ? `Locali: ${d.rooms}` : null,
      d.baths ? `Bagni: ${d.baths}` : null,
      d.condition ? `Stato: ${COND_LABELS[d.condition]}` : null,
      d.timing ? `Tempistiche: ${TIMING_LABELS[d.timing]}` : null,
      d.priceIdea ? `Prezzo ipotizzato: ${d.priceIdea}` : null,
      "",
      `Nome: ${d.name}`,
      `Telefono: ${d.phone}`,
      d.email ? `Email: ${d.email}` : null,
    ]
      .filter((l) => l !== null)
      .join("\n");

  const progress = (step + 1) / STEPS.length;

  if (sent) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease }}
        className="rounded-2xl border border-gold/30 bg-surface p-8 text-center md:p-12"
      >
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gold/15 text-gold">
          <Check className="h-7 w-7" aria-hidden />
        </span>
        <h2 className="mt-6 font-display text-3xl font-semibold text-paper">
          Richiesta pronta
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-mist">
          Abbiamo raccolto i dati del tuo immobile. Inviali con un tocco: ti
          ricontattiamo per fissare il sopralluogo e la valutazione gratuita.
        </p>
        <div className="mx-auto mt-7 flex max-w-sm flex-col gap-2.5">
          <a
            href={waLink(summary(sent))}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-gold py-3.5 text-sm font-medium text-ink transition-colors hover:bg-gold-bright"
          >
            Invia su WhatsApp
          </a>
          <a
            href={`mailto:${AGENCY.email}?subject=${encodeURIComponent(
              "Richiesta di valutazione",
            )}&body=${encodeURIComponent(summary(sent))}`}
            className="rounded-full border hairline py-3.5 text-sm text-paper transition-colors hover:border-gold hover:text-gold"
          >
            Invia via email
          </a>
          <p className="mt-2 text-xs text-mist">
            Preferisci parlarne? Chiama il {AGENCY.mobile}.
          </p>
        </div>
      </motion.div>
    );
  }

  const isLast = step === STEPS.length - 1;

  return (
    <div className="rounded-2xl border hairline bg-surface p-6 md:p-9">
      {/* Progress */}
      <div className="flex items-center justify-between text-xs text-mist">
        <span className="font-medium uppercase tracking-wider text-gold">
          Passo {step + 1} di {STEPS.length}
        </span>
        <span>{STEPS[step].title}</span>
      </div>
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-line">
        <motion.div
          className="h-full origin-left rounded-full bg-gold"
          animate={{ scaleX: progress }}
          initial={false}
          transition={{ duration: 0.4, ease }}
          style={{ width: "100%" }}
        />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.25, ease }}
          >
            {step === 0 ? (
              <fieldset>
                <legend className="font-display text-2xl font-semibold text-paper">
                  Che tipo di immobile vuoi valutare?
                </legend>
                {errors.propertyType ? (
                  <p role="alert" className="mt-2 text-xs text-danger">
                    {errors.propertyType.message}
                  </p>
                ) : null}
                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {TYPES.map(({ value, label, Icon }) => {
                    const active = selectedType === value;
                    return (
                      <label
                        key={value}
                        className={`flex cursor-pointer flex-col items-center gap-3 rounded-xl border p-5 text-center text-sm transition-colors ${
                          active
                            ? "border-gold bg-gold/10 text-paper"
                            : "hairline text-paper-dim hover:border-gold/50"
                        }`}
                      >
                        <input
                          type="radio"
                          value={value}
                          {...register("propertyType")}
                          className="sr-only"
                        />
                        <Icon className={active ? "h-6 w-6 text-gold" : "h-6 w-6"} aria-hidden />
                        {label}
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            ) : null}

            {step === 1 ? (
              <div className="space-y-5">
                <h2 className="font-display text-2xl font-semibold text-paper">
                  Dove si trova l&apos;immobile?
                </h2>
                <Field label="Comune" error={errors.comune?.message} required>
                  <input
                    {...register("comune")}
                    placeholder="Es. Solaro"
                    autoComplete="address-level2"
                    className={inputCls}
                  />
                </Field>
                <Field label="Via o zona" hint="Aiuta a contestualizzare la valutazione">
                  <input
                    {...register("zona")}
                    placeholder="Es. centro, via Pertini"
                    className={inputCls}
                  />
                </Field>
              </div>
            ) : null}

            {step === 2 ? (
              <div className="space-y-5">
                <h2 className="font-display text-2xl font-semibold text-paper">
                  Qualche dettaglio in più
                </h2>
                <div className="grid grid-cols-3 gap-4">
                  <Field label="Superficie m²">
                    <input
                      {...register("surface")}
                      inputMode="numeric"
                      placeholder="120"
                      className={inputCls}
                    />
                  </Field>
                  <Field label="Locali">
                    <input
                      {...register("rooms")}
                      inputMode="numeric"
                      placeholder="3"
                      className={inputCls}
                    />
                  </Field>
                  <Field label="Bagni">
                    <input
                      {...register("baths")}
                      inputMode="numeric"
                      placeholder="2"
                      className={inputCls}
                    />
                  </Field>
                </div>
                <Field label="Stato dell'immobile">
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {CONDITIONS.map((c) => {
                      const active = watch("condition") === c.value;
                      return (
                        <label
                          key={c.value}
                          className={`cursor-pointer rounded-lg border px-3 py-2.5 text-center text-xs transition-colors ${
                            active
                              ? "border-gold bg-gold/10 text-paper"
                              : "hairline text-paper-dim hover:border-gold/50"
                          }`}
                        >
                          <input
                            type="radio"
                            value={c.value}
                            {...register("condition")}
                            className="sr-only"
                          />
                          {c.label}
                        </label>
                      );
                    })}
                  </div>
                </Field>
              </div>
            ) : null}

            {step === 3 ? (
              <div className="space-y-5">
                <h2 className="font-display text-2xl font-semibold text-paper">
                  Qual è il tuo obiettivo?
                </h2>
                <Field label="Tempistiche di vendita">
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {TIMINGS.map((t) => {
                      const active = watch("timing") === t.value;
                      return (
                        <label
                          key={t.value}
                          className={`cursor-pointer rounded-lg border px-4 py-3 text-sm transition-colors ${
                            active
                              ? "border-gold bg-gold/10 text-paper"
                              : "hairline text-paper-dim hover:border-gold/50"
                          }`}
                        >
                          <input
                            type="radio"
                            value={t.value}
                            {...register("timing")}
                            className="sr-only"
                          />
                          {t.label}
                        </label>
                      );
                    })}
                  </div>
                </Field>
                <Field
                  label="Hai già un prezzo in mente?"
                  hint="Facoltativo: ci aiuta a capire le tue aspettative"
                >
                  <input
                    {...register("priceIdea")}
                    placeholder="Es. 250.000 €"
                    className={inputCls}
                  />
                </Field>
              </div>
            ) : null}

            {step === 4 ? (
              <div className="space-y-5">
                <h2 className="font-display text-2xl font-semibold text-paper">
                  Dove possiamo ricontattarti?
                </h2>
                <Field label="Nome e cognome" error={errors.name?.message} required>
                  <input {...register("name")} autoComplete="name" className={inputCls} />
                </Field>
                <Field label="Telefono" error={errors.phone?.message} required>
                  <input
                    {...register("phone")}
                    type="tel"
                    autoComplete="tel"
                    className={inputCls}
                  />
                </Field>
                <Field label="Email" error={errors.email?.message}>
                  <input
                    {...register("email")}
                    type="email"
                    autoComplete="email"
                    className={inputCls}
                  />
                </Field>
                <Honeypot registration={register("company")} />
                <GdprField error={errors.gdpr?.message} registration={register("gdpr")} />
              </div>
            ) : null}
          </motion.div>
        </AnimatePresence>

        {/* Controls */}
        <div className="mt-8 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={back}
            className={`flex items-center gap-2 rounded-full px-4 py-2.5 text-sm text-paper-dim transition-colors hover:text-paper ${
              step === 0 ? "pointer-events-none opacity-0" : ""
            }`}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Indietro
          </button>

          {isLast ? (
            <button
              type="submit"
              className="flex items-center gap-2 rounded-full bg-gold px-7 py-3 text-sm font-medium text-ink transition-colors hover:bg-gold-bright"
            >
              Invia la richiesta
              <Check className="h-4 w-4" aria-hidden />
            </button>
          ) : (
            <button
              type="button"
              onClick={next}
              className="flex items-center gap-2 rounded-full bg-gold px-7 py-3 text-sm font-medium text-ink transition-colors hover:bg-gold-bright"
            >
              Continua
              <ArrowRight className="h-4 w-4" aria-hidden />
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
