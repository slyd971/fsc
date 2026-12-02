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
