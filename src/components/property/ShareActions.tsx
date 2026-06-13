"use client";

import { useState } from "react";
import { Check, Link2, Printer } from "lucide-react";
import { waLink } from "@/lib/agency";

export function ShareActions({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copia il link", url);
    }
  };

  const btn =
    "flex h-11 items-center gap-2 rounded-full border hairline px-4 text-xs text-paper-dim transition-colors hover:border-gold hover:text-gold";

  return (
    <div className="flex flex-wrap gap-2 print-hide">
      <a
        href={waLink(`${title} ${url}`)}
        target="_blank"
        rel="noopener noreferrer"
        className={btn}
      >
        Condividi su WhatsApp
      </a>
      <button type="button" onClick={copy} className={btn}>
        {copied ? <Check className="h-4 w-4 text-ok" aria-hidden /> : <Link2 className="h-4 w-4" aria-hidden />}
        {copied ? "Copiato" : "Copia link"}
      </button>
      <button type="button" onClick={() => window.print()} className={btn}>
        <Printer className="h-4 w-4" aria-hidden />
        Stampa scheda
      </button>
    </div>
  );
}
