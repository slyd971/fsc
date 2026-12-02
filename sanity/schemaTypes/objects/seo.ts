import { defineField, defineType } from "sanity";
import { objectFieldsets } from "@/sanity/lib/editorial";

export default defineType({
  name: "seo",
  title: "Référencement (Google, partage)",
  type: "object",
  fieldsets: objectFieldsets,
  fields: [
    defineField({ name: "title", title: "Titre Google", description: "60 caractères maximum.", type: "localizedString", fieldset: "content" }),
    defineField({ name: "description", title: "Description Google", description: "150 caractères environ.", type: "localizedText", fieldset: "content" }),
    defineField({ name: "image", title: "Image de partage", description: "Affichée quand le lien est partagé (WhatsApp, Instagram…).", type: "image", fieldset: "media" }),
  ],
});
