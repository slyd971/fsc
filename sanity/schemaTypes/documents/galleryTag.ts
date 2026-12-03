import { ImagesIcon } from "@sanity/icons";
import { defineField, defineType } from "sanity";
import { IMAGE_ACCEPT, IMAGE_GUIDE } from "@/sanity/lib/mediaRules";

const PREVIEW_MAX = 50;

/**
 * A gallery folder (London, Rotterdam…) holds its photos directly: drop
 * several photos at once on the list, then publish. Nothing else to fill in.
 */
export default defineType({
  name: "galleryTag",
  title: "Dossier de la galerie",
  type: "document",
  icon: ImagesIcon,
  // List previews only receive plain values, not a whole array: the photo
  // count is read from the first PREVIEW_MAX photos.
  preview: {
    select: {
      title: "title.fr",
      media: "photos.0",
      ...Object.fromEntries(
        Array.from({ length: PREVIEW_MAX }, (_, index) => [`photo${index}`, `photos.${index}._key`]),
      ),
    },
    prepare(selection: Record<string, unknown>) {
      const count = Array.from({ length: PREVIEW_MAX }, (_, index) => selection[`photo${index}`]).filter(Boolean).length;
      const label = count >= PREVIEW_MAX ? `${PREVIEW_MAX}+ photos` : `${count} photo${count > 1 ? "s" : ""}`;
      return {
        title: (selection.title as string) || "Dossier sans nom",
        subtitle: count ? label : "Aucune photo",
        media: selection.media as never,
      };
    },
  },
  fields: [
    defineField({
      name: "title",
      title: "Nom du dossier",
      description: "Ville ou événement (ex. London, Rotterdam). Sert aussi de filtre sur la page Galerie.",
      type: "localizedString",
      validation: (Rule) =>
        Rule.custom((value?: { fr?: string }) => (value?.fr?.trim() ? true : "Donne un nom au dossier.")),
    }),
    defineField({
      name: "photos",
      title: "Photos",
      description: `Glisse ici plusieurs photos d'un coup depuis ton ordinateur ou ton téléphone, puis clique sur Publier. Glisse-dépose une photo pour changer l'ordre. ${IMAGE_GUIDE}`,
      type: "array",
      options: { layout: "grid" },
      of: [
        {
          type: "image",
          options: { hotspot: true, accept: IMAGE_ACCEPT },
          fields: [
            defineField({
              name: "alt",
              title: "Description (facultatif)",
              description:
                "Une phrase sur ce que montre la photo, pour les malvoyants et Google. Si vide, le site écrit « Photo French Soca Crew – nom du dossier ».",
              type: "localizedString",
            }),
          ],
        },
      ],
    }),
    defineField({
      name: "slug",
      title: "Identifiant du filtre",
      description: "Créé automatiquement à partir du nom du dossier.",
      type: "localizedSlug",
      hidden: true,
    }),
    defineField({
      name: "description",
      title: "Description optionnelle",
      type: "localizedText",
      hidden: true,
    }),
  ],
});
