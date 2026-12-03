import { defineField, defineType } from "sanity";
import { maxChars } from "@/sanity/lib/mediaRules";
import { objectFieldsets } from "@/sanity/lib/editorial";

export default defineType({
  name: "videoBlock",
  title: 'Bloc vidéos',
  description: 'Vidéos du crew : importe un fichier MP4 ou colle un lien direct vers une vidéo.',
  type: "object",
  fieldsets: objectFieldsets,
  preview: {
    select: { title: "title.fr", media: "items.0.image" },
    prepare: ({ title, media }) => ({
      title: 'Bloc vidéos',
      subtitle: title || "Sans titre",
      media,
    }),
  },
  fields: [
    defineField({ name: "eyebrow", title: "Sur-titre", type: "localizedString", fieldset: "content", hidden: true }),
    defineField({ name: "title", title: "Titre", type: "localizedString", fieldset: "content", validation: (Rule) => Rule.custom(maxChars(40)).warning(), hidden: true }),
    defineField({ name: "body", title: "Texte", type: "localizedText", fieldset: "content", hidden: true }),
    defineField({ name: "items", title: "Vidéos", description: "Affichées côte à côte, dans cet ordre (glisse-dépose pour le changer). 3 vidéos verticales donnent le meilleur rendu.", type: "array", of: [{ type: "videoMediaItem" }], fieldset: "media" }),
    defineField({ name: "cta", title: "Bouton", type: "cta", fieldset: "content", hidden: true }),
  ],
});
