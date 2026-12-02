import { defineField, defineType } from "sanity";
import { objectFieldsets } from "@/sanity/lib/editorial";

export default defineType({
  name: "statItem",
  title: "Chiffre clé",
  type: "object",
  fieldsets: objectFieldsets,
  preview: {
    select: { value: "value", label: "label.fr" },
    prepare: ({ value, label }) => ({ title: [value, label].filter(Boolean).join(" — ") || "Chiffre clé" }),
  },
  fields: [
    defineField({ name: "value", title: "Chiffre", description: "Ex. « 10+ »", type: "string", fieldset: "content" }),
    defineField({ name: "label", title: "Légende", description: "Ex. « Années d'expérience »", type: "localizedString", fieldset: "content" }),
    defineField({
      name: "icon",
      title: "Icône",
      type: "string",
      fieldset: "content",
      options: {
        list: [
          { title: "Étincelles", value: "sparkles" },
          { title: "Carte", value: "map" },
          { title: "Lever de soleil", value: "sunrise" },
          { title: "Verre", value: "glass" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
      initialValue: "sparkles",
    }),
  ],
});
