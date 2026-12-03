import type { Locale } from "@/lib/i18n";

/**
 * Fixed texts of the homepage sections: titles, short texts and buttons.
 * They are part of the layout (a longer title breaks it), so they live in the
 * code and not in the Studio. What the crew edits often stays in Sanity:
 * trips, gallery photos, testimonials, videos, the hero (photo, tagline,
 * figures) and the "About" text and photo.
 */
type SectionCopy = {
  hero: {
    eyebrow: string;
    title: string;
    chorusItems: string[];
    primaryCta: { label: string; href: string };
    secondaryCta: { label: string; href: string };
  };
  about: { eyebrow: string; title: string };
  video: { eyebrow: string; title: string; description: string; cta: { label: string; href: string } };
  destinations: { eyebrow: string; title: string; description: string; cta: { label: string; href: string } };
  gallery: { eyebrow: string; title: string; description: string; cta: { label: string; href: string } };
  testimonials: { eyebrow: string; title: string; description: string };
  contact: {
    eyebrow: string;
    title: string;
    description: string;
    primaryCtaLabel: string;
    secondaryCta: { label: string; href: string };
  };
};

const INSTAGRAM = "https://www.instagram.com/frenchsocacrew/";

export const sectionCopy: Record<Locale, SectionCopy> = {
  fr: {
    hero: {
      eyebrow: "Association française · voyages carnaval et soca",
      title: "French Soca Crew",
      chorusItems: ["Soca", "Carnaval", "Diaspora caribéenne", "Voyages en groupe"],
      primaryCta: { label: "Découvrir nos trips", href: "/#trips" },
      secondaryCta: { label: "Nous contacter", href: "/#contact" },
    },
    about: { eyebrow: "À propos", title: "Qui on est." },
    video: {
      eyebrow: "Vidéos",
      title: "En images.",
      description: "Quelques vidéos de nos derniers carnavals.",
      cta: { label: "Plus sur Instagram", href: INSTAGRAM },
    },
    destinations: {
      eyebrow: "Nos trips",
      title: "Choisis ta road.",
      description:
        "Chaque trip est organisé autour du carnaval : hébergement, programme du week-end et sorties avec le groupe.",
      cta: { label: "Voir tous les trips", href: "/trips" },
    },
    gallery: {
      eyebrow: "Galerie",
      title: "Nos photos.",
      description: "Les photos de nos derniers carnavals.",
      cta: { label: "Voir la galerie", href: "/gallery" },
    },
    testimonials: {
      eyebrow: "Témoignages",
      title: "Ils sont partis avec nous.",
      description: "Ce qu'en disent celles et ceux qui ont déjà fait la road avec nous.",
    },
    contact: {
      eyebrow: "Contact",
      title: "Prépare ta prochaine road.",
      description:
        "Une question sur un trip, une réservation ou un partenariat ? Écris-nous sur WhatsApp, on répond vite.",
      primaryCtaLabel: "Réserver sur WhatsApp",
      secondaryCta: { label: "Voir les roads", href: "/trips" },
    },
  },
  en: {
    hero: {
      eyebrow: "French association · carnival and soca trips",
      title: "French Soca Crew",
      chorusItems: ["Soca", "Carnival", "Caribbean diaspora", "Group trips"],
      primaryCta: { label: "Discover our trips", href: "/#trips" },
      secondaryCta: { label: "Contact us", href: "/#contact" },
    },
    about: { eyebrow: "About us", title: "Who we are." },
    video: {
      eyebrow: "Videos",
      title: "On camera.",
      description: "A few clips from our latest carnivals.",
      cta: { label: "More on Instagram", href: INSTAGRAM },
    },
    destinations: {
      eyebrow: "Our trips",
      title: "Choose your road.",
      description:
        "Each trip is built around the carnival: accommodation, the weekend programme and nights out with the group.",
      cta: { label: "See all trips", href: "/trips" },
    },
    gallery: {
      eyebrow: "Gallery",
      title: "Our photos.",
      description: "Photos from our latest carnivals.",
      cta: { label: "See the gallery", href: "/gallery" },
    },
    testimonials: {
      eyebrow: "Testimonials",
      title: "They came with us.",
      description: "What people who've already done the road with us say.",
    },
    contact: {
      eyebrow: "Contact",
      title: "Plan your next road.",
      description:
        "A question about a trip, a booking or a partnership? Message us on WhatsApp, we reply fast.",
      primaryCtaLabel: "Book on WhatsApp",
      secondaryCta: { label: "See the roads", href: "/trips" },
    },
  },
};
