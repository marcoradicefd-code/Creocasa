"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zResolver } from "@/lib/form";
import { motion } from "motion/react";
import { Check } from "lucide-react";
import { AGENCY, waLink } from "@/lib/agency";
import { Field, GdprField, Honeypot, inputCls } from "./Fields";

const schema = z.object({
  name: z.string().min(2, "Inserisci il tuo nome"),
  phone: z.string().min(6, "Inserisci un recapito telefonico valido"),
  email: z.string().email("Inserisci un'email valida"),
  role: z.string().optional(),
  message: z.string().min(5, "Raccontaci qualcosa di te"),
  gdpr: z.literal(true, { message: "Per ricontattarti serve il tuo consenso" }),
  company: z.string().max(0).optional(),
});

type FormData = z.infer<typeof schema>;

const ROLES = [
  { value: "agente", label: "Agente immobiliare" },
  { value: "collaboratore", label: "Collaboratore / praticante" },
  { value: "segreteria", label: "Segreteria e back office" },
  { value: "altro", label: "Altro / candidatura spontanea" },
];

export function CareersForm() {
  const [sent, setSent] = useState<FormData | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zResolver<FormData>(schema), mode: "onTouched" });

  const onSubmit = (data: FormData) => {
    if (data.company) return;
    setSent(data);
  };

  const roleLabel = (v?: string) => ROLES.find((r) => r.value === v)?.label ?? "Candidatura spontanea";

  const summary = (d: FormData) =>
    [
      "Candidatura · Lavora con noi",
      `Ruolo: ${roleLabel(d.role)}`,
      "",
      d.message,
      "",
      `Nome: ${d.name}`,
      `Telefono: ${d.phone}`,
      `Email: ${d.email}`,
    ].join("\n");

  if (sent) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
        className="rounded-2xl border border-gold/30 bg-surface p-8 text-center"
      >
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gold/15 text-gold">
          <Check className="h-7 w-7" aria-hidden />
        </span>
        <h2 className="mt-6 font-display text-2xl font-semibold text-paper">
          Candidatura pronta
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-mist">
          Invia la tua candidatura. Per allegare il curriculum, scegli l&apos;email:
          potrai aggiungere il file prima di inviare.
        </p>
        <div className="mx-auto mt-7 flex max-w-sm flex-col gap-2.5">
          <a
            href={`mailto:${AGENCY.email}?subject=${encodeURIComponent(
              "Candidatura · Lavora con noi",
            )}&body=${encodeURIComponent(summary(sent))}`}
            className="rounded-full bg-gold py-3.5 text-sm font-medium text-ink transition-colors hover:bg-gold-bright"
          >
            Invia via email (allega il CV)
          </a>
          <a
            href={waLink(summary(sent))}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border hairline py-3.5 text-sm text-paper transition-colors hover:border-gold hover:text-gold"
          >
            Scrivici su WhatsApp
          </a>
        </div>
      </motion.div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-5 rounded-2xl border hairline bg-surface p-6 md:p-9"
    >
      <h2 className="font-display text-2xl font-semibold text-paper">Candidati</h2>
      <Field label="Posizione di interesse">
        <select {...register("role")} className={inputCls} defaultValue="">
          <option value="" className="bg-ink">
            Seleziona un ruolo
          </option>
          {ROLES.map((r) => (
            <option key={r.value} value={r.value} className="bg-ink">
              {r.label}
            </option>
          ))}
        </select>
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Nome e cognome" error={errors.name?.message} required>
          <input {...register("name")} autoComplete="name" className={inputCls} />
        </Field>
        <Field label="Telefono" error={errors.phone?.message} required>
          <input {...register("phone")} type="tel" autoComplete="tel" className={inputCls} />
        </Field>
      </div>
      <Field label="Email" error={errors.email?.message} required>
        <input {...register("email")} type="email" autoComplete="email" className={inputCls} />
      </Field>
      <Field label="Presentati" error={errors.message?.message} required>
        <textarea
          {...register("message")}
          rows={4}
          placeholder="Esperienza, motivazione, disponibilità..."
          className={inputCls}
        />
      </Field>
      <Honeypot registration={register("company")} />
      <GdprField error={errors.gdpr?.message} registration={register("gdpr")} />
      <button
        type="submit"
        className="w-full rounded-full bg-gold py-3.5 text-sm font-medium text-ink transition-colors hover:bg-gold-bright"
      >
        Invia la candidatura
      </button>
    </form>
  );
}
