import { defineField, defineType } from "sanity";
import BilingualInput from "@/sanity/components/BilingualInput";

export default defineType({
  name: "localizedString",
  title: "Texte FR / EN",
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
      title: "🇫🇷 Français",
      type: "string",
    }),
    defineField({
      name: "en",
      title: "🇬🇧 English",
      type: "string",
    }),
  ],
});
