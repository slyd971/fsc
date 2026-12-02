"use client";
import { SiteImage } from "@/components/site/SiteImage";

import { useRef, useState } from "react";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import { siteData } from "@/data/site";
import { siteDataEnSeed } from "@/data/site-en-seed";
import type { Locale } from "@/lib/i18n";
import type { VideoShowcaseItem } from "@/data/site";

function formatTime(value: number) {
  if (!Number.isFinite(value) || value < 0) return "0:00";
  const minutes = Math.floor(value / 60);
  const seconds = Math.floor(value % 60)
    .toString()
    .padStart(2, "0");
  return `${minutes}:${seconds}`;
}

/** Phone videos (reels) are vertical by default; landscape clips keep a 16:9 frame. */
const aspectClass = (item: VideoShowcaseItem) =>
  item.format === "horizontal" ? "aspect-video" : "aspect-[9/16]";

export function VideoSection({
  locale = "fr",
  content,
}: {
  locale?: Locale;
  content?: {
    eyebrow: string;
    title: string;
    description: string;
    videos: VideoShowcaseItem[];
    cta: {
      label: string;
      href: string;
    };
  };
}) {
  const video = content ?? (locale === "en" ? siteDataEnSeed.video : siteData.video);
  const videoRefs = useRef<Record<number, HTMLVideoElement | null>>({});
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [times, setTimes] = useState<Record<number, number>>({});
  const [durations, setDurations] = useState<Record<number, number>>({});
  const allHorizontal = video.videos.length > 0 && video.videos.every((item) => item.format === "horizontal");

  const pauseOthers = (index: number) => {
    Object.entries(videoRefs.current).forEach(([key, element]) => {
      if (Number(key) !== index && element && !element.paused) element.pause();
    });
  };

  const toggle = async (index: number) => {
    const element = videoRefs.current[index];
    if (!element) return;
    if (!element.paused) {
      element.pause();
      return;
    }
    pauseOthers(index);
    try {
      await element.play();
    } catch {
      setActiveIndex(null);
    }
  };

  if (!video.videos.length) {
    return null;
  }

  return (
    <section id="videos" className="section-video relative scroll-mt-24 px-4 py-14 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
      <div className="section-shell relative z-10">
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-end">
            <div className="max-w-3xl">
              <div className="editorial-kicker">{video.eyebrow}</div>
              <h2 className="section-title mt-4">{video.title}</h2>
              {video.description ? (
                <p className="text-muted mt-4 max-w-2xl text-sm leading-6 sm:text-base sm:leading-7 md:text-lg md:leading-8">
                  {video.description}
                </p>
              ) : null}
            </div>
            {video.cta?.href ? (
              <a
                href={video.cta.href}
                target={video.cta.href.startsWith("http") ? "_blank" : undefined}
                rel={video.cta.href.startsWith("http") ? "noreferrer" : undefined}
                className="text-muted inline-flex shrink-0 items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.24em] transition hover:text-[var(--accent)] sm:text-xs"
              >
                {video.cta.label}
                <ArrowUpRight className="h-4 w-4" />
              </a>
            ) : null}
          </div>
        </Reveal>

        <div
          className={`no-scrollbar -mx-4 mt-8 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 md:mx-0 md:grid md:snap-none md:gap-5 md:overflow-visible md:px-0 ${
            allHorizontal ? "md:grid-cols-2" : "md:grid-cols-3"
          }`}
        >
          {video.videos.map((item, index) => {
            const isActive = activeIndex === index;
            const duration = durations[index] ?? 0;

            return (
              <Reveal
                key={`${item.title}-${index}`}
                delay={0.06 * index}
                className={`group shrink-0 snap-start md:w-auto md:max-w-none ${
                  item.format === "horizontal" ? "w-[88%]" : "w-[72%] max-w-[22rem]"
                }`}
              >
                <figure>
                  <div className={`relative overflow-hidden rounded-[1.2rem] bg-black md:rounded-[1.5rem] ${aspectClass(item)}`}>
                    {item.src ? (
                      <>
                        {!isActive ? (
                          <SiteImage
                            src={item.poster}
                            alt={item.title}
                            sizes="(min-width: 768px) 33vw, 75vw"
                            className="absolute inset-0 z-0 h-full w-full object-cover"
                          />
                        ) : null}
                        <video
                          ref={(element) => {
                            videoRefs.current[index] = element;
                          }}
                          className={`pointer-events-none h-full w-full object-cover ${isActive ? "opacity-100" : "opacity-0"}`}
                          src={item.src}
                          preload="metadata"
                          playsInline
                          onPlay={() => setActiveIndex(index)}
                          onPause={() => setActiveIndex((current) => (current === index ? null : current))}
                          onEnded={() => setActiveIndex(null)}
                          onTimeUpdate={(event) => {
                            const time = event.currentTarget.currentTime;
                            setTimes((previous) => ({ ...previous, [index]: time }));
                          }}
                          onLoadedMetadata={(event) => {
                            const value = event.currentTarget.duration;
                            setDurations((previous) => ({ ...previous, [index]: value }));
                          }}
                        />

                        {/* Stays mounted while playing so a tap on the video pauses it. */}
                        <button
                          type="button"
                          onClick={() => void toggle(index)}
                          aria-label={`${isActive ? "Pause" : "Play"} ${item.title}`}
                          className={`absolute inset-0 z-10 flex items-center justify-center transition ${
                            isActive ? "" : "bg-black/10 hover:bg-black/20"
                          }`}
                        >
                          {!isActive ? (
                            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md transition group-hover:scale-105 group-hover:bg-[var(--accent)] group-hover:text-[var(--background)] md:h-16 md:w-16">
                              <Play className="ml-0.5 h-6 w-6 fill-current md:h-7 md:w-7" />
                            </span>
                          ) : null}
                        </button>

                        <div
                          className={`absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/90 via-black/70 to-transparent px-3 pb-3 pt-12 transition-opacity duration-300 md:px-4 md:pb-4 ${
                            isActive
                              ? "pointer-events-none opacity-0 group-hover:pointer-events-auto group-hover:opacity-100 [@media(hover:none)]:pointer-events-auto [@media(hover:none)]:opacity-100"
                              : "opacity-100"
                          }`}
                        >
                          <div className="flex items-center gap-3 text-white">
                            <button
                              type="button"
                              onClick={() => void toggle(index)}
                              aria-label={`${isActive ? "Pause" : "Play"} ${item.title}`}
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 transition hover:bg-[var(--accent)] hover:text-[var(--background)]"
                            >
                              {isActive ? <Pause className="h-4 w-4 fill-current" /> : <Play className="ml-0.5 h-4 w-4 fill-current" />}
                            </button>
                            <input
                              type="range"
                              min={0}
                              max={duration || 0}
                              step={0.1}
                              value={Math.min(times[index] ?? 0, duration || 0)}
                              onChange={(event) => {
                                const element = videoRefs.current[index];
                                if (element) element.currentTime = Number(event.target.value);
                              }}
                              aria-label={item.title}
                              className="h-1 w-full cursor-pointer appearance-none rounded-full bg-white/20 accent-[var(--accent)]"
                            />
                            <div className="min-w-[72px] text-right text-[10px] font-semibold tabular-nums text-white/75 md:text-[11px]">
                              {formatTime(times[index] ?? 0)} / {formatTime(duration)}
                            </div>
                          </div>
                        </div>
                      </>
                    ) : (
                      <SiteImage
                        src={item.poster}
                        alt={item.title}
                        sizes="(min-width: 768px) 33vw, 75vw"
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    )}
                  </div>
                  {item.title ? (
                    <figcaption className="text-muted-soft mt-3 text-[11px] font-semibold uppercase tracking-[0.22em]">
                      {item.title}
                    </figcaption>
                  ) : null}
                </figure>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
