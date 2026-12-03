import { defineField, defineType } from "sanity";
import { objectFieldsets } from "@/sanity/lib/editorial";

export default defineType({
  name: "cta",
  title: "Bouton",
  type: "object",
  fieldsets: objectFieldsets,
  fields: [
    defineField({ name: "label", title: "Texte du bouton", type: "localizedString", fieldset: "content" }),
    defineField({
      name: "href",
      title: "Lien",
      description: "Page du site (/trips, /gallery, /#contact) ou lien complet (https://…).",
      type: "string",
      fieldset: "content",
      validation: (Rule) =>
        Rule.custom((value?: string) =>
          !value || /^(https?:\/\/|mailto:|tel:|\/|#)/.test(value)
            ? true
            : "Le lien doit commencer par /, #, https://, mailto: ou tel:",
        ),
    }),
    defineField({
      name: "variant",
      title: "Variante",
      type: "string",
      options: { list: ["primary", "secondary"] },
      initialValue: "primary",
      fieldset: "internal",
      // Not used by the site: hidden for everyone.
      hidden: true,
    }),
  ],
});
