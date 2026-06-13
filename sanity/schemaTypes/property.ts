
import { defineType, defineField, defineArrayMember } from "sanity";
import { HomeIcon } from "@sanity/icons";

export const property = defineType({
  name: "property",
  title: "Immobile",
  type: "document",
  icon: HomeIcon,
  groups: [
    { name: "main", title: "Principale", default: true },
    { name: "details", title: "Dettagli" },
    { name: "media", title: "Foto e posizione" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Titolo completo",
      type: "string",
      group: "main",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "shortTitle",
      title: "Titolo breve (usato nelle card)",
      type: "string",
      group: "main",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug (indirizzo della pagina)",
      type: "slug",
      group: "main",
      options: { source: "shortTitle", maxLength: 96 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "code",
      title: "Riferimento",
      type: "string",
      group: "main",
    }),
    defineField({
      name: "status",
      title: "Stato",
      type: "string",
      group: "main",
      initialValue: "available",
      options: {
        layout: "radio",
        list: [
          { title: "Disponibile", value: "available" },
          { title: "Venduto", value: "sold" },
          { title: "Affittato", value: "rented" },
        ],
      },
      description: "Solo gli immobili 'Disponibile' compaiono sul sito.",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "featured",
      title: "In evidenza in home",
      type: "boolean",
      group: "main",
      initialValue: false,
    }),
    defineField({
      name: "type",
      title: "Tipologia",
      type: "string",
      group: "main",
      options: {
        layout: "radio",
        list: [
          { title: "Appartamento", value: "apartment" },
          { title: "Villa", value: "villa" },
          { title: "Commerciale", value: "commercial" },
          { title: "Nuova costruzione", value: "new_construction" },
        ],
      },
      initialValue: "apartment",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "contract",
      title: "Contratto",
      type: "string",
      group: "main",
      options: {
        layout: "radio",
        list: [
          { title: "Vendita", value: "sale" },
          { title: "Affitto", value: "rent" },
        ],
      },
      initialValue: "sale",
    }),
    defineField({
      name: "city",
      title: "Comune",
      type: "string",
      group: "main",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "province",
      title: "Provincia (sigla)",
      type: "string",
      group: "main",
      initialValue: "MI",
      validation: (r) => r.required().max(2),
    }),
    defineField({
      name: "price",
      title: "Prezzo (€)",
      type: "number",
      group: "main",
      description: "Lascia vuoto per 'Prezzo su richiesta'.",
    }),

    // Dettagli
    defineField({ name: "surfaceSqm", title: "Superficie (m²)", type: "number", group: "details" }),
    defineField({ name: "gardenSqm", title: "Giardino (m²)", type: "number", group: "details" }),
    defineField({ name: "rooms", title: "Locali", type: "number", group: "details" }),
    defineField({ name: "baths", title: "Bagni", type: "number", group: "details" }),
    defineField({ name: "pricePerSqm", title: "Prezzo al m² (€)", type: "number", group: "details" }),
    defineField({ name: "availability", title: "Disponibilità (testo)", type: "string", group: "details" }),
    defineField({
      name: "energyClass",
      title: "Classe energetica",
      type: "string",
      group: "details",
      options: {
        list: ["A4", "A3", "A2", "A1", "A", "B", "C", "D", "E", "F", "G"],
      },
    }),
    defineField({ name: "energyKwh", title: "Indice energetico (kWh/m² anno)", type: "string", group: "details" }),
    defineField({
      name: "description",
      title: "Descrizione",
      type: "text",
      rows: 8,
      group: "details",
    }),

    // Media + posizione
    defineField({
      name: "images",
      title: "Foto (la prima è la copertina)",
      type: "array",
      group: "media",
      of: [
        defineArrayMember({
          type: "image",
          options: { hotspot: true },
          fields: [
            defineField({
              name: "alt",
              title: "Testo alternativo",
              type: "string",
            }),
          ],
        }),
      ],
      validation: (r) => r.min(1).warning("Aggiungi almeno una foto"),
    }),
    defineField({
      name: "location",
      title: "Posizione sulla mappa",
      type: "geopoint",
      group: "media",
      description: "Indicativa, riferita alla zona.",
    }),
  ],
  preview: {
    select: { title: "shortTitle", city: "city", status: "status", media: "images.0" },
    prepare({ title, city, status, media }) {
      const label =
        status === "sold" ? " · VENDUTO" : status === "rented" ? " · AFFITTATO" : "";
      return { title, subtitle: `${city ?? ""}${label}`, media };
    },
  },
});