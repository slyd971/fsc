import { splitWords } from "@/lib/helpers";
import { SiteImage } from "@/components/site/SiteImage";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import { siteData, type GalleryItem } from "@/data/site";
import type { Locale } from "@/lib/i18n";
import { withLocalePath } from "@/lib/i18n";
import { getUiCopy } from "@/lib/ui-copy";

function getSectionTitleLines(title: string) {
  const words = splitWords(title);

  if (words.length <= 1) {
    return [title];
  }

  return [words.slice(0, -1).join(" "), words.slice(-1)[0]];
}

/** One large photo + four small ones on desktop, a 2-column grid on mobile. */
const PREVIEW_COUNT = 5;

export function GalleryPreviewSection({
  locale = "fr",
  items = siteData.gallery.items,
  content,
}: {
  locale?: Locale;
  items?: GalleryItem[];
  content?: {
    eyebrow: string;
    title: string;
    description: string;
    cta: { label: string; href: string };
  };
}) {
  const copy = getUiCopy(locale).galleryPreview;

  const section = content ?? {
    eyebrow: copy.kicker,
    title: `${copy.titleLine1} ${copy.titleLine2}`,
    description: copy.description,
    cta: { label: copy.cta, href: "/gallery" },
  };

  const titleLines = getSectionTitleLines(section.title);
  const photos = items.slice(0, PREVIEW_COUNT);
  const galleryHref = withLocalePath(section.cta.href, locale);

  if (!photos.length) {
    return null;
  }

  return (
    <section
      id="gallery-preview"
      className="theme-border relative overflow-hidden border-t px-4 py-14 sm:px-8 sm:py-20 lg:px-12 lg:py-24"
    >
      <div className="theme-section-gallery-bg absolute inset-0" />
      <div className="theme-section-gallery-overlay absolute inset-0" />
      <div className="grain-overlay" />

      <div className="section-shell relative z-10">
        <Reveal>
          <div className="grid gap-6 lg:grid-cols-[0.82fr_1.18fr] lg:items-end">
            <div>
              <div className="editorial-kicker">{section.eyebrow}</div>
              <h2 className="section-title mt-4 max-w-[10ch] text-[clamp(1.85rem,7.2vw,4.5rem)] leading-[0.88]">
                {titleLines.map((line) => (
                  <span key={line} className="block whitespace-nowrap">
                    {line}
                  </span>
                ))}
              </h2>
            </div>

            <div className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end">
              {section.description ? (
                <p className="text-muted max-w-2xl text-sm leading-6 sm:text-base sm:leading-7 md:text-lg md:leading-8">
                  {section.description}
                </p>
              ) : (
                <span />
              )}
              <Link href={galleryHref} className="button-editorial button-editorial-secondary premium-sheen">
                {section.cta.label}
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:grid-rows-2">
            {photos.map((photo, index) => (
              <Link
                key={photo.id}
                href={galleryHref}
                aria-label={photo.alt}
                className={`group relative block overflow-hidden rounded-[1.3rem] sm:rounded-[1.7rem] ${
                  index === 0
                    ? "col-span-2 aspect-[4/3] lg:row-span-2 lg:aspect-auto"
                    : "aspect-square"
                }`}
              >
                <SiteImage
                  src={photo.image}
                  alt={photo.alt}
                  sizes={index === 0 ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"}
                  className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                />
              </Link>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
