import { CommentIcon } from "@sanity/icons";
import { defineField, defineType } from "sanity";
import { maxChars } from "@/sanity/lib/mediaRules";

export default defineType({
  name: "testimonial",
  title: "Témoignage",
  icon: CommentIcon,
  type: "document",
  preview: {
    select: { name: "name", city: "city.fr", quote: "quote.fr", featured: "featured" },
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
      type: "string",
      validation: (Rule) => Rule.required().error("Ajoute le nom de la personne."),
    }),
    defineField({
      name: "quote",
      title: "Citation",
      description: "Le témoignage tel que la personne l'a donné, 2 à 4 phrases. L'anglais est facultatif : si vide, le français s'affiche.",
      type: "localizedText",
      validation: (Rule) => [
        Rule.custom((value?: { fr?: string }) => (value?.fr ? true : "Ajoute la citation.")),
        Rule.custom(maxChars(400)).warning(),
      ],
    }),
    defineField({ name: "role", title: "Profil (facultatif)", description: "Petit texte sous le nom, ex. « Voyageuse ».", type: "localizedString" }),
    defineField({ name: "city", title: "Trip (facultatif)", description: "Ex. « Rotterdam 2025 ».", type: "localizedString" }),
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
