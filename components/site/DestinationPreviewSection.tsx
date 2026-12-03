import { splitWords } from "@/lib/helpers";
import { SiteImage } from "@/components/site/SiteImage";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import { siteData, type DestinationPreview } from "@/data/site";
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

export function DestinationPreviewSection({
  locale = "fr",
  destinations = siteData.destinations,
  content,
}: {
  locale?: Locale;
  destinations?: DestinationPreview[];
  content?: {
    eyebrow: string;
    title: string;
    description: string;
    cta: { label: string; href: string };
  };
}) {
  const copy = getUiCopy(locale).destinationPreview;
  const section = content ?? {
    eyebrow: copy.kicker,
    title: `${copy.titleLine1} ${copy.titleLine2}`,
    description: copy.description,
    cta: { label: copy.cta, href: "/trips" },
  };
  const titleLines = getSectionTitleLines(section.title);

  return (
    <section
      className="theme-border section-music relative overflow-hidden border-t px-4 py-16 sm:px-8 sm:py-22 lg:px-12 lg:py-28"
      id="trips"
    >
      <div className="theme-section-trips-bg absolute inset-0" />
      <div className="theme-section-trips-overlay absolute inset-0" />
      <div className="grain-overlay" />

      <div className="section-shell relative z-10">
        <Reveal>
          <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
            <div>
              <div className="editorial-kicker">{section.eyebrow}</div>
              <h2 className="section-title mt-4 max-w-[10ch] text-[clamp(1.9rem,6.4vw,4rem)] leading-[0.9]">
                {titleLines.map((line) => (
                  <span key={line} className="block whitespace-nowrap">
                    {line}
                  </span>
                ))}
              </h2>
            </div>
            <p className="text-muted max-w-2xl text-base leading-7 md:text-lg md:leading-8">
              {section.description}
            </p>
          </div>
        </Reveal>

        <div className={`mt-10 grid gap-10 lg:mt-14 ${destinations.length > 1 ? "md:grid-cols-2 md:gap-8" : ""}`}>
          {destinations.map((destination, index) => (
            <Reveal key={destination.slug} delay={0.06 * index}>
              <Link href={withLocalePath(`/trips/${destination.slug}`, locale)} className="group block">
                <div
                  className={`relative overflow-hidden rounded-[1.6rem] sm:rounded-[2rem] ${
                    destinations.length > 1 ? "aspect-[4/5]" : "aspect-[4/5] sm:aspect-[16/9]"
                  }`}
                >
                  <SiteImage
                    src={destination.image}
                    alt={destination.imageAlt}
                    sizes={destinations.length > 1 ? "(min-width: 768px) 50vw, 100vw" : "100vw"}
                    className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                  />
                  {destination.badge ? (
                    <div className="absolute left-4 top-4 rounded-full bg-black/55 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-white backdrop-blur-md sm:left-5 sm:top-5">
                      {destination.badge}
                    </div>
                  ) : null}
                </div>

                <div className="mt-5 grid gap-4 sm:mt-6 lg:grid-cols-[1fr_auto] lg:items-end">
                  <div className="min-w-0">
                    {destination.city ? <div className="editorial-kicker">{destination.city}</div> : null}
                    <h3 className="section-title theme-text-strong mt-3 transition group-hover:text-[var(--accent)]">
                      {destination.title}
                    </h3>
                    {destination.description ? (
                      <p className="text-muted mt-3 max-w-2xl text-sm leading-6 sm:text-base sm:leading-7">
                        {destination.description}
                      </p>
                    ) : null}
                  </div>
                  <span className="text-muted inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.24em] transition group-hover:text-[var(--accent)] sm:text-xs">
                    {section.cta.label}
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}