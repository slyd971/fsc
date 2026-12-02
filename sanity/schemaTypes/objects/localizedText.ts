import { defineField, defineType } from "sanity";
import BilingualInput from "@/sanity/components/BilingualInput";

export default defineType({
  name: "localizedText",
  title: "Texte long FR / EN",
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
      type: "text",
      rows: 4,
    }),
    defineField({
      name: "en",
      title: "🇬🇧 English",
      type: "text",
      rows: 4,
    }),
  ],
});
