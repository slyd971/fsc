import { defineField, defineType } from "sanity";
import { maxChars } from "@/sanity/lib/mediaRules";
import { objectFieldsets } from "@/sanity/lib/editorial";

export default defineType({
  name: "heroBlock",
  title: "Bandeau d'ouverture (hero)",
  description: "Grand titre, photo de fond, boutons et chiffres clés en haut de l'accueil.",
  type: "object",
  fieldsets: objectFieldsets,
  preview: {
    select: { title: "title.fr", media: "media.image" },
    prepare: ({ title, media }) => ({
      title: "Bandeau d'ouverture (hero)",
      subtitle: title || "Sans titre",
      media,
    }),
  },
  fields: [
    defineField({ name: "microLabel", title: "Petite phrase au-dessus du titre", type: "localizedString", fieldset: "content", hidden: true }),
    defineField({ name: "eyebrow", title: "Sur-titre", description: "Courte accroche affichée au-dessus du titre.", type: "localizedString", fieldset: "content", validation: (Rule) => Rule.custom(maxChars(90)).warning(), hidden: true }),
    defineField({ name: "title", title: "Titre principal", type: "localizedString", fieldset: "content", validation: (Rule) => Rule.custom(maxChars(40)).warning(), hidden: true }),
    defineField({ name: "body", title: "Texte d'introduction", type: "localizedText", fieldset: "content", validation: (Rule) => Rule.custom(maxChars(240)).warning() }),
    // No longer displayed on the hero: hidden so nobody edits a field without effect.
    defineField({ name: "backgroundWord", title: "Mot décoratif en fond", type: "localizedString", fieldset: "content", hidden: true }),
    defineField({ name: "media", title: "Photo de fond", type: "mediaItem", fieldset: "media" }),
    defineField({ name: "primaryCta", title: "Bouton principal", type: "cta", fieldset: "content", hidden: true }),
    defineField({ name: "secondaryCta", title: "Bouton secondaire", type: "cta", fieldset: "content", hidden: true }),
    defineField({ name: "stats", title: "Chiffres clés", description: "4 chiffres maximum pour garder la mise en page propre.", type: "array", of: [{ type: "statItem" }], fieldset: "content", validation: (Rule) => Rule.max(4).warning("Au-delà de 4 chiffres, la ligne devient chargée.") }),
    defineField({ name: "chorusItems", title: "Mots du bandeau défilant", type: "array", of: [{ type: "localizedString" }], fieldset: "content", hidden: true }),
  ],
});
