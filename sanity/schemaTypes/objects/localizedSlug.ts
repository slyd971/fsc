import { defineField, defineType } from "sanity";
import { readOnlyForContributors } from "@/sanity/lib/editorial";
import BilingualInput from "@/sanity/components/BilingualInput";

export default defineType({
  name: "localizedSlug",
  title: "Slug FR / EN",
  type: "object",
  options: {
    collapsible: false,
    collapsed: false,
  },
  components: {
    input: BilingualInput,
  },
  fields: [
    defineField({
      name: "fr",
      title: "🇫🇷 URL française",
      description: "Générée depuis le titre. Réservé aux admins.",
      type: "slug",
      options: { source: "title.fr" },
      readOnly: readOnlyForContributors,
    }),
    defineField({
      name: "en",
      title: "🇬🇧 URL anglaise",
      description: "Générée depuis le titre. Réservé aux admins.",
      type: "slug",
      options: { source: "title.en" },
      readOnly: readOnlyForContributors,
    }),
  ],
});
