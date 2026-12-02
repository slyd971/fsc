import { EarthGlobeIcon } from "@sanity/icons";
import { defineField, defineType } from "sanity";
import { documentGroups, readOnlyForContributors } from "@/sanity/lib/editorial";

export default defineType({
  name: "trip",
  title: "Trip",
  icon: EarthGlobeIcon,
  type: "document",
  groups: documentGroups,
  orderings: [
    { title: "Ordre d'affichage", name: "orderRankAsc", by: [{ field: "orderRank", direction: "asc" }] },
  ],
  preview: {
    select: { title: "title.fr", city: "city.fr", badge: "badge.fr", media: "image.image" },
    prepare: ({ title, city, badge, media }) => ({
      title: title || "Trip sans titre",
      subtitle: [city, badge].filter(Boolean).join(" · "),
      media,
    }),
  },
  fields: [
    defineField({
      name: "title",
      title: "Titre du trip",
      type: "localizedString",
      group: "content",
      validation: (Rule) =>
        Rule.custom((value?: { fr?: string }) => (value?.fr ? true : "Ajoute au moins le titre en français.")),
    }),
    defineField({
      name: "orderRank",
      title: "Ordre d'affichage",
      description: "1 = affiché en premier sur le site. Laisse vide pour mettre le trip à la fin.",
      type: "number",
      group: "settings",
      validation: (Rule) => Rule.min(1).integer(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      description: "URL publique du trip. Réservé aux admins.",
      type: "localizedSlug",
      group: "settings",
      readOnly: readOnlyForContributors,
    }),
    defineField({ name: "city", title: "Ville", type: "localizedString", group: "content" }),
    defineField({ name: "eyebrow", title: "Sur-titre", description: "Courte accroche au-dessus du titre (ex. « Carnaval d'été »).", type: "localizedString", group: "content" }),
    defineField({ name: "description", title: "Description courte", type: "localizedText", group: "content" }),
    defineField({ name: "heroDescription", title: "Texte du hero", type: "localizedText", group: "content" }),
    defineField({
      name: "image",
      title: "Image de carte",
      description: "Image utilisée dans les listes et cartes du site.",
      type: "mediaItem",
      group: "media",
      validation: (Rule) => Rule.required().error("Ajoute l'image de carte du trip."),
    }),
    defineField({
      name: "heroImage",
      title: "Image hero",
      description: "Grande image d'ouverture de la page trip.",
      type: "mediaItem",
      group: "media",
    }),
    defineField({ name: "badge", title: "Badge", description: "Petite étiquette sur la carte (ex. « Complet », « Nouveau »).", type: "localizedString", group: "content" }),
    defineField({ name: "introTitle", title: "Titre d'introduction", type: "localizedString", group: "content" }),
    defineField({ name: "introParagraphs", title: "Paragraphes d'introduction", type: "array", of: [{ type: "localizedText" }], group: "content" }),
    defineField({
      name: "experiences",
      title: "Moments / expériences",
      description: "Les grandes séquences du trip visibles sur la page détail.",
      type: "array",
      group: "content",
      of: [
        {
          type: "object",
          title: "Moment",
          preview: {
            select: { title: "title.fr", subtitle: "dateLabel.fr", media: "image.image" },
          },
          fields: [
            defineField({ name: "title", title: "Titre", type: "localizedString" }),
            defineField({ name: "dateLabel", title: "Repère date / moment", type: "localizedString" }),
            defineField({ name: "description", title: "Description", type: "localizedText" }),
            defineField({
              name: "image",
              title: "Image",
              description: "Photo liée à ce moment du trip.",
              type: "mediaItem",
            }),
            defineField({ name: "includes", title: "Inclus / points clés", type: "array", of: [{ type: "localizedString" }] }),
          ],
        },
      ],
    }),
    defineField({ name: "pricingOptions", title: "Offres / packs", type: "array", of: [{ type: "pricingOption" }], group: "content" }),
    defineField({ name: "seo", title: "SEO", type: "seo", group: "seo" }),
  ],
});
