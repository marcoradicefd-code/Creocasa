import { defineType, defineField } from "sanity";
import { StarIcon } from "@sanity/icons";

export const testimonial = defineType({
  name: "testimonial",
  title: "Recensione",
  type: "document",
  icon: StarIcon,
  fields: [
    defineField({ name: "quote", title: "Testo", type: "text", rows: 4, validation: (r) => r.required() }),
    defineField({ name: "name", title: "Nome", type: "string", validation: (r) => r.required() }),
    defineField({ name: "source", title: "Fonte", type: "string", initialValue: "Recensione Google" }),
    defineField({ name: "order", title: "Ordine", type: "number", initialValue: 0 }),
  ],
  preview: {
    select: { title: "name", subtitle: "quote" },
  },
});
