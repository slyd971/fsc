import { ImageIcon } from "@sanity/icons";
import { defineField, defineType } from "sanity";

export default defineType({
  name: "galleryItem",
  title: "Photo de galerie",
  icon: ImageIcon,
  type: "document",
  preview: {
  select: {
    title: "title.fr",
    alt: "image.alt.fr",
    subtitle: "tag.title.fr",
    media: "image.image",
  },
  prepare({ title, alt, subtitle, media }) {
    return {
      title: title || alt || "Photo sans description",
      subtitle: subtitle || "Tag non renseigné",
      media,
    };
  },
},
  fields: [
    defineField({
      name: "title",
      title: "Titre (ancien champ, plus affiché sur le site)",
      type: "localizedString",
      hidden: true,
    }),
    defineField({
      name: "image",
      title: "Photo",
      description: "Importe la photo puis décris-la en une phrase.",
      type: "mediaItem",
      validation: (Rule) => Rule.required().error("Ajoute le visuel de galerie."),
      options: {
        collapsible: false,
        collapsed: false,
      },
    }),
    defineField({
      name: "tag",
      title: "Dossier",
      description: "Ville ou événement de la photo. Il sert aussi de filtre sur la page Galerie.",
      type: "reference",
      to: [{ type: "galleryTag" }],
      validation: (Rule) => Rule.required().error("Sélectionne un tag de galerie."),
    }),
    defineField({
      name: "category",
      title: "Catégorie héritée",
      description: "Ancien champ conservé pour compatibilité. Le tag galerie devient la source principale.",
      type: "localizedString",
      hidden: true,
    }),
    defineField({
      name: "size",
      title: "Format d’affichage",
      description: "Détecté automatiquement à partir de la photo.",
      hidden: true,
      type: "string",
      options: {
        list: [
          { title: "Portrait", value: "portrait" },
          { title: "Paysage", value: "landscape" },
          { title: "Carré", value: "square" },
        ],
        layout: "radio",
      },
      initialValue: "landscape",
    }),
  ],
});
