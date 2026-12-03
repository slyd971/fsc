export function chunkArray<T>(items: T[], size: number) {
  const chunks: T[][] = [];

  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }

  return chunks;
}

/**
 * Splits a title into words on real whitespace only.
 * `\s` also matches U+FEFF, one of the invisible characters Sanity adds to texts
 * in preview mode (click-to-edit); splitting on it turned one title into ~160 lines.
 */
export function splitWords(text: string) {
  return text.trim().split(/[^\S﻿]+/).filter(Boolean);
}

/** Gallery tile shape from the photo itself (Sanity asset ids end with -<width>x<height>-<ext>). */
export function sizeFromAssetRef(ref?: string): "portrait" | "landscape" | "square" | undefined {
  const match = ref?.match(/-(\d+)x(\d+)-\w+$/);
  if (!match) return undefined;
  const ratio = Number(match[1]) / Number(match[2]);
  return ratio < 0.9 ? "portrait" : ratio > 1.1 ? "landscape" : "square";
}
