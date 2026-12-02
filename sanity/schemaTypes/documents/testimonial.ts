import { CommentIcon } from "@sanity/icons";
import { defineField, defineType } from "sanity";
import { maxChars } from "@/sanity/lib/mediaRules";
import { documentGroups } from "@/sanity/lib/editorial";

export default defineType({
  name: "testimonial",
  title: "Témoignage",
  icon: CommentIcon,
  type: "document",
  groups: documentGroups,
  preview: {
    select: { name: "name.fr", city: "city.fr", quote: "quote.fr", featured: "featured" },
    prepare: ({ name, city, quote, featured }) => ({
      title: `${featured ? "★ " : ""}${name || "Témoignage sans nom"}${city ? ` · ${city}` : ""}`,
      subtitle: quote ? `« ${quote.slice(0, 80)}${quote.length > 80 ? "…" : ""} »` : "Citation à compléter",
    }),
  },
  fields: [
    defineField({
      name: "name",
      title: "Prénom et initiale",
      description: "Ex. « Camille R. »",
      type: "localizedString",
      group: "content",
      validation: (Rule) =>
        Rule.custom((value?: { fr?: string }) => (value?.fr ? true : "Ajoute le nom de la personne.")),
    }),
    defineField({
      name: "quote",
      title: "Citation",
      description: "Le témoignage tel que la personne l'a donné. 2 à 4 phrases idéalement.",
      type: "localizedText",
      group: "content",
      validation: (Rule) => [
        Rule.custom((value?: { fr?: string }) => (value?.fr ? true : "Ajoute la citation.")),
        Rule.custom(maxChars(400)).warning(),
      ],
    }),
    defineField({ name: "role", title: "Profil", description: "Ex. « Voyageuse Rotterdam »", type: "localizedString", group: "content" }),
    defineField({ name: "city", title: "Ville / trip", type: "localizedString", group: "content" }),
    defineField({ name: "moment", title: "Moment marquant", description: "Ex. « J'Ouvert à Londres »", type: "localizedString", group: "content", hidden: true }),
    defineField({ name: "accent", title: "Mot-clé", description: "Un mot qui résume l'expérience.", type: "localizedString", group: "content", hidden: true }),
    defineField({
      name: "featured",
      title: "Mettre en avant",
      description: "Les témoignages mis en avant s'affichent en premier.",
      type: "boolean",
      initialValue: false,
      group: "settings",
    }),
  ],
});
