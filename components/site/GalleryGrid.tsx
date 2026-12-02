"use client";
import { SiteImage } from "@/components/site/SiteImage";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import type { GalleryItem } from "@/data/site";
import type { Locale } from "@/lib/i18n";
import { getUiCopy } from "@/lib/ui-copy";

type GalleryGridProps = {
  items: GalleryItem[];
  locale?: Locale;
};

const ALL = "all";

const tileHeight: Record<NonNullable<GalleryItem["size"]>, string> = {
  portrait: "aspect-[4/5]",
  landscape: "aspect-[4/3]",
  square: "aspect-square",
};

export function GalleryGrid({ items, locale = "fr" }: GalleryGridProps) {
  const copy = getUiCopy(locale).galleryPage;
  const [activeFilter, setActiveFilter] = useState(ALL);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  // Filters come from the folders that actually contain photos, in the order they appear.
  const filters = useMemo(() => {
    const seen = new Map<string, { slug: string; title: string; count: number }>();
    for (const item of items) {
      const slug = item.tag?.slug?.trim().toLowerCase();
      if (!slug) continue;
      const entry = seen.get(slug) ?? { slug, title: item.tag?.title ?? slug, count: 0 };
      entry.count += 1;
      seen.set(slug, entry);
    }
    return [...seen.values()];
  }, [items]);

  const filteredItems = useMemo(
    () =>
      activeFilter === ALL
        ? items
        : items.filter((item) => item.tag?.slug?.trim().toLowerCase() === activeFilter),
    [activeFilter, items],
  );

  const close = useCallback(() => setActiveIndex(null), []);
  const step = useCallback(
    (delta: number) =>
      setActiveIndex((current) =>
        current === null ? current : (current + delta + filteredItems.length) % filteredItems.length,
      ),
    [filteredItems.length],
  );

  useEffect(() => {
    if (activeIndex === null) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, close, step]);

  const activeItem = activeIndex === null ? null : filteredItems[activeIndex];

  return (
    <>
      {filters.length > 1 ? (
        <div className="flex flex-wrap gap-2.5">
          {[{ slug: ALL, title: copy.all, count: items.length }, ...filters].map((filter) => (
            <button
              key={filter.slug}
              type="button"
              aria-pressed={activeFilter === filter.slug}
              onClick={() => setActiveFilter(filter.slug)}
              className={`rounded-full px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.22em] transition ${
                activeFilter === filter.slug
                  ? "theme-cta-solid"
                  : "theme-border theme-panel-soft border text-white/70 hover:bg-white/10"
              }`}
            >
              {filter.title}
              <span className="ml-2 opacity-60">{filter.count}</span>
            </button>
          ))}
        </div>
      ) : null}

      <div className="mt-8 columns-2 gap-3 md:gap-4 lg:columns-3">
        {filteredItems.map((item, index) => (
          <Reveal key={item.id} delay={Math.min(index, 8) * 0.03} className="mb-3 break-inside-avoid md:mb-4">
            <button
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={item.alt}
              className="group block w-full overflow-hidden rounded-[1.2rem] md:rounded-[1.6rem]"
            >
              <SiteImage
                src={item.image}
                alt={item.alt}
                sizes="(min-width: 1024px) 33vw, 50vw"
                className={`w-full object-cover transition duration-700 group-hover:scale-[1.03] ${tileHeight[item.size ?? "square"]}`}
              />
            </button>
          </Reveal>
        ))}
      </div>

      <AnimatePresence>
        {activeItem ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={activeItem.alt}
            onClick={close}
            className="theme-modal-backdrop fixed inset-0 z-[70] flex items-center justify-center p-4 backdrop-blur-md md:p-10"
          >
            <motion.div
              key={activeItem.id}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25 }}
              onClick={(event) => event.stopPropagation()}
              className="relative"
            >
              <SiteImage
                src={activeItem.image}
                alt={activeItem.alt}
                sizes="100vw"
                className="max-h-[86vh] w-auto max-w-full rounded-[1.4rem] object-contain"
              />
            </motion.div>

            <button
              type="button"
              onClick={close}
              aria-label={copy.close}
              className="theme-border theme-panel-soft absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border"
            >
              <X className="h-5 w-5" />
            </button>

            {filteredItems.length > 1 ? (
              <>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    step(-1);
                  }}
                  aria-label={copy.previous}
                  className="theme-border theme-panel-soft absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border md:left-6"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    step(1);
                  }}
                  aria-label={copy.next}
                  className="theme-border theme-panel-soft absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border md:right-6"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                <div className="text-muted-soft absolute bottom-4 left-1/2 -translate-x-1/2 text-[11px] uppercase tracking-[0.24em]">
                  {(activeIndex ?? 0) + 1} / {filteredItems.length}
                </div>
              </>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
