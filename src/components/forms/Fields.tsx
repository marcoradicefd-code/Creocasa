import type { InputHTMLAttributes, ReactNode } from "react";

/** Shared input styling for every form on the site. */
export const inputCls =
  "w-full rounded-xl border hairline bg-ink px-4 py-3 text-sm text-paper placeholder:text-mist outline-none transition-colors focus-visible:border-gold";

export function Field({
  label,
  error,
  children,
  required,
  hint,
}: {
  label: string;
  error?: string;
  children: ReactNode;
  required?: boolean;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-paper-dim">
        {label}
        {required ? <span className="text-gold"> *</span> : null}
      </span>
      {children}
      {hint && !error ? (
        <span className="mt-1.5 block text-xs text-mist">{hint}</span>
      ) : null}
      {error ? (
        <span role="alert" className="mt-1.5 block text-xs text-danger">
          {error}
        </span>
      ) : null}
    </label>
  );
}

export function GdprField({
  error,
  registration,
}: {
  error?: string;
  registration: InputHTMLAttributes<HTMLInputElement>;
}) {
  return (
    <div>
      <label className="flex items-start gap-3 text-xs leading-relaxed text-mist">
        <input
          type="checkbox"
          {...registration}
          className="mt-0.5 h-4 w-4 shrink-0 accent-[#c9a468]"
        />
        <span>
          Ho letto la{" "}
          <a href="/privacy" className="text-paper-dim underline underline-offset-2">
            privacy policy
          </a>{" "}
          e acconsento al trattamento dei dati per essere ricontattato. *
        </span>
      </label>
      {error ? (
        <p role="alert" className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** Honeypot field: bots fill it, humans never see it. */
export function Honeypot({
  registration,
}: {
  registration: InputHTMLAttributes<HTMLInputElement>;
}) {
  return (
    <input
      type="text"
      tabIndex={-1}
      autoComplete="off"
      aria-hidden="true"
      className="hidden"
      {...registration}
    />
  );
}
