import { sectionCopy } from "@/data/section-copy";
import { sizeFromAssetRef } from "@/lib/helpers";
import {
  siteData,
  destinationPages,
  type DestinationPageData,
  type DestinationPreview,
  type GalleryItem,
  type Testimonial,
  type VideoShowcaseItem,
} from "@/data/site";
import { siteDataEnSeed, destinationPagesEnSeed } from "@/data/site-en-seed";
import { defaultLocale, type Locale } from "@/lib/i18n";
import { stegaClean } from "next-sanity";
import { client, getSanityFetchOptions } from "@/sanity/lib/client";
import { urlFor } from "@/sanity/lib/image";
import { sanityFetch } from "@/sanity/lib/live";
import {
  mapGallery,
  mapGalleryFolders,
  mapSiteSettings,
  mapTestimonials,
  mapTripPage,
  mapTripPreview,
} from "@/sanity/lib/mappers";
import {
  galleryFoldersQuery,
  galleryItemsQuery,
  pageByIdQuery,
  siteSettingsQuery,
  testimonialsQuery,
  tripBySlugQuery,
  tripsQuery,
} from "@/sanity/lib/queries";
import type {
  CmsGalleryFolder,
  CmsGalleryItem,
  CmsSiteSettings,
  CmsTestimonial,
  CmsTrip,
} from "@/sanity/lib/types";

type HomePageContent = {
  hero: typeof siteData.hero & {
    microLabel?: string;
    backgroundWord?: string;
    chorusItems?: string[];
  };
  about: typeof siteData.about & {
    mediaNote?: string;
    sideKicker?: string;
    sideTitle?: string;
    image?: string;
    imageAlt?: string;
  };
  video: typeof siteData.video & {
    videos: VideoShowcaseItem[];
  };
  destinations: {
    eyebrow: string;
    title: string;
    description: string;
    cta: typeof siteData.hero.primaryCta;
    items?: DestinationPreview[];
  };
  gallery: {
    eyebrow: string;
    title: string;
    description: string;
    cta: typeof siteData.hero.primaryCta;
    items?: GalleryItem[];
  };
  contact: typeof siteData.contact & {
    eyebrow?: string;
    backgroundWord?: string;
    primaryCta?: typeof siteData.hero.primaryCta;
    secondaryCta?: typeof siteData.hero.primaryCta;
  };
  testimonials: {
    eyebrow?: string;
    title?: string;
    description?: string;
    backgroundWord?: string;
    items?: Testimonial[];
  };
};

type CmsPageBlock = {
  _type?: string;
  microLabel?: Partial<Record<Locale, string>>;
  backgroundWord?: Partial<Record<Locale, string>>;
  eyebrow?: Partial<Record<Locale, string>>;
  title?: Partial<Record<Locale, string>>;
  body?: Partial<Record<Locale, string>>;
  mediaNote?: Partial<Record<Locale, string>>;
  sideKicker?: Partial<Record<Locale, string>>;
  sideTitle?: Partial<Record<Locale, string>>;
  media?: {
    imageUrl?: string;
    alt?: Partial<Record<Locale, string>>;
    image?: {
      asset?: { _ref: string; _type: "reference" };
      imageUrl?: string;
    };
  };
  primaryCta?: {
    label?: Partial<Record<Locale, string>>;
    href?: string;
  };
  secondaryCta?: {
    label?: Partial<Record<Locale, string>>;
    href?: string;
  };
  cta?: {
    label?: Partial<Record<Locale, string>>;
    href?: string;
  };
  stats?: Array<{
    value?: string;
    label?: Partial<Record<Locale, string>>;
    icon?: string;
  }>;
  chorusItems?: Partial<Record<Locale, string>>[];
  items?: Array<{
    _id?: string;
    _type?: string;
    name?: Partial<Record<Locale, string>>;
    title?: Partial<Record<Locale, string>>;
    slug?: Partial<Record<Locale, { current: string }>>;
    city?: Partial<Record<Locale, string>>;
    eyebrow?: Partial<Record<Locale, string>>;
    description?: Partial<Record<Locale, string>>;
    badge?: Partial<Record<Locale, string>>;
    role?: Partial<Record<Locale, string>>;
    quote?: Partial<Record<Locale, string>>;
    moment?: Partial<Record<Locale, string>>;
    accent?: Partial<Record<Locale, string>>;
    tag?: {
      _id?: string;
      title?: Partial<Record<Locale, string>>;
      slug?: Partial<Record<Locale, { current: string }>>;
    };
    size?: "portrait" | "landscape" | "square";
    imageUrl?: string;
    alt?: Partial<Record<Locale, string>>;
    caption?: Partial<Record<Locale, string>>;
    image?: {
      imageUrl?: string;
      alt?: Partial<Record<Locale, string>>;
      asset?: { _ref: string; _type: "reference" };
    };
    videoUrl?: string;
    format?: string;
    videoFile?: {
      asset?: {
        url?: string;
        originalFilename?: string;
      };
    };
  }>;
};

type CmsPage = {
  _id: string;
  blocks?: CmsPageBlock[];
};

type ListingPageContent = {
  intro: {
    eyebrow: string;
    title: string;
    description: string;
  };
  destinations?: {
    eyebrow: string;
    title: string;
    description: string;
    items: DestinationPreview[];
  };
  gallery?: {
    eyebrow: string;
    title: string;
    description: string;
    items: GalleryItem[];
  };
};

function localize(
  value: Partial<Record<Locale, string>> | undefined,
  locale: Locale,
  fallback: string,
) {
  return value?.[locale] ?? value?.fr ?? value?.en ?? fallback;
}

function normalizeSlug(slug: string) {
  return slug.trim().toLowerCase().replace(/^\/+|\/+$/g, "");
}

function resolveTripSlugAlias(slug: string) {
  const cleanSlug = normalizeSlug(slug);

  if (cleanSlug === "london") {
    return "london-carnival";
  }

  if (cleanSlug === "rotterdam") {
    return "rotterdam-carnival";
  }

  return cleanSlug;
}

function fallbackShell(locale: Locale) {
  if (locale === "en") {
    return {
      metadata: siteDataEnSeed.metadata,
      brand: siteDataEnSeed.brand,
      navigation: {
        items: siteDataEnSeed.navigation.items.map((item) => ({ ...item })),
      },
      contact: {
        methods: siteDataEnSeed.contact.methods,
      },
    };
  }

  return {
    metadata: siteData.metadata,
    brand: siteData.brand,
    navigation: {
      items: siteData.navigation.items.map((item) => ({ ...item })),
    },
    contact: {
      methods: siteData.contact.methods,
    },
  };
}

function fallbackTrips(locale: Locale): DestinationPreview[] {
  return locale === "en"
    ? (siteDataEnSeed.destinations.map((item) => ({ ...item })) as DestinationPreview[])
    : siteData.destinations.map((item) => ({ ...item }));
}

function fallbackTestimonials(locale: Locale): Testimonial[] {
  return locale === "en"
    ? (siteDataEnSeed.testimonials.map((item) => ({ ...item })) as Testimonial[])
    : siteData.testimonials.map((item) => ({ ...item }));
}

function fallbackGallery(locale: Locale): GalleryItem[] {
  return locale === "en"
    ? (siteDataEnSeed.gallery.items.map((item) => ({ ...item })) as GalleryItem[])
    : siteData.gallery.items.map((item) => ({ ...item }));
}

function fallbackHome(locale: Locale): HomePageContent {
  if (locale === "en") {
    return {
      hero: {
        ...siteDataEnSeed.hero,
        stats: siteDataEnSeed.hero.stats.map((stat) => ({ ...stat })),
        primaryCta: { ...siteDataEnSeed.hero.primaryCta },
        secondaryCta: { ...siteDataEnSeed.hero.secondaryCta },
        imageBadge: siteData.hero.imageBadge,
        imageCaption: siteData.hero.imageCaption,
        backgroundWord: "ROAD",
        chorusItems: ["Soca movement", "Carnival emotion", "Diaspora energy", "Premium roads"],
      },
      about: {
        ...siteData.about,
        ...siteDataEnSeed.about,
        paragraphs: [...siteDataEnSeed.about.paragraphs],
        mediaNote:
          "Planning, music and good vibes, from departure to return.",
        sideKicker: "Not just a booking",
        sideTitle: "We travel as a crew.",
        image: "/London/nhc1.jpg",
        imageAlt: "French Soca Crew group moment",
        highlights: [...siteDataEnSeed.about.highlights],
      },
      video: {
        ...siteDataEnSeed.video,
        videos: siteDataEnSeed.video.videos.map((video) => ({ ...video })),
        cta: { ...siteDataEnSeed.video.cta },
      },
      destinations: {
        eyebrow: "Featured trips",
        title: "Choose your road.",
        description:
          "Each destination should feel like stepping into a full mood: the city, the crew, the soundtrack, the parade pressure, the after-dark pull and the feeling that the whole road is waiting.",
        cta: { label: "Enter this world", href: "/trips" },
        items: siteDataEnSeed.destinations.map((item) => ({ ...item })) as DestinationPreview[],
      },
      gallery: {
        eyebrow: "Gallery",
        title: "Memory in motion.",
        description: siteDataEnSeed.gallery.heroDescription,
        cta: { label: "Explore full gallery", href: "/gallery" },
        items: siteDataEnSeed.gallery.items.map((item) => ({ ...item })) as GalleryItem[],
      },
      contact: {
        ...siteData.contact,
        ...siteDataEnSeed.contact,
        methods: siteDataEnSeed.contact.methods,
        formInterests: [...siteDataEnSeed.contact.formInterests],
        eyebrow: "Final call",
        backgroundWord: "Join",
        primaryCta: { label: "Book on WhatsApp", href: "https://wa.me/33685741516" },
        secondaryCta: { label: "See the roads", href: "/trips" },
      },
      testimonials: {
        eyebrow: "Crew voices",
        title: "Echoes from the road.",
        description:
          "Trust lands best when it feels lived in. These are not polished reviews, but fragments of what the road actually feels like once people have moved with the crew.",
        backgroundWord: "FSC",
        items: siteDataEnSeed.testimonials.map((item) => ({ ...item })) as Testimonial[],
      },
    };
  }

  return {
    hero: {
      ...siteData.hero,
      backgroundWord: "ROAD",
      chorusItems: ["Mouvement soca", "Émotion carnaval", "Énergie diaspora", "Roads premium"],
    },
    about: {
      ...siteData.about,
      mediaNote:
        "Organisation, musique et bonne ambiance, du départ au retour.",
      sideKicker: "Pas juste une réservation",
      sideTitle: "On part en crew.",
      image: "/London/nhc1.jpg",
      imageAlt: "Moment de groupe French Soca Crew",
    },
    video: siteData.video,
    destinations: {
      eyebrow: "Trips à la une",
      title: "Choisis ta road.",
      description:
        "Chaque destination doit donner l'impression d'entrer dans une ambiance complète : la ville, le crew, la bande-son, la pression de la parade, l'appel de l'après-nuit et cette sensation que toute la road t'attend.",
      cta: { label: "Entrer dans cet univers", href: "/trips" },
      items: siteData.destinations.map((item) => ({ ...item })),
    },
    gallery: {
      eyebrow: "Galerie",
      title: "Mémoire en mouvement.",
      description: siteData.gallery.heroDescription,
      cta: { label: "Explorer la galerie complète", href: "/gallery" },
      items: siteData.gallery.items.map((item) => ({ ...item })),
    },
    contact: {
      ...siteData.contact,
      methods: siteData.contact.methods,
      eyebrow: "Dernier appel",
      backgroundWord: "Join",
      primaryCta: {
        label: "Réserver sur WhatsApp",
        href:
          siteData.contact.methods.find((method) => method.label === "WhatsApp")?.href ?? "/#contact",
      },
      secondaryCta: { label: "Voir les roads", href: "/trips" },
    },
    testimonials: {
      eyebrow: "Voix du crew",
      title: "Échos de la road.",
      description:
        "La confiance fonctionne mieux quand elle paraît vécue. Ce ne sont pas des avis trop polis, mais des fragments de ce que l'on ressent vraiment sur la road quand on a bougé avec le crew.",
      backgroundWord: "FSC",
      items: siteData.testimonials.map((item) => ({ ...item })),
    },
  };
}

function splitParagraphs(body: string | undefined, fallbackParagraphs: string[]) {
  if (!body?.trim()) {
    return fallbackParagraphs;
  }

  return body
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function getBlock(page: CmsPage | null, type: string) {
  return page?.blocks?.find((block) => block._type === type);
}

function resolveMediaUrl(
  media:
    | {
        imageUrl?: string;
        image?: {
          asset?: { _ref: string; _type: "reference" };
          imageUrl?: string;
        };
      }
    | undefined,
  fallback: string,
) {
  if (media?.image?.asset) {
    try {
      return urlFor(media.image).width(1800).auto("format").url();
    } catch {
      // Fall through to legacy URLs before using the final fallback.
    }
  }

  if (media?.imageUrl) {
    return media.imageUrl;
  }

  if (media?.image?.imageUrl) {
    return media.image.imageUrl;
  }

  return fallback;
}

function resolveVideoUrl(
  media:
    | {
        videoUrl?: string;
        videoFile?: {
          asset?: {
            url?: string;
          };
        };
      }
    | undefined,
) {
  return media?.videoFile?.asset?.url ?? media?.videoUrl ?? undefined;
}

// Values used for logic (links, icons, layout options, URLs) must stay exact:
// draft preview adds invisible edit markers to strings, so strip them here.
const TECHNICAL_KEYS = new Set(["href", "icon", "size", "variant", "current", "imageUrl", "videoUrl", "format", "_type", "_id"]);

function cleanTechnicalValues<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map(cleanTechnicalValues) as T;
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [
        key,
        TECHNICAL_KEYS.has(key) && typeof entry === "string" ? stegaClean(entry) : cleanTechnicalValues(entry),
      ]),
    ) as T;
  }

  return value;
}

async function safeFetch<T>(
  query: string,
  params: Record<string, unknown> = {},
  tags: string[] = [],
): Promise<T | null> {
  if (!client) {
    return null;
  }

  try {
    if (sanityFetch) {
      const { data } = await sanityFetch({
        query,
        params,
        tags: ["sanity", ...tags],
      });

      return cleanTechnicalValues(data as T);
    }

    return cleanTechnicalValues(await client.fetch<T>(query, params, getSanityFetchOptions(tags)));
  } catch (error) {
    console.error("[sanity] fetch failed, falling back to seed content", { tags, error });
    return null;
  }
}

export async function getSiteShell(locale: Locale = defaultLocale) {
  const settings = await safeFetch<CmsSiteSettings>(
    siteSettingsQuery,
    { locale },
    ["siteSettings", `siteSettings:${locale}`],
  );

  return mapSiteSettings(settings, locale) ?? fallbackShell(locale);
}

export async function getTrips(locale: Locale = defaultLocale): Promise<DestinationPreview[]> {
  const trips = await safeFetch<CmsTrip[]>(
    tripsQuery,
    { locale },
    ["trips", `trips:${locale}`],
  );

  if (!trips?.length) {
    return fallbackTrips(locale);
  }

  const mapped = trips.map((trip) => mapTripPreview(trip, locale)).filter(Boolean) as DestinationPreview[];
  return mapped.length ? mapped : fallbackTrips(locale);
}
export async function getTripPage(
  slug: string,
  locale: Locale = defaultLocale,
): Promise<DestinationPageData | null> {
  const cleanSlug = resolveTripSlugAlias(slug) as DestinationPreview["slug"];

  const trip = await safeFetch<CmsTrip>(
    tripBySlugQuery,
    { slug: cleanSlug, locale },
    ["trip", "trips", `trip:${cleanSlug}`, `trip:${locale}`, `trip:${locale}:${cleanSlug}`],
  );

  const mapped = trip ? mapTripPage(trip, locale) : null;
  if (mapped) {
    return mapped;
  }

  return locale === "en"
    ? destinationPagesEnSeed[cleanSlug] ?? null
    : destinationPages[cleanSlug] ?? null;
}

export async function getTestimonials(locale: Locale = defaultLocale): Promise<Testimonial[]> {
  const testimonials = await safeFetch<CmsTestimonial[]>(
    testimonialsQuery,
    { locale },
    ["testimonials", `testimonials:${locale}`],
  );

  return testimonials?.length ? mapTestimonials(testimonials, locale) : fallbackTestimonials(locale);
}

/**
 * Gallery photos come from the folders (photos dropped directly in a folder).
 * The old one-photo-per-entry list is only read while no folder has photos.
 */
export async function getGalleryItems(locale: Locale = defaultLocale): Promise<GalleryItem[]> {
  const tags = ["gallery", `gallery:${locale}`];
  const folders = await safeFetch<CmsGalleryFolder[]>(galleryFoldersQuery, { locale }, tags);
  const fromFolders = folders?.length ? mapGalleryFolders(folders, locale) : [];
  if (fromFolders.length) {
    return uniqueByImage(fromFolders);
  }

  const items = await safeFetch<CmsGalleryItem[]>(galleryItemsQuery, { locale }, tags);
  return uniqueByImage(items?.length ? mapGallery(items, locale) : fallbackGallery(locale));
}

/** The same photo imported twice (under two names) is shown only once. */
function uniqueByImage(items: GalleryItem[]) {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = item.image.split("?")[0];
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export async function getHomePageContent(locale: Locale = defaultLocale): Promise<HomePageContent> {
  const fallback = fallbackHome(locale);
  const copy = sectionCopy[locale];
  // Trips, photos and testimonials always come from their own lists in the
  // Studio (all trips, latest photos, all testimonials), like the dedicated pages.
  const [page, trips, galleryItems, testimonials, shell] = await Promise.all([
    safeFetch<CmsPage>(
      pageByIdQuery,
      { id: "page.home", locale },
      ["page", "page:home", `page:home:${locale}`],
    ),
    getTrips(locale),
    getGalleryItems(locale),
    getTestimonials(locale),
    getSiteShell(locale),
  ]);
  // Contact channels come from "Réglages du site".
  const whatsappHref =
    shell.contact.methods.find((method) => method.href.includes("wa.me"))?.href ??
    fallback.contact.primaryCta?.href ??
    "/#contact";

  // Only the hero (photo, tagline, figures), the "About" text and photo and
  // the videos are edited in the Studio. Section titles and buttons are fixed
  // in data/section-copy.ts.
  const heroBlock = getBlock(page, "heroBlock");
  const aboutBlock = getBlock(page, "introBlock");
  const videoBlock = getBlock(page, "videoBlock");

  const [aboutIntro, ...aboutRest] = splitParagraphs(
    localize(aboutBlock?.body, locale, [fallback.about.intro, ...fallback.about.paragraphs].join("\n\n")),
    fallback.about.paragraphs,
  );

  return {
    hero: {
      ...fallback.hero,
      eyebrow: copy.hero.eyebrow,
      title: copy.hero.title,
      microLabel: "",
      chorusItems: copy.hero.chorusItems,
      primaryCta: copy.hero.primaryCta,
      secondaryCta: copy.hero.secondaryCta,
      subtitle: localize(heroBlock?.body, locale, fallback.hero.subtitle),
      image: resolveMediaUrl(heroBlock?.media, fallback.hero.image),
      imageAlt: localize(heroBlock?.media?.alt, locale, fallback.hero.imageAlt),
      stats:
        heroBlock?.stats?.length
          ? heroBlock.stats.map((stat, index) => ({
              value: stat.value ?? fallback.hero.stats[index]?.value ?? "",
              label: localize(stat.label, locale, fallback.hero.stats[index]?.label ?? ""),
              icon: (stat.icon ??
                fallback.hero.stats[index]?.icon ??
                "sparkles") as typeof fallback.hero.stats[number]["icon"],
            }))
          : fallback.hero.stats,
    },

    about: {
      ...fallback.about,
      eyebrow: copy.about.eyebrow,
      title: copy.about.title,
      intro: aboutIntro ?? fallback.about.intro,
      paragraphs: aboutRest.length ? aboutRest : fallback.about.paragraphs,
      image: resolveMediaUrl(aboutBlock?.media, fallback.about.image ?? "/London/nhc1.jpg"),
      imageAlt: localize(aboutBlock?.media?.alt, locale, fallback.about.imageAlt ?? ""),
    },

    video: {
      ...fallback.video,
      ...copy.video,
      videos:
        videoBlock?.items?.length
          ? videoBlock.items.map((item, index) => ({
              title: localize(
                item.caption ?? item.alt,
                locale,
                fallback.video.videos[index]?.title ?? `Video ${index + 1}`,
              ),
              poster: resolveMediaUrl(
                item,
                fallback.video.videos[index]?.poster ??
                  fallback.video.videos[0]?.poster ??
                  "/fsc-crew-1.jpg",
              ),
              src: resolveVideoUrl(item) ?? fallback.video.videos[index]?.src,
              format: item.format === "horizontal" ? ("horizontal" as const) : ("vertical" as const),
            }))
          : fallback.video.videos,
    },

    destinations: { ...copy.destinations, items: trips },
    gallery: { ...copy.gallery, items: galleryItems },
    testimonials: { ...copy.testimonials, backgroundWord: "", items: testimonials },

    contact: {
      ...fallback.contact,
      methods: shell.contact.methods as typeof fallback.contact.methods,
      eyebrow: copy.contact.eyebrow,
      title: copy.contact.title,
      description: copy.contact.description,
      primaryCta: { label: copy.contact.primaryCtaLabel, href: whatsappHref },
      secondaryCta: copy.contact.secondaryCta,
    },
  };
}

/**
 * The Trips and Gallery page intros are fixed in their page files, and their
 * lists come from the trips and photos in the Studio: nothing to read here.
 * Kept so the pages keep the same shape.
 */
export async function getListingPageContent(
  _slug: "trips" | "gallery",
  _locale: Locale = defaultLocale,
): Promise<ListingPageContent | null> {
  return null;
}
