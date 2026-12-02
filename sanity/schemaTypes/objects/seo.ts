import { defineField, defineType } from "sanity";
import { maxChars } from "@/sanity/lib/mediaRules";
import { objectFieldsets } from "@/sanity/lib/editorial";

export default defineType({
  name: "seo",
  title: "Référencement (Google, partage)",
  type: "object",
  fieldsets: objectFieldsets,
  fields: [
    defineField({ name: "title", title: "Titre Google", description: "60 caractères maximum.", type: "localizedString", fieldset: "content", validation: (Rule) => Rule.custom(maxChars(60)).warning() }),
    defineField({ name: "description", title: "Description Google", description: "150 caractères environ.", type: "localizedText", fieldset: "content", validation: (Rule) => Rule.custom(maxChars(160)).warning() }),
    defineField({ name: "image", title: "Image de partage", description: "Affichée quand le lien est partagé (WhatsApp, Instagram…).", type: "image", fieldset: "media" }),
  ],
});
