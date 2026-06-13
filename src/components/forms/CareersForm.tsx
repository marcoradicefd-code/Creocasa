"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zResolver } from "@/lib/form";
import { Field, GdprField, Honeypot, inputCls } from "./Fields";
import { FormSuccess } from "./FormSuccess";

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
      <FormSuccess
        title="Candidatura pronta"
        message="Invia la tua candidatura. Per allegare il curriculum, scegli l'email: potrai aggiungere il file prima di inviare."
        summary={summary(sent)}
        mailSubject="Candidatura · Lavora con noi"
        primary="email"
        mailLabel="Invia via email (allega il CV)"
        waLabel="Scrivici su WhatsApp"
      />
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
