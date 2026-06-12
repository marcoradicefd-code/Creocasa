"use client";

import { useId, useState } from "react";
import { formatNumber } from "@/lib/format";

/** French amortization: rate = P * i / (1 - (1+i)^-n) */
function monthlyPayment(principal: number, annualRate: number, years: number) {
  if (principal <= 0 || years <= 0) return 0;
  const i = annualRate / 100 / 12;
  const n = years * 12;
  if (i === 0) return principal / n;
  return (principal * i) / (1 - Math.pow(1 + i, -n));
}

export function MortgageCalc({ price }: { price?: number | null }) {
  const base = price ?? 200000;
  const [amount, setAmount] = useState(base);
  const [downPct, setDownPct] = useState(20);
  const [rate, setRate] = useState(3.2);
  const [years, setYears] = useState(25);
  const id = useId();

  const principal = Math.max(0, amount * (1 - downPct / 100));
  const payment = monthlyPayment(principal, rate, years);

  const range =
    "w-full accent-[#c9a468] h-1.5 cursor-pointer appearance-none rounded-full bg-line";

  return (
    <div className="rounded-2xl border hairline bg-surface p-6 md:p-7">
      <h3 className="font-display text-2xl font-semibold text-paper">Calcola la rata</h3>

      <div className="mt-6 space-y-5 text-sm">
        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor={`${id}-amount`} className="text-mist">
              Valore immobile
            </label>
            <output className="font-medium tabular-nums text-paper">
              € {formatNumber(amount)}
            </output>
          </div>
          <input
            id={`${id}-amount`}
            type="range"
            min={50000}
            max={800000}
            step={5000}
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            className={`${range} mt-2`}
          />
        </div>

        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor={`${id}-down`} className="text-mist">
              Anticipo
            </label>
            <output className="font-medium tabular-nums text-paper">
              {downPct}% · € {formatNumber(Math.round(amount * (downPct / 100)))}
            </output>
          </div>
          <input
            id={`${id}-down`}
            type="range"
            min={0}
            max={60}
            step={5}
            value={downPct}
            onChange={(e) => setDownPct(Number(e.target.value))}
            className={`${range} mt-2`}
          />
        </div>

        <div className="grid grid-cols-2 gap-5">
          <div>
            <div className="flex items-baseline justify-between">
              <label htmlFor={`${id}-rate`} className="text-mist">
                Tasso
              </label>
              <output className="font-medium tabular-nums text-paper">
                {rate.toLocaleString("it-IT")}%
              </output>
            </div>
            <input
              id={`${id}-rate`}
              type="range"
              min={1}
              max={7}
              step={0.1}
              value={rate}
              onChange={(e) => setRate(Number(e.target.value))}
              className={`${range} mt-2`}
            />
          </div>
          <div>
            <div className="flex items-baseline justify-between">
              <label htmlFor={`${id}-years`} className="text-mist">
                Durata
              </label>
              <output className="font-medium tabular-nums text-paper">{years} anni</output>
            </div>
            <input
              id={`${id}-years`}
              type="range"
              min={5}
              max={40}
              step={5}
              value={years}
              onChange={(e) => setYears(Number(e.target.value))}
              className={`${range} mt-2`}
            />
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-baseline justify-between rounded-xl border border-gold/30 bg-gold/10 px-5 py-4">
        <span className="text-sm text-paper-dim">Rata mensile stimata</span>
        <span className="text-2xl font-semibold tabular-nums text-gold">
          € {formatNumber(Math.round(payment))}
        </span>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-mist">
        Stima indicativa a tasso fisso, non costituisce offerta. In agenzia ti
        aiutiamo a ottenere le migliori condizioni dal mercato bancario.
      </p>
    </div>
  );
}
