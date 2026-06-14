"use client";

import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zResolver } from "@/lib/form";
import { AnimatePresence, motion } from "motion/react";
import { Check } from "lucide-react";
import { AGENCY, waLink } from "@/lib/agency";
import { EASE_OUT_STRONG } from "@/lib/utils";
import { Field, GdprField, Honeypot, inputCls } from "@/components/forms/Fields";

const schema = z.object({
  name: z.string().min(2, "Inserisci il tuo nome"),
  phone: z.string().min(6, "Inserisci un numero di telefono valido"),
  email: z.string().email("Inserisci un'email valida").or(z.literal("")),
  message: z.string().min(5, "Scrivi un breve messaggio"),
  gdpr: z.literal(true, { message: "Per contattarti serve il tuo consenso" }),
  company: z.string().max(0).optional(), // honeypot
});

type FormData = z.infer<typeof schema>;

export function InquiryForm({
  propertyTitle,
  propertyUrl,
  heading = "Richiedi informazioni",
}: {
  /** When set, the form is scoped to a specific listing. Omit for a general contact form. */
  propertyTitle?: string;
  propertyUrl?: string;
  heading?: string;
}) {
  const [sent, setSent] = useState<FormData | null>(null);
  // A11y: focus sul messaggio di conferma quando il pannello entra (mode="wait" monta il
  // pannello dopo l'uscita del form, quindi uso onAnimationComplete, non un effect su `sent`).
  const okRef = useRef<HTMLParagraphElement>(null);
  const subject = propertyTitle
    ? `Richiesta informazioni: ${propertyTitle}`
    : "Richiesta dal sito Creocasa";
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zResolver<FormData>(schema),
    defaultValues: propertyTitle
      ? { message: `Buongiorno, vorrei avere maggiori informazioni su: ${propertyTitle}` }
      : undefined,
  });

  const onSubmit = (data: FormData) => {
    if (data.company) return; // honeypot tripped: silently drop
    setSent(data);
  };

  const summary = (d: FormData) =>
    [
      propertyTitle ? `Richiesta informazioni\nImmobile: ${propertyTitle}` : "Richiesta dal sito",
      propertyUrl ?? null,
      "",
      d.message,
      "",
      `Nome: ${d.name}`,
      `Telefono: ${d.phone}`,
      d.email ? `Email: ${d.email}` : null,
    ]
      .filter((l) => l !== null)
      .join("\n");

  return (
    <div className="rounded-2xl border hairline bg-surface p-6 md:p-7">
      <h3 className="font-display text-2xl font-semibold text-paper">{heading}</h3>

      <AnimatePresence mode="wait" initial={false}>
        {sent ? (
          <motion.div
            key="ok"
            role="status"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: EASE_OUT_STRONG }}
            onAnimationComplete={() => okRef.current?.focus()}
            className="mt-5"
          >
            <p
              ref={okRef}
              tabIndex={-1}
              className="flex items-center gap-2 text-sm text-ok outline-none"
            >
              <Check className="h-4 w-4" aria-hidden />
              Richiesta pronta: inviala con un tocco.
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <a
                href={waLink(summary(sent))}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-gold py-3 text-center text-sm font-medium text-ink transition-colors hover:bg-gold-bright"
              >
                Invia su WhatsApp
              </a>
              <a
                href={`mailto:${AGENCY.email}?subject=${encodeURIComponent(
                  subject,
                )}&body=${encodeURIComponent(summary(sent))}`}
                className="rounded-full border hairline py-3 text-center text-sm text-paper transition-colors hover:border-gold hover:text-gold"
              >
                Invia via email
              </a>
              <p className="mt-1 text-center text-xs text-mist">
                Oppure chiamaci: {AGENCY.phone}
              </p>
            </div>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            onSubmit={handleSubmit(onSubmit)}
            className="mt-5 space-y-4"
            exit={{ opacity: 0 }}
            noValidate
          >
            <Field label="Nome" error={errors.name?.message} required>
              <input {...register("name")} autoComplete="name" className={inputCls} />
            </Field>
            <Field label="Telefono" error={errors.phone?.message} required>
              <input {...register("phone")} type="tel" autoComplete="tel" className={inputCls} />
            </Field>
            <Field label="Email" error={errors.email?.message}>
              <input {...register("email")} type="email" autoComplete="email" className={inputCls} />
            </Field>
            <Field label="Messaggio" error={errors.message?.message} required>
              <textarea {...register("message")} rows={4} className={inputCls} />
            </Field>
            <Honeypot registration={register("company")} />
            <GdprField error={errors.gdpr?.message} registration={register("gdpr")} />
            <button
              type="submit"
              className="w-full rounded-full bg-gold py-3.5 text-sm font-medium text-ink transition-colors hover:bg-gold-bright"
            >
              Prepara la richiesta
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
