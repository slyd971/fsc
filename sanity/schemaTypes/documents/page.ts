import { defineField, defineType } from "sanity";
import { documentGroups, readOnlyForContributors } from "@/sanity/lib/editorial";

export default defineType({
  name: "page",
  title: "Page",
  type: "document",
  groups: documentGroups,
  preview: {
    select: { title: "title.fr", id: "_id" },
    prepare: ({ title, id }) => ({
      title: title || "Page",
      subtitle: { "page.home": "Accueil", "page.trips": "/trips", "page.gallery": "/gallery" }[
        String(id).replace(/^drafts\./, "")
      ],
    }),
  },
  fields: [
    defineField({ name: "title", title: "Titre de la page", type: "localizedString", group: "settings" }),
    defineField({
      name: "slug",
      title: "Slug",
      description: "URL publique de la page. Champ réservé aux admins pour éviter les changements involontaires.",
      type: "localizedSlug",
      group: "settings",
      readOnly: readOnlyForContributors,
    }),
    defineField({ name: "seo", title: "SEO", type: "seo", group: "seo" }),
    defineField({
      name: "blocks",
      title: "Sections de la page",
      description:
        "Ce qui se modifie ici : la photo, l'accroche et les chiffres du hero, le texte et la photo « À propos », et les vidéos. Les trips, les photos de la galerie et les témoignages s'affichent automatiquement depuis leurs menus. Les titres des sections sont fixes.",
      type: "array",
      group: "content",
      options: {
        sortable: false,
        // Wider edit window (960 px) so FR/EN fields sit comfortably side by side.
        modal: { type: "dialog", width: 2 },
        disableActions: ["add", "addBefore", "addAfter", "duplicate", "copy", "remove"],
      },
      of: [
        { type: "heroBlock" },
        { type: "introBlock" },
        { type: "destinationsBlock" },
        { type: "galleryBlock" },
        { type: "videoBlock" },
        { type: "testimonialsBlock" },
        { type: "pricingBlock" },
        { type: "contactBlock" },
      ],
    }),
  ],
});
