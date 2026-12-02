import { splitWords } from "@/lib/helpers";
import { Reveal } from "@/components/site/Reveal";
import { siteData, type Testimonial } from "@/data/site";
import type { Locale } from "@/lib/i18n";
import { getUiCopy } from "@/lib/ui-copy";

function getSectionTitleLines(title: string) {
  const words = splitWords(title);

  if (words.length <= 1) {
    return [title];
  }

  return [words.slice(0, -1).join(" "), words.slice(-1)[0]];
}

export function TestimonialsSection({
  items = siteData.testimonials,
  locale = "fr",
  content,
}: {
  items?: Testimonial[];
  locale?: Locale;
  /** @deprecated The watermark is no longer displayed. */
  backgroundWord?: string;
  content?: {
    eyebrow?: string;
    title?: string;
    description?: string;
  };
}) {
  const copy = getUiCopy(locale).testimonials;
  const section = {
    eyebrow: content?.eyebrow ?? copy.kicker,
    title: content?.title ?? `${copy.titleLine1} ${copy.titleLine2}`,
    description: content?.description ?? copy.description,
  };
  const titleLines = getSectionTitleLines(section.title);

  if (!items.length) {
    return null;
  }

  return (
    <section className="theme-border relative overflow-hidden border-t px-4 py-14 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
      <div className="theme-section-testimonials-bg absolute inset-0" />
      <div className="theme-section-testimonials-overlay absolute inset-0" />
      <div className="grain-overlay" />

      <div className="section-shell relative z-10">
        <Reveal>
          <div className="grid gap-6 lg:grid-cols-[0.74fr_1.26fr] lg:items-end">
            <div>
              <div className="editorial-kicker">{section.eyebrow}</div>
              <h2 className="section-title mt-4 max-w-[11ch] text-[clamp(1.7rem,6.6vw,4rem)] leading-[0.88]">
                {titleLines.map((line) => (
                  <span key={line} className="block whitespace-nowrap">
                    {line}
                  </span>
                ))}
              </h2>
            </div>
            {section.description ? (
              <p className="text-muted max-w-2xl text-sm leading-6 sm:text-base sm:leading-7 md:text-lg md:leading-8">
                {section.description}
              </p>
            ) : null}
          </div>
        </Reveal>

        <div className="mt-10 grid gap-10 md:grid-cols-2 lg:grid-cols-3 lg:gap-12">
          {items.map((testimonial, index) => (
            <Reveal key={`${testimonial.name}-${index}`} delay={0.06 * index}>
              <figure className="theme-border flex h-full flex-col border-t pt-5 sm:pt-6">
                <div aria-hidden className="display-font text-5xl leading-none text-[var(--accent)]">
                  “
                </div>
                <blockquote className="theme-text-strong mt-2 flex-1 text-base leading-7 sm:text-[1.05rem] sm:leading-8">
                  {testimonial.quote}
                </blockquote>
                <figcaption className="mt-6">
                  <div className="display-font text-lg uppercase leading-none text-[var(--accent)]">
                    {testimonial.name}
                  </div>
                  {testimonial.role || testimonial.city ? (
                    <div className="text-muted-soft mt-2 text-[10px] uppercase tracking-[0.22em]">
                      {[testimonial.role, testimonial.city].filter(Boolean).join(" · ")}
                    </div>
                  ) : null}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
