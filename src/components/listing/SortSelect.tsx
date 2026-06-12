"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

const OPTIONS = [
  { value: "recent", label: "In evidenza" },
  { value: "price_asc", label: "Prezzo crescente" },
  { value: "price_desc", label: "Prezzo decrescente" },
  { value: "sqm_desc", label: "Superficie" },
  { value: "sqm_price", label: "€/m² più conveniente" },
] as const;

export function SortSelect() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  return (
    <label className="flex items-center gap-2 text-sm text-mist">
      Ordina per
      <select
        value={sp.get("ordina") ?? "recent"}
        onChange={(e) => {
          const next = new URLSearchParams(sp.toString());
          if (e.target.value === "recent") next.delete("ordina");
          else next.set("ordina", e.target.value);
          router.replace(`${pathname}?${next.toString()}`, { scroll: false });
        }}
        className="h-10 rounded-full border hairline bg-surface px-4 text-sm text-paper outline-none focus-visible:border-gold"
      >
        {OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
