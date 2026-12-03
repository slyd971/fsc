import { defineField, defineType } from "sanity";
import { lockedOnceSetForContributors } from "@/sanity/lib/editorial";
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
      description: "Verrouillée une fois créée, pour ne pas casser les liens déjà partagés.",
      type: "slug",
      options: { source: "title.fr" },
      readOnly: lockedOnceSetForContributors,
    }),
    defineField({
      name: "en",
      title: "🇬🇧 URL anglaise",
      description: "Facultatif : si vide, l'adresse française est utilisée.",
      type: "slug",
      options: { source: "title.en" },
      readOnly: lockedOnceSetForContributors,
    }),
  ],
});
