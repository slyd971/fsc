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
      description: "Clique sur « Generate » pour la créer depuis le titre. Elle est ensuite verrouillée pour ne pas casser les liens (modifiable par un admin).",
      type: "slug",
      options: { source: "title.fr" },
      readOnly: lockedOnceSetForContributors,
    }),
    defineField({
      name: "en",
      title: "🇬🇧 URL anglaise",
      description: "Idem en anglais. Laisse vide pour réutiliser l'URL française.",
      type: "slug",
      options: { source: "title.en" },
      readOnly: lockedOnceSetForContributors,
    }),
  ],
});
