import { defineField, defineType } from "sanity";
import { objectFieldsets } from "@/sanity/lib/editorial";

export default defineType({
  name: "destinationsBlock",
  title: 'Bloc trips',
  description: 'Sélection de trips mis en avant.',
  type: "object",
  fieldsets: objectFieldsets,
  preview: {
    select: { title: "title.fr" },
    prepare: ({ title }) => ({
      title: 'Bloc trips',
      subtitle: title || "Sans titre",
    }),
  },
  fields: [
    defineField({ name: "eyebrow", title: "Sur-titre", type: "localizedString", fieldset: "content" }),
    defineField({ name: "title", title: "Titre", type: "localizedString", fieldset: "content" }),
    defineField({ name: "body", title: "Texte", type: "localizedText", fieldset: "content" }),
    defineField({ name: "items", title: "Trips affichés", description: "Choisis les trips à montrer, dans l'ordre voulu. Vide = tous les trips.", type: "array", of: [{ type: "reference", to: [{ type: "trip" }] }], fieldset: "content" }),
    defineField({ name: "cta", title: "Bouton", type: "cta", fieldset: "content" }),
  ],
});
