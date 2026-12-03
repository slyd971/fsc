import { defineField, defineType } from "sanity";
import { IMAGE_ACCEPT, IMAGE_GUIDE, VIDEO_ACCEPT, VIDEO_GUIDE, directVideoUrl, imageQuality, videoHeavy, videoTooLarge } from "@/sanity/lib/mediaRules";

export default defineType({
  name: "videoMediaItem",
  title: "Vidéo",
  type: "object",
  options: {
    collapsible: false,
    collapsed: false,
  },
  preview: {
    select: {
      title: "caption.fr",
      subtitle: "videoUrl",
      media: "image",
      fileName: "videoFile.asset.originalFilename",
    },
    prepare({ title, subtitle, media, fileName }) {
      return {
        title: title || "Élément vidéo",
        subtitle: fileName || subtitle || "Ajoute une vidéo ou une URL vidéo",
        media,
      };
    },
  },
  fields: [
    defineField({
      name: "image",
      title: "Image de couverture",
      description: `Image affichée avant la lecture (et à la place de la vidéo si aucune n'est fournie). ${IMAGE_GUIDE}`,
      type: "image",
      options: {
        hotspot: true,
        accept: IMAGE_ACCEPT,
      },
      validation: (Rule) => [
        Rule.required().error("Ajoute une image de couverture."),
        Rule.custom(imageQuality(600)).warning(),
      ],
    }),
    defineField({
      name: "alt",
      title: "Texte alternatif",
      description: "Décris simplement ce que montre l'image de couverture. Renseigne FR et EN.",
      type: "localizedString",
      validation: (Rule) => Rule.required().error("Ajoute un texte alternatif."),
    }),
    defineField({
      name: "caption",
      title: "Titre / légende",
      description: "Texte visible dans le bloc vidéo. Renseigne FR et EN si besoin.",
      type: "localizedString",
    }),
    defineField({
      name: "format",
      title: "Format de la vidéo",
      description: "Verticale pour une vidéo filmée au téléphone (reel, story), horizontale pour un clip 16:9.",
      type: "string",
      options: {
        list: [
          { title: "Verticale (9:16)", value: "vertical" },
          { title: "Horizontale (16:9)", value: "horizontal" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
      initialValue: "vertical",
    }),
    defineField({
      name: "videoFile",
      title: "Fichier vidéo",
      description: `Importe la vidéo ici. ${VIDEO_GUIDE}`,
      type: "file",
      options: {
        accept: VIDEO_ACCEPT,
      },
      validation: (Rule) => [Rule.custom(videoTooLarge), Rule.custom(videoHeavy).warning()],
    }),
    defineField({
      name: "videoUrl",
      title: "URL vidéo externe",
      description:
        "Seulement si la vidéo est déjà hébergée ailleurs : lien direct vers le fichier (.mp4, .mov, .webm). Les liens Instagram, TikTok ou YouTube ne fonctionnent pas : importe plutôt le fichier ci-dessus.",
      type: "url",
      validation: (Rule) => Rule.custom(directVideoUrl),
    }),
  ],
});
