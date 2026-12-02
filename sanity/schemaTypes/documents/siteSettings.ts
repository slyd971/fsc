import { CogIcon } from "@sanity/icons";
import { defineField, defineType } from "sanity";
import { documentGroups, readOnlyForContributors } from "@/sanity/lib/editorial";

export default defineType({
  name: "siteSettings",
  title: "Réglages du site",
  icon: CogIcon,
  preview: { prepare: () => ({ title: "Réglages du site" }) },
  type: "document",
  groups: documentGroups,
  fields: [
    defineField({ name: "siteTitle", title: "Titre du site", type: "localizedString", group: "seo" }),
    defineField({ name: "siteDescription", title: "Description du site", type: "localizedText", group: "seo" }),
    defineField({ name: "brandName", title: "Nom de la marque", type: "localizedString", group: "content" }),
    defineField({ name: "brandTagline", title: "Signature de marque", type: "localizedText", group: "content" }),
    defineField({
      name: "brandMark",
      title: "Sigle / marque courte",
      type: "string",
      group: "internal",
      readOnly: readOnlyForContributors,
    }),
    defineField({
      name: "navigation",
      title: "Menu principal",
      description: "Liens du menu en haut et du footer. Utilise des liens internes : /trips, /gallery, /#contact.",
      type: "array",
      group: "settings",
      of: [
        {
          type: "object",
          title: "Lien du menu",
          preview: { select: { title: "label.fr", subtitle: "href" } },
          fields: [
            defineField({ name: "label", title: "Libellé", type: "localizedString" }),
            defineField({ name: "href", title: "Lien", type: "string", validation: (Rule) => Rule.required() }),
          ],
        },
      ],
    }),
    defineField({
      name: "contactMethods",
      title: "Coordonnées de contact",
      description:
        "Affichées dans le footer et la section contact. Le formulaire de contact envoie les demandes vers le WhatsApp (ou l'email) renseigné ici.",
      type: "array",
      group: "content",
      of: [
        {
          type: "object",
          title: "Coordonnée",
          preview: {
            select: { title: "label.fr", subtitle: "value.fr" },
          },
          fields: [
            defineField({
              name: "icon",
              title: "Type",
              type: "string",
              options: {
                list: [
                  { title: "WhatsApp", value: "message-circle" },
                  { title: "Email", value: "mail" },
                  { title: "Téléphone", value: "phone" },
                  { title: "Instagram", value: "instagram" },
                ],
                layout: "radio",
                direction: "horizontal",
              },
              validation: (Rule) => Rule.required().error("Choisis le type de contact."),
            }),
            defineField({ name: "label", title: "Nom affiché", description: "Ex. « WhatsApp »", type: "localizedString" }),
            defineField({ name: "value", title: "Valeur visible", description: "Ex. « +33 6 XX XX XX XX » ou « hello@… »", type: "localizedString" }),
            defineField({ name: "detail", title: "Précision", description: "Ex. « Réponse sous 24 h »", type: "localizedString" }),
            defineField({
              name: "href",
              title: "Lien",
              description:
                "WhatsApp : https://wa.me/336XXXXXXXX (indicatif sans + ni espaces) · Email : mailto:adresse@domaine.com · Téléphone : tel:+336XXXXXXXX",
              type: "string",
              validation: (Rule) =>
                Rule.required().custom((value?: string) =>
                  !value || /^(https?:\/\/|mailto:|tel:|\/)/.test(value)
                    ? true
                    : "Le lien doit commencer par https://, mailto:, tel: ou /",
                ),
            }),
          ],
        },
      ],
    }),
    defineField({
      name: "socialLinks",
      title: "Réseaux sociaux",
      type: "array",
      group: "settings",
      of: [{ type: "socialLink" }],
    }),
  ],
});
