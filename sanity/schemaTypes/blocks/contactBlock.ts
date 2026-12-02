import { defineField, defineType } from "sanity";
import { maxChars } from "@/sanity/lib/mediaRules";
import { objectFieldsets } from "@/sanity/lib/editorial";

export default defineType({
  name: "contactBlock",
  title: 'Bloc contact',
  description: "Dernière section de l'accueil : texte d'appel, boutons et formulaire.",
  type: "object",
  fieldsets: objectFieldsets,
  preview: {
    select: { title: "title.fr" },
    prepare: ({ title }) => ({
      title: 'Bloc contact',
      subtitle: title || "Sans titre",
    }),
  },
  fields: [
    defineField({ name: "eyebrow", title: "Sur-titre", type: "localizedString", fieldset: "content" }),
    defineField({ name: "title", title: "Titre", type: "localizedString", fieldset: "content", validation: (Rule) => Rule.custom(maxChars(50)).warning() }),
    defineField({ name: "body", title: "Texte", type: "localizedText", fieldset: "content" }),
    defineField({ name: "backgroundWord", title: "Mot décoratif en fond", type: "localizedString", fieldset: "content" }),
    defineField({ name: "primaryCta", title: "Bouton principal", description: "Ex. lien WhatsApp : https://wa.me/33600000000", type: "cta", fieldset: "content" }),
    defineField({ name: "secondaryCta", title: "Bouton secondaire", type: "cta", fieldset: "content" }),
  ],
});
