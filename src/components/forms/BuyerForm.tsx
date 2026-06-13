"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zResolver } from "@/lib/form";
import { Field, GdprField, Honeypot, inputCls } from "./Fields";
import { FormSuccess } from "./FormSuccess";

const schema = z.object({
  type: z.string().optional(),
  comune: z.string().optional(),
  budget: z.string().optional(),
  rooms: z.string().optional(),
  notes: z.string().optional(),
  name: z.string().min(2, "Inserisci il tuo nome"),
  phone: z.string().min(6, "Inserisci un recapito telefonico valido"),
  email: z.string().email("Inserisci un'email valida").or(z.literal("")).optional(),
  gdpr: z.literal(true, { message: "Per ricontattarti serve il tuo consenso" }),
  company: z.string().max(0).optional(),
});

type FormData = z.infer<typeof schema>;

const TYPES = [
  { value: "", label: "Qualsiasi tipologia" },
  { value: "appartamento", label: "Appartamento" },
  { value: "villa", label: "Villa" },
  { value: "indipendente", label: "Casa indipendente" },
  { value: "commerciale", label: "Locale commerciale" },
];

export function BuyerForm() {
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

  const summary = (d: FormData) =>
    [
      "Richiesta di ricerca casa",
      d.type ? `Tipologia: ${d.type}` : "Tipologia: qualsiasi",
      d.comune ? `Zona: ${d.comune}` : null,
      d.budget ? `Budget: ${d.budget}` : null,
      d.rooms ? `Locali minimi: ${d.rooms}` : null,
      d.notes ? `Note: ${d.notes}` : null,
      "",
      `Nome: ${d.name}`,
      `Telefono: ${d.phone}`,
      d.email ? `Email: ${d.email}` : null,
    ]
      .filter((l) => l !== null)
      .join("\n");

  if (sent) {
    return (
      <FormSuccess
        title="Richiesta pronta"
        message="Invia la tua ricerca: ti avvisiamo per primo quando arriva un immobile in linea con quello che cerchi, anche prima della pubblicazione online."
        summary={summary(sent)}
        mailSubject="Richiesta di ricerca casa"
      />
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-5 rounded-2xl border hairline bg-surface p-6 md:p-9"
    >
      <h2 className="font-display text-2xl font-semibold text-paper">
        Cosa stai cercando?
      </h2>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Tipologia">
          <select {...register("type")} className={inputCls}>
            {TYPES.map((t) => (
              <option key={t.value} value={t.value} className="bg-ink">
                {t.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Zona di interesse">
          <input {...register("comune")} placeholder="Es. Solaro, Saronno" className={inputCls} />
        </Field>
        <Field label="Budget massimo">
          <input {...register("budget")} placeholder="Es. 250.000 €" className={inputCls} />
        </Field>
        <Field label="Locali minimi">
          <input {...register("rooms")} inputMode="numeric" placeholder="3" className={inputCls} />
        </Field>
      </div>
      <Field label="Note" hint="Raccontaci cosa conta di più per te (giardino, box, piano...)">
        <textarea {...register("notes")} rows={3} className={inputCls} />
      </Field>

      <div className="border-t hairline pt-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Nome e cognome" error={errors.name?.message} required>
            <input {...register("name")} autoComplete="name" className={inputCls} />
          </Field>
          <Field label="Telefono" error={errors.phone?.message} required>
            <input {...register("phone")} type="tel" autoComplete="tel" className={inputCls} />
          </Field>
        </div>
        <div className="mt-5">
          <Field label="Email" error={errors.email?.message}>
            <input {...register("email")} type="email" autoComplete="email" className={inputCls} />
          </Field>
        </div>
      </div>

      <Honeypot registration={register("company")} />
      <GdprField error={errors.gdpr?.message} registration={register("gdpr")} />
      <button
        type="submit"
        className="w-full rounded-full bg-gold py-3.5 text-sm font-medium text-ink transition-colors hover:bg-gold-bright"
      >
        Invia la richiesta
      </button>
    </form>
  );
}
