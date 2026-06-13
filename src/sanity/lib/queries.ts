import { defineQuery } from "next-sanity";

// SOLO immobili disponibili. L'invariante "venduti/affittati mai pubblici" è spinta
// nel GROQ: i documenti sold/rented (indirizzo, prezzo, foto) non lasciano mai Sanity
// per le pagine pubbliche, invece di affidarsi a un .filter() lato app.
export const AVAILABLE_PROPERTIES_QUERY = defineQuery(`
  *[_type == "property" && status == "available"] | order(featured desc, _createdAt desc){
    code,
    "slug": slug.current,
    title,
    shortTitle,
    city,
    province,
    type,
    contract,
    status,
    price,
    surfaceSqm,
    gardenSqm,
    rooms,
    baths,
    pricePerSqm,
    availability,
    energyClass,
    energyKwh,
    description,
    "lat": location.lat,
    "lng": location.lng,
    "cover": images[0].asset->url,
    "images": images[].asset->url,
    featured
  }
`);

// Solo il CONTEGGIO dei venduti/affittati (per la stat in home): nessun dato sensibile esce.
export const SOLD_COUNT_QUERY = defineQuery(`
  count(*[_type == "property" && status != "available"])
`);

export const TESTIMONIALS_QUERY = defineQuery(`
  *[_type == "testimonial"] | order(order asc, _createdAt asc){
    "quote": quote,
    name,
    source
  }
`);
