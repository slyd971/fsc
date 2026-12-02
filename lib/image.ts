const OPTIMIZABLE_HOSTS = new Set(["cdn.sanity.io", "images.unsplash.com"]);

export function isOptimizableSrc(src: string | undefined): src is string {
  if (!src) {
    return false;
  }

  if (src.startsWith("/") && !src.startsWith("//")) {
    return true;
  }

  try {
    return OPTIMIZABLE_HOSTS.has(new URL(src).hostname);
  } catch {
    return false;
  }
}

/**
 * Returns a URL served through Next's image optimizer (resized + AVIF/WebP),
 * for places that cannot use <Image>, e.g. CSS background-image.
 * `width` must be one of Next's default deviceSizes/imageSizes.
 */
export function optimizedImageUrl(src: string, width = 1920, quality = 75) {
  if (!isOptimizableSrc(src)) {
    return src;
  }

  return `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=${quality}`;
}
