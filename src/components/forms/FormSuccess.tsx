"use client";

import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import { Check } from "lucide-react";
import { AGENCY, waLink } from "@/lib/agency";
import { EASE_OUT_STRONG } from "@/lib/utils";

/** Shared "request ready → WhatsApp / email" success panel used by the lead forms
 * (the convention called out in CLAUDE.md). Compact inline variants (e.g. the
 * property InquiryForm sidebar) keep their own markup. */
export function FormSuccess({
  title,
  message,
  summary,
  mailSubject,
  primary = "wa",
  waLabel = "Invia su WhatsApp",
  mailLabel = "Invia via email",
  phoneNote,
  large = false,
}: {
  title: string;
  message: string;
  /** Plain-text body shared by the WhatsApp message and the email body. */
  summary: string;
  mailSubject: string;
  /** Which channel is the primary (gold) button. */
  primary?: "wa" | "email";
  waLabel?: string;
  mailLabel?: string;
  phoneNote?: string;
  large?: boolean;
}) {
  // A11y (WCAG 4.1.3 / 2.4.3): quando il form passa a successo, sposta il focus sul titolo
  // (annuncio affidabile dello screen reader + utile alla tastiera); role="status" sul
  // pannello e' il backup live-region.
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  const primaryCls =
    "rounded-full bg-gold py-3.5 text-sm font-medium text-ink transition-colors hover:bg-gold-bright";
  const secondaryCls =
    "rounded-full border hairline py-3.5 text-sm text-paper transition-colors hover:border-gold hover:text-gold";

  const wa = (
    <a
      key="wa"
      href={waLink(summary)}
      target="_blank"
      rel="noopener noreferrer"
      className={primary === "wa" ? primaryCls : secondaryCls}
    >
      {waLabel}
    </a>
  );
  const mail = (
    <a
      key="mail"
      href={`mailto:${AGENCY.email}?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(summary)}`}
      className={primary === "email" ? primaryCls : secondaryCls}
    >
      {mailLabel}
    </a>
  );

  return (
    <motion.div
      role="status"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: EASE_OUT_STRONG }}
      className={`rounded-2xl border border-gold/30 bg-surface text-center ${large ? "p-8 md:p-12" : "p-8"}`}
    >
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gold/15 text-gold">
        <Check className="h-7 w-7" aria-hidden />
      </span>
      <h2
        ref={titleRef}
        tabIndex={-1}
        className={`mt-6 font-display font-semibold text-paper outline-none ${large ? "text-3xl" : "text-2xl"}`}
      >
        {title}
      </h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-mist">{message}</p>
      <div className="mx-auto mt-7 flex max-w-sm flex-col gap-2.5">
        {primary === "email" ? [mail, wa] : [wa, mail]}
      </div>
      {phoneNote ? <p className="mt-2 text-xs text-mist">{phoneNote}</p> : null}
    </motion.div>
  );
}
