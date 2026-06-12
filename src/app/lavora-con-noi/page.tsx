import type { Metadata } from "next";
import { TrendingUp, Users, GraduationCap } from "lucide-react";
import { AGENCY } from "@/lib/agency";
import { CareersForm } from "@/components/forms/CareersForm";

export const metadata: Metadata = {
  title: "Lavora con noi",
  description:
    "Unisciti a Creocasa, agenzia immobiliare a Solaro dal 1988. Cerchiamo persone motivate per crescere insieme nel mercato della Brianza Ovest.",
};

const POINTS = [
  {
    Icon: GraduationCap,
    title: "Formazione e affiancamento",
    text: "Cresci al fianco di chi fa questo mestiere da decenni, con metodo e conoscenza del territorio.",
  },
  {
    Icon: Users,
    title: "Un marchio riconosciuto",
    text: "Lavori con un nome conosciuto e stimato a Solaro e nei comuni vicini fin dal 1988.",
  },
  {
    Icon: TrendingUp,
    title: "Crescita concreta",
    text: "Un percorso professionale serio, in un'agenzia che mette al centro le persone, dentro e fuori.",
  },
];

export default function CareersPage() {
  return (
    <div className="pt-24 md:pt-28">
      <section className="mx-auto max-w-7xl px-5 pb-20 md:px-8">
        <div className="grid gap-12 lg:grid-cols-[1fr_minmax(380px,500px)] lg:gap-16">
          <div className="lg:pt-8">
            <p className="eyebrow">Lavora con noi</p>
            <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.05] text-paper md:text-6xl">
              Costruiamo
              <br />
              <em className="text-gold">il prossimo capitolo</em>
            </h1>
            <p className="mt-6 max-w-md text-lg font-light leading-relaxed text-paper-dim">
              Dal {AGENCY.foundedYear} aiutiamo le persone a trovare e vendere
              casa. Se condividi i nostri valori, trasparenza, competenza e
              attenzione al cliente, vogliamo conoscerti.
            </p>

            <ul className="mt-10 space-y-6">
              {POINTS.map(({ Icon, title, text }) => (
                <li key={title} className="flex gap-4">
                  <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold/12 text-gold">
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <div>
                    <p className="font-medium text-paper">{title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-mist">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:pt-2">
            <CareersForm />
          </div>
        </div>
      </section>
    </div>
  );
}
