import { defineField, defineType } from "sanity";
import { objectFieldsets } from "@/sanity/lib/editorial";

export default defineType({
  name: "pricingBlock",
  title: 'Bloc tarifs',
  description: 'Comparatif de packs.',
  type: "object",
  fieldsets: objectFieldsets,
  preview: {
    select: { title: "title.fr" },
    prepare: ({ title }) => ({
      title: 'Bloc tarifs',
      subtitle: title || "Sans titre",
    }),
  },
  fields: [
    defineField({ name: "eyebrow", title: "Sur-titre", type: "localizedString", fieldset: "content" }),
    defineField({ name: "title", title: "Titre", type: "localizedString", fieldset: "content" }),
    defineField({ name: "body", title: "Texte", type: "localizedText", fieldset: "content" }),
    defineField({ name: "items", title: "Packs", type: "array", of: [{ type: "pricingOption" }], fieldset: "content" }),
    defineField({ name: "cta", title: "Bouton", type: "cta", fieldset: "content" }),
  ],
});
