import { defineField, defineType } from "sanity";
import { IMAGE_ACCEPT, IMAGE_GUIDE, imageQuality, maxChars } from "@/sanity/lib/mediaRules";
import { hideForContributors } from "@/sanity/lib/editorial";

export default defineType({
  name: "mediaItem",
  title: "Visuel",
  type: "object",
  options: {
    collapsible: false,
    collapsed: false,
  },

  preview: {
    select: {
      title: "caption.fr",
      subtitle: "alt.fr",
      media: "image",
    },
    prepare({ title, subtitle, media }) {
      return {
        title: title || "Visuel",
        subtitle: subtitle || "Ajoute une image et un texte alternatif",
        media,
      };
    },
  },

  fields: [
    defineField({
      name: "image",
      title: "Photo à importer",
      description: `Glisse une photo ici ou clique pour l'importer. ${IMAGE_GUIDE} Utilise « Point focal » pour choisir la zone qui reste visible quand la photo est recadrée.`,
      type: "image",
      options: {
        hotspot: true,
        accept: IMAGE_ACCEPT,
      },
      validation: (Rule) => [
        Rule.custom(imageQuality()).warning(),
        Rule.custom((value, context) => {
          const parent = context.parent as { imageUrl?: string } | undefined;

          // ✅ OK si image OU imageUrl
          if (value || parent?.imageUrl) {
            return true;
          }

          return "Ajoute une photo.";
        }),
      ],
    }),

    defineField({
      name: "alt",
      title: "Description de la photo (conseillé)",
      description: "Décris en une phrase ce que montre la photo (ex. « Le crew en costume sur la road de Londres »). Lu par les malvoyants et par Google.",
      type: "localizedString",
      validation: (Rule) => [
        Rule.custom((value?: { fr?: string }) =>
          value?.fr?.trim() ? true : "Conseillé : décris la photo en une phrase (sinon le site met un texte par défaut).",
        ).warning(),
        Rule.custom(maxChars(125)).warning(),
      ],
    }),

    defineField({
      name: "caption",
      title: "Légende optionnelle",
      description: "Petit texte visible sous l'image si besoin. Facultatif.",
      type: "localizedString",
    }),

    defineField({
      name: "imageUrl",
      title: "URL image externe (legacy)",
      type: "string",
      hidden: hideForContributors,
      description: "Fallback temporaire pour anciens contenus. Utiliser si possible une image JPG, PNG ou WebP.",
    }),
  ],
});
