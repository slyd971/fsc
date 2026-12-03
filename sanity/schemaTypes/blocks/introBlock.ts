import { defineField, defineType } from "sanity";
import { maxChars } from "@/sanity/lib/mediaRules";
import { objectFieldsets } from "@/sanity/lib/editorial";

export default defineType({
  name: "introBlock",
  title: 'Bloc « À propos » / intro',
  description: 'Présentation du crew (accueil) ou introduction des pages Trips et Galerie.',
  type: "object",
  fieldsets: objectFieldsets,
  preview: {
    select: { title: "title.fr", media: "media.image" },
    prepare: ({ title, media }) => ({
      title: 'Bloc « À propos » / intro',
      subtitle: title || "Sans titre",
      media,
    }),
  },
  fields: [
    defineField({ name: "eyebrow", title: "Sur-titre", type: "localizedString", fieldset: "content", hidden: true }),
    defineField({ name: "title", title: "Titre", type: "localizedString", fieldset: "content", validation: (Rule) => Rule.custom(maxChars(50)).warning(), hidden: true }),
    defineField({ name: "body", title: "Texte", description: "Laisse une ligne vide entre deux paragraphes.", type: "localizedText", fieldset: "content" }),
    defineField({ name: "mediaNote", title: "Note sous la photo", type: "localizedText", fieldset: "content", hidden: true }),
    defineField({ name: "sideKicker", title: "Petit texte latéral", type: "localizedString", fieldset: "content", hidden: true }),
    defineField({ name: "sideTitle", title: "Titre latéral", type: "localizedString", fieldset: "content", hidden: true }),
    defineField({ name: "media", title: "Photo", type: "mediaItem", fieldset: "media" }),
  ],
});
