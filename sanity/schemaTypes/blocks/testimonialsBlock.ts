import { defineField, defineType } from "sanity";
import { objectFieldsets } from "@/sanity/lib/editorial";

export default defineType({
  name: "testimonialsBlock",
  title: 'Bloc témoignages',
  description: 'Avis et retours de voyageurs.',
  type: "object",
  fieldsets: objectFieldsets,
  preview: {
    select: { title: "title.fr" },
    prepare: ({ title }) => ({
      title: 'Bloc témoignages',
      subtitle: title || "Sans titre",
    }),
  },
  fields: [
    defineField({ name: "eyebrow", title: "Sur-titre", type: "localizedString", fieldset: "content" }),
    defineField({ name: "title", title: "Titre", type: "localizedString", fieldset: "content" }),
    defineField({ name: "body", title: "Texte", type: "localizedText", fieldset: "content" }),
    defineField({ name: "backgroundWord", title: "Mot décoratif en fond", type: "localizedString", fieldset: "content", hidden: true }),
    defineField({ name: "items", title: "Témoignages affichés", description: "Vide = tous les témoignages.", type: "array", of: [{ type: "reference", to: [{ type: "testimonial" }] }], fieldset: "content" }),
  ],
});
