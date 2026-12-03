import { CommentIcon } from "@sanity/icons";
import { defineField, defineType } from "sanity";
import { maxChars } from "@/sanity/lib/mediaRules";

export default defineType({
  name: "testimonial",
  title: "Témoignage",
  icon: CommentIcon,
  type: "document",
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
      validation: (Rule) =>
        Rule.custom((value?: { fr?: string }) => (value?.fr ? true : "Ajoute le nom de la personne.")),
    }),
    defineField({
      name: "quote",
      title: "Citation",
      description: "Le témoignage tel que la personne l'a donné. 2 à 4 phrases idéalement.",
      type: "localizedText",
      validation: (Rule) => [
        Rule.custom((value?: { fr?: string }) => (value?.fr ? true : "Ajoute la citation.")),
        Rule.custom(maxChars(400)).warning(),
      ],
    }),
    defineField({ name: "role", title: "Profil", description: "Ex. « Voyageuse Rotterdam »", type: "localizedString" }),
    defineField({ name: "city", title: "Ville / trip", type: "localizedString" }),
    defineField({ name: "moment", title: "Moment marquant", description: "Ex. « J'Ouvert à Londres »", type: "localizedString", hidden: true }),
    defineField({ name: "accent", title: "Mot-clé", description: "Un mot qui résume l'expérience.", type: "localizedString", hidden: true }),
    defineField({
      name: "featured",
      title: "Mettre en avant",
      description: "Les témoignages mis en avant s'affichent en premier.",
      type: "boolean",
      initialValue: false,
    }),
  ],
});
