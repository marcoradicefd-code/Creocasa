const EUR = new Intl.NumberFormat("it-IT", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

const NUM = new Intl.NumberFormat("it-IT", { maximumFractionDigits: 0 });

export function formatPrice(price: number | null): string {
  if (!price) return "Prezzo su richiesta";
  return EUR.format(price);
}

export function formatNumber(n: number): string {
  return NUM.format(n);
}

export const TYPE_LABEL: Record<string, string> = {
  apartment: "Appartamento",
  villa: "Villa",
  commercial: "Commerciale",
  new_construction: "Nuova costruzione",
};

export const STATUS_LABEL: Record<string, string> = {
  available: "Disponibile",
  sold: "Venduto",
  rented: "Affittato",
};
