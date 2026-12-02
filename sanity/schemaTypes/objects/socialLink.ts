import { defineField, defineType } from "sanity";
import { objectFieldsets, readOnlyForContributors } from "@/sanity/lib/editorial";

export default defineType({
  name: "socialLink",
  title: "Réseau social",
  type: "object",
  fieldsets: objectFieldsets,
  preview: { select: { title: "label.fr", subtitle: "href" } },
  fields: [
    defineField({ name: "label", title: "Nom", type: "localizedString", fieldset: "content" }),
    defineField({ name: "href", title: "Lien du profil", type: "url", fieldset: "content" }),
    defineField({ name: "icon", title: "Icône", type: "string", fieldset: "internal", hidden: readOnlyForContributors }),
  ],
});
