export type PropertyType = "apartment" | "villa" | "commercial" | "new_construction";
export type PropertyStatus = "available" | "sold" | "rented";
export type EnergyClass = "A4" | "A3" | "A2" | "A1" | "A" | "B" | "C" | "D" | "E" | "F" | "G";

export interface Property {
  code: string | null;
  slug: string;
  title: string;
  shortTitle: string;
  city: string;
  province: string;
  type: PropertyType;
  contract: "sale" | "rent";
  status: PropertyStatus;
  price: number | null;
  surfaceSqm: number | null;
  gardenSqm: number | null;
  rooms: number | null;
  baths: number | null;
  pricePerSqm: number | null;
  availability: string | null;
  energyClass: EnergyClass | null;
  energyKwh: string | null;
  description: string | null;
  lat: number | null;
  lng: number | null;
  cover: string | null;
  images: string[];
  featured: boolean;
}

export interface PropertyFilters {
  q?: string;
  city?: string;
  type?: PropertyType;
  minPrice?: number;
  maxPrice?: number;
  minRooms?: number;
  minBaths?: number;
  minSqm?: number;
  energy?: EnergyClass;
}

export type SortKey =
  | "recent"
  | "price_asc"
  | "price_desc"
  | "sqm_desc"
  | "sqm_price";
