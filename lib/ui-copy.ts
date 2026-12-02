import type { Locale } from "@/lib/i18n";

export const uiCopy = {
  fr: {
    navbar: {
      goHome: "Aller à l'accueil",
      tagline: "Association de voyages carnaval",
      joinCrew: "Rejoindre le crew",
      openMenu: "Ouvrir le menu",
      closeMenu: "Fermer le menu",
    },
    footer: {
      quickLinks: "Liens rapides",
      contact: "Contact",
    },
    switcher: {
      show: "Afficher les options de style",
      hide: "Masquer les options de style",
      close: "Fermer",
      styleLab: "Style lab",
      colorTheme: "Thème couleur",
      fontDirection: "Direction typographique",
    },
    scrollDock: {
      top: "Aller en haut",
      bottom: "Aller en bas",
    },
    video: {
      titleLine1: "En",
      titleLine2: "images.",
      playNext: "Vidéo suivante",
    },
    destinationPreview: {
      kicker: "Nos trips",
      titleLine1: "Choisis ta",
      titleLine2: "road.",
      description:
        "Chaque trip est organisé autour du carnaval : hébergement, programme du week-end et sorties avec le groupe.",
      cta: "Voir tous les trips",
    },
    galleryPreview: {
      kicker: "Galerie",
      titleLine1: "Nos",
      titleLine2: "photos.",
      description:
        "Les photos de nos derniers carnavals.",
      cta: "Voir la galerie",
    },
    testimonials: {
      kicker: "Témoignages",
      titleLine1: "Ils sont partis",
      titleLine2: "avec nous.",
      description:
        "Ce qu'en disent celles et ceux qui ont déjà fait la road avec nous.",
    },
    contact: {
      kicker: "Contact",
      title: "Rejoins la prochaine road.",
      whatsapp: "Réserver sur WhatsApp",
      seeRoads: "Voir les roads",
      open: "Ouvrir",
    },
    pricing: {
      kicker: "Réserver",
      title: "Choisis ton pack.",
      reservation: "Réservation costume",
      description:
        "Les réservations se font directement avec le crew sur WhatsApp : on te donne les disponibilités, le détail des packs et la marche à suivre.",
      whatsapp: "Réserver sur WhatsApp",
      featured: "Le plus équilibré",
      option: "Option de pack",
    },
    destinationHero: {
      cta: "Réserver",
    },
    destinationPage: {
      kicker: "Événements & offres",
      title: "Le programme",
    },
    tripsPage: {
      detailCta: "Voir le détail du trip",
    },
    galleryPage: {
      kicker: "Galerie",
      all: "Tout",
      close: "Fermer",
      previous: "Photo précédente",
      next: "Photo suivante",
    },
  },
  en: {
    navbar: {
      goHome: "Go to home",
      tagline: "Carnival travel association",
      joinCrew: "Join the crew",
      openMenu: "Open menu",
      closeMenu: "Close menu",
    },
    footer: {
      quickLinks: "Quick links",
      contact: "Contact",
    },
    switcher: {
      show: "Show style options",
      hide: "Hide style options",
      close: "Close",
      styleLab: "Style lab",
      colorTheme: "Color theme",
      fontDirection: "Font direction",
    },
    scrollDock: {
      top: "Go to top",
      bottom: "Go to bottom",
    },
    video: {
      titleLine1: "On",
      titleLine2: "camera.",
      playNext: "Next video",
    },
    destinationPreview: {
      kicker: "Our trips",
      titleLine1: "Choose your",
      titleLine2: "road.",
      description:
        "Every trip is built around the carnival: accommodation, the weekend programme and nights out with the group.",
      cta: "See all trips",
    },
    galleryPreview: {
      kicker: "Gallery",
      titleLine1: "Our",
      titleLine2: "photos.",
      description:
        "Photos from our latest carnivals.",
      cta: "See the gallery",
    },
    testimonials: {
      kicker: "Testimonials",
      titleLine1: "They came",
      titleLine2: "with us.",
      description:
        "What people who've already done the road with us say.",
    },
    contact: {
      kicker: "Contact",
      title: "Join the next road.",
      whatsapp: "Book on WhatsApp",
      seeRoads: "See the roads",
      open: "Open",
    },
    pricing: {
      kicker: "Book now",
      title: "Choose your pack.",
      reservation: "Costume reservation",
      description:
        "Bookings are made directly with the crew on WhatsApp: we give you availability, pack details and the next steps.",
      whatsapp: "Book now on WhatsApp",
      featured: "Most balanced",
      option: "Pack option",
    },
    destinationHero: {
      cta: "Book now",
    },
    destinationPage: {
      kicker: "Events & offers",
      title: "The programme",
    },
    tripsPage: {
      detailCta: "View trip details",
    },
    galleryPage: {
      kicker: "Gallery",
      all: "All",
      close: "Close",
      previous: "Previous photo",
      next: "Next photo",
    },
  },
} as const;

export function getUiCopy(locale: Locale) {
  return uiCopy[locale];
}
