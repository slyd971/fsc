import { sizeFromAssetRef } from "@/lib/helpers";
import {
  siteData,
  destinationPages,
  type DestinationPageData,
  type DestinationPreview,
  type GalleryItem,
  type Testimonial,
} from "@/data/site";
import { siteDataEnSeed } from "@/data/site-en-seed";
import type { Locale } from "@/lib/i18n";
import { urlFor } from "@/sanity/lib/image";
import type {
  CmsGalleryFolder,
  CmsGalleryItem,
  CmsSiteSettings,
  CmsTestimonial,
  CmsTrip,
  LocalizedString,
} from "@/sanity/lib/types";

type MaybeLocalizedString = LocalizedString | string | undefined;

type MaybeLocalizedSlug =
  | string
  | {
      fr?: { current?: string };
      en?: { current?: string };
      current?: string;
    }
  | undefined;

const deprecatedImageUrlMap: Record<string, string> = {
  "https://images.unsplash.com/photo-1521335629791-ce4aec67dd53?auto=format&fit=crop&w=1200&q=80":
    "/London/nhc1.jpg",
  "https://images.unsplash.com/photo-1508979828023-2ab1d1f5f3d8?auto=format&fit=crop&w=1200&q=80":
    "/London/nhc2.jpg",
};

function localize(value: MaybeLocalizedString, locale: Locale, fallback = ""): string {
  if (typeof value === "string") {
    return value || fallback;
  }

  return value?.[locale] ?? value?.fr ?? value?.en ?? fallback;
}

function resolveSlug(value: MaybeLocalizedSlug, locale: Locale, fallback = ""): string {
  if (typeof value === "string") {
    return value || fallback;
  }

  return value?.[locale]?.current ?? value?.fr?.current ?? value?.en?.current ?? value?.current ?? fallback;
}

function normalizeImageUrl(url: string | undefined, fallbackImage: string) {
  if (!url) {
    return fallbackImage;
  }

  return deprecatedImageUrlMap[url] ?? url;
}

function imageUrl(
  value:
    | {
        imageUrl?: string;
        image?: { asset?: { _ref: string; _type: "reference" } };
        alt?: MaybeLocalizedString;
      }
    | undefined,
  locale: Locale,
  fallbackImage: string,
  fallbackAlt: string,
) {
  let resolvedImage: string | undefined;

  if (value?.image?.asset) {
    try {
      resolvedImage = urlFor(value.image).width(1800).auto("format").url();
    } catch {
      resolvedImage = undefined;
    }
  }

  if (!resolvedImage && value?.imageUrl) {
    resolvedImage = value.imageUrl;
  }

  return {
    image: normalizeImageUrl(resolvedImage, fallbackImage),
    alt: localize(value?.alt, locale, fallbackAlt),
  };
}

export function mapTripPreview(trip: CmsTrip, locale: Locale): DestinationPreview | null {
  const slug = resolveSlug(trip.slug, locale);

  if (!slug) {
    return null;
  }

  const title = localize(trip.title, locale, "Trip");
  const media = imageUrl(trip.image, locale, "/fsc-crew-1.jpg", `French Soca Crew – ${title}`);

  return {
    slug: slug as DestinationPreview["slug"],
    city: localize(trip.city, locale, ""),
    title,
    eyebrow: localize(trip.eyebrow, locale, ""),
    description: localize(trip.description, locale, ""),
    image: media.image,
    imageAlt: media.alt,
    badge: localize(trip.badge, locale, ""),
  };
}

export function mapTripPage(trip: CmsTrip, locale: Locale): DestinationPageData | null {
  const slug = resolveSlug(trip.slug, locale);

  if (!slug) {
    return null;
  }

  const hero = imageUrl(trip.heroImage ?? trip.image, locale, "/fsc-crew-1.jpg", "Trip hero image");

  return {
    slug: slug as DestinationPageData["slug"],
    title: localize(trip.title, locale, "Trip"),
    eyebrow: localize(trip.eyebrow, locale, ""),
    heroDescription: localize(trip.heroDescription ?? trip.description, locale, ""),
    heroImage: hero.image,
    introTitle: localize(trip.introTitle, locale, ""),
    introParagraphs: (trip.introParagraphs ?? []).map((item) => localize(item, locale)).filter(Boolean),
    experiences: (trip.experiences ?? []).map((item) => {
      const media = imageUrl(item.image, locale, "/fsc-crew-1.jpg", "Experience image");

      return {
        title: localize(item.title, locale, ""),
        date: localize(item.dateLabel, locale, ""),
        description: localize(item.description, locale, ""),
        image: media.image,
        includes: (item.includes ?? []).map((entry) => localize(entry, locale)).filter(Boolean),
      };
    }),
    packs: (trip.pricingOptions ?? []).map((option) => ({
      name: localize(option.name, locale, ""),
      price: localize(option.priceLabel, locale, ""),
      pitch: localize(option.pitch, locale, ""),
      included: (option.included ?? []).map((item) => localize(item, locale)).filter(Boolean),
      notIncluded: (option.excluded ?? []).map((item) => localize(item, locale)).filter(Boolean),
      featured: option.featured,
    })),
  };
}

export function mapTestimonials(items: CmsTestimonial[], locale: Locale): Testimonial[] {
  return items.map((item) => ({
    name: localize(item.name, locale, "Crew member"),
    role: localize(item.role, locale, ""),
    quote: localize(item.quote, locale, ""),
    city: localize(item.city, locale, ""),
    moment: localize(item.moment, locale, ""),
    accent: localize(item.accent, locale, ""),
  }));
}

export function mapGallery(items: CmsGalleryItem[], locale: Locale): GalleryItem[] {
  return items.map((item) => {
    const media = imageUrl(item.image, locale, "/fsc-crew-1.jpg", "Gallery image");

    return {
      id: item._id,
      title: localize(item.title, locale, "Gallery item"),
      tag: item.tag
        ? {
            title: localize(item.tag.title, locale, "Parties"),
            slug: resolveSlug(item.tag.slug, locale, "parties"),
          }
        : undefined,
      image: media.image,
      alt: localize(item.alt ?? item.image?.alt, locale, "Gallery image"),
      size: sizeFromAssetRef((item.image as { image?: { asset?: { _ref?: string } } } | undefined)?.image?.asset?._ref) ?? item.size ?? "landscape",
    };
  });
}

const slugify = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

/**
 * One gallery photo per image dropped in a folder. The folder name is the
 * filter on the gallery page; newest uploads come first.
 */
export function mapGalleryFolders(folders: CmsGalleryFolder[], locale: Locale): GalleryItem[] {
  const items = folders.flatMap((folder) => {
    const folderTitle = localize(folder.title, locale, "");
    const tag = folderTitle
      ? { title: folderTitle, slug: resolveSlug(folder.slug, locale, "") || slugify(folderTitle) }
      : undefined;

    return (folder.photos ?? []).map((photo, index) => ({
      createdAt: photo.createdAt ?? "",
      order: index,
      item: {
        id: photo._key,
        title: folderTitle || "Photo",
        tag,
        image: urlFor(photo).width(1800).auto("format").url(),
        alt: localize(
          photo.alt,
          locale,
          locale === "en"
            ? `French Soca Crew photo${folderTitle ? ` – ${folderTitle}` : ""}`
            : `Photo French Soca Crew${folderTitle ? ` – ${folderTitle}` : ""}`,
        ),
        size: sizeFromAssetRef(photo.asset?._ref) ?? "landscape",
      } satisfies GalleryItem,
    }));
  });

  return items
    .sort((a, b) => (a.createdAt === b.createdAt ? a.order - b.order : a.createdAt < b.createdAt ? 1 : -1))
    .map(({ item }) => item);
}

export function mapSiteSettings(settings: CmsSiteSettings | null, locale: Locale) {
  if (!settings) {
    return null;
  }

  const fallbackShell =
    locale === "en"
      ? {
          metadata: siteDataEnSeed.metadata,
          brand: siteDataEnSeed.brand,
          navigation: siteDataEnSeed.navigation.items,
          contactMethods: siteDataEnSeed.contact.methods,
        }
      : {
          metadata: siteData.metadata,
          brand: siteData.brand,
          navigation: siteData.navigation.items,
          contactMethods: siteData.contact.methods,
        };

  const navigationItems = (settings.navigation ?? [])
    .map((item) => ({
      label: localize(item.label, locale),
      href: item.href ?? "/",
    }))
    .filter((item) => item.label);

  const contactMethods = (settings.contactMethods ?? [])
    .filter((method) => method.href)
    .map((method) => ({
      label: localize(method.label, locale),
      value: localize(method.value, locale),
      detail: localize(method.detail, locale),
      href: method.href as string,
      icon: method.icon ?? "mail",
    }));

  return {
    metadata: {
      title: localize(settings.siteTitle, locale, fallbackShell.metadata.title),
      description: localize(settings.siteDescription, locale, fallbackShell.metadata.description),
    },
    brand: {
      name: localize(settings.brandName, locale, fallbackShell.brand.name),
      tagline: localize(settings.brandTagline, locale, fallbackShell.brand.tagline),
      mark: settings.brandMark ?? fallbackShell.brand.mark,
    },
    // Empty lists in the Studio keep the default menu / contacts instead of
    // leaving the site without navigation or contact channels.
    navigation: {
      items: navigationItems.length ? navigationItems : fallbackShell.navigation.map((item) => ({ ...item })),
    },
    contact: {
      methods: contactMethods.length ? contactMethods : [...fallbackShell.contactMethods],
    },
  };
}

export function getFallbackTripPage(slug: string): DestinationPageData | null {
  return destinationPages[slug as keyof typeof destinationPages] ?? null;
}

export function getFallbackTripPreview(slug: string): DestinationPreview | null {
  return siteData.destinations.find((item) => item.slug === slug) ?? null;
}
