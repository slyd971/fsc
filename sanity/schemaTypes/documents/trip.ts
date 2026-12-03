import { EarthGlobeIcon } from "@sanity/icons";
import { defineField, defineType } from "sanity";
import { maxChars } from "@/sanity/lib/mediaRules";

export default defineType({
  name: "trip",
  title: "Trip",
  icon: EarthGlobeIcon,
  type: "document",
  // One page, no tabs: the card first (the only required part), then the
  // trip page, then optional settings folded away.
  fieldsets: [
    {
      name: "card",
      title: "1. La carte du trip",
      description: "Ce qui s'affiche sur l'accueil et la page Trips. Titre, adresse et photo suffisent pour publier.",
    },
    {
      name: "page",
      title: "2. La page du trip (facultatif)",
      description: "Tout est facultatif : une partie laissée vide n'apparaît pas sur le site.",
    },
    {
      name: "settings",
      title: "3. Réglages (facultatif)",
      options: { collapsible: true, collapsed: true },
    },
  ],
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
    // 1. Card (home + Trips page)
    defineField({
      name: "title",
      title: "Titre du trip",
      description: "Ex. « London Carnival ».",
      type: "localizedString",
      fieldset: "card",
      validation: (Rule) =>
        Rule.custom((value?: { fr?: string }) => (value?.fr ? true : "Ajoute au moins le titre en français.")),
    }),
    defineField({
      name: "slug",
      title: "Adresse de la page",
      description: "Clique sur « Générer » : l'adresse est créée à partir du titre (ex. frenchsocacrew.com/trips/london-carnival).",
      type: "localizedSlug",
      fieldset: "card",
      validation: (Rule) =>
        Rule.custom((value?: { fr?: { current?: string } }) =>
          value?.fr?.current ? true : "Clique sur « Générer » pour créer l'adresse de la page.",
        ),
    }),
    defineField({
      name: "image",
      title: "Photo de la carte",
      type: "mediaItem",
      fieldset: "card",
      validation: (Rule) => Rule.required().error("Ajoute la photo du trip."),
    }),
    defineField({
      name: "city",
      title: "Ville",
      description: "Petit texte au-dessus du titre sur l'accueil (ex. London).",
      type: "localizedString",
      fieldset: "card",
    }),
    defineField({
      name: "eyebrow",
      title: "Accroche",
      description: "Petit texte au-dessus du titre sur la page Trips et sur la page du trip (ex. « Notting Hill Carnival »).",
      type: "localizedString",
      fieldset: "card",
      validation: (Rule) => Rule.custom(maxChars(50)).warning(),
    }),
    defineField({
      name: "description",
      title: "Description courte",
      description: "2 phrases maximum, sous le titre de la carte.",
      type: "localizedText",
      fieldset: "card",
      validation: (Rule) => Rule.custom(maxChars(220)).warning(),
    }),
    defineField({
      name: "badge",
      title: "Étiquette sur la photo",
      description: "Facultatif (ex. « Complet », « Nouveau »).",
      type: "localizedString",
      fieldset: "card",
      validation: (Rule) => Rule.custom(maxChars(22)).warning(),
    }),

    // 2. Trip page
    defineField({
      name: "heroImage",
      title: "Grande photo d'ouverture",
      description: "Si vide, la photo de la carte est reprise.",
      type: "mediaItem",
      fieldset: "page",
    }),
    defineField({
      name: "heroDescription",
      title: "Texte d'ouverture",
      description: "Si vide, la description courte est reprise.",
      type: "localizedText",
      fieldset: "page",
      validation: (Rule) => Rule.custom(maxChars(300)).warning(),
    }),
    defineField({
      name: "introTitle",
      title: "Présentation : titre",
      description: "Ex. « Le carnaval de Londres. »",
      type: "localizedString",
      fieldset: "page",
    }),
    defineField({
      name: "introParagraphs",
      title: "Présentation : paragraphes",
      type: "array",
      of: [{ type: "localizedText" }],
      fieldset: "page",
    }),
    defineField({
      name: "experiences",
      title: "Programme",
      description: "Les grands moments du trip (ex. Vendredi : J'Ouvert). Clique sur « Ajouter » pour chaque moment.",
      type: "array",
      fieldset: "page",
      options: { modal: { type: "dialog", width: 2 } },
      of: [
        {
          type: "object",
          title: "Moment",
          preview: {
            select: { title: "title.fr", subtitle: "dateLabel.fr", media: "image.image" },
          },
          fields: [
            defineField({ name: "title", title: "Titre", type: "localizedString" }),
            defineField({ name: "dateLabel", title: "Jour / moment", description: "Ex. « Vendredi soir ».", type: "localizedString" }),
            defineField({ name: "description", title: "Description", type: "localizedText" }),
            defineField({ name: "image", title: "Photo", type: "mediaItem" }),
            defineField({ name: "includes", title: "Points clés", description: "Une ligne par point (facultatif).", type: "array", of: [{ type: "localizedString" }] }),
          ],
        },
      ],
    }),
    defineField({
      name: "pricingOptions",
      title: "Packs et prix",
      type: "array",
      of: [{ type: "pricingOption" }],
      fieldset: "page",
      options: { modal: { type: "dialog", width: 2 } },
    }),

    // 3. Settings
    defineField({
      name: "orderRank",
      title: "Position dans la liste",
      description: "1 = affiché en premier. Si vide, le trip se met après les autres.",
      type: "number",
      fieldset: "settings",
      validation: (Rule) => Rule.min(1).integer(),
    }),
    defineField({ name: "seo", title: "Référencement Google", type: "seo", fieldset: "settings" }),
  ],
});
