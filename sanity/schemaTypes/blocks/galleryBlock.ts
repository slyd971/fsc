import { defineField, defineType } from "sanity";
import { objectFieldsets } from "@/sanity/lib/editorial";

export default defineType({
  name: "galleryBlock",
  title: 'Bloc galerie',
  description: 'Aperçu de photos de la galerie.',
  type: "object",
  fieldsets: objectFieldsets,
  preview: {
    select: { title: "title.fr" },
    prepare: ({ title }) => ({
      title: 'Bloc galerie',
      subtitle: title || "Sans titre",
    }),
  },
  fields: [
    defineField({ name: "eyebrow", title: "Sur-titre", type: "localizedString", fieldset: "content" }),
    defineField({ name: "title", title: "Titre", type: "localizedString", fieldset: "content" }),
    defineField({ name: "body", title: "Texte", type: "localizedText", fieldset: "content" }),
    defineField({ name: "items", title: "Photos affichées", description: "Choisis les photos de l'aperçu. Vide = photos les plus récentes.", type: "array", of: [{ type: "reference", to: [{ type: "galleryItem" }] }], fieldset: "content" }),
    defineField({ name: "cta", title: "Bouton", type: "cta", fieldset: "content" }),
  ],
});
