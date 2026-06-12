import { cn } from "@/lib/utils";

const SCALE = ["A4", "A3", "A2", "A1", "B", "C", "D", "E", "F", "G"] as const;

const COLORS: Record<string, string> = {
  A4: "#1c9e4f", A3: "#3aab46", A2: "#62b53b", A1: "#8cc02f",
  B: "#c3d021", C: "#f2e30b", D: "#f4c50c", E: "#ef9d14",
  F: "#e8661b", G: "#dc3024",
};

/** A4→G colored scale with the property's class highlighted. */
export function EnergyBadge({ value, kwh }: { value: string | null; kwh?: string | null }) {
  if (!value) {
    return <p className="text-sm text-mist">Classe energetica in fase di certificazione</p>;
  }
  const norm = value === "A" ? "A1" : value;
  return (
    <div>
      <div className="flex gap-1" role="img" aria-label={`Classe energetica ${value}`}>
        {SCALE.map((c) => {
          const active = c === norm;
          return (
            <span
              key={c}
              className={cn(
                "flex h-9 flex-1 items-center justify-center rounded-md text-[0.7rem] font-semibold transition-transform",
                active ? "scale-y-[1.18] text-ink shadow-card" : "text-ink/70 opacity-35",
              )}
              style={{ backgroundColor: COLORS[c] }}
              aria-hidden={!active}
            >
              {c}
            </span>
          );
        })}
      </div>
      {kwh ? (
        <p className="mt-2 text-xs text-mist">
          Indice di prestazione energetica: {kwh} kWh/m² anno
        </p>
      ) : null}
    </div>
  );
}
