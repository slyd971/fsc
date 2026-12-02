import Image from "next/image";
import { isOptimizableSrc } from "@/lib/image";

type SiteImageProps = {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
};

/**
 * Drop-in replacement for <img> that serves resized AVIF/WebP via Next's
 * image optimizer. Layout stays driven by the className (w-full / h-full /
 * object-cover), so the intrinsic width/height only act as an aspect hint.
 */
export function SiteImage({ src, alt, className, sizes = "100vw", priority }: SiteImageProps) {
  return (
    <Image
      src={src}
      alt={alt}
      width={1600}
      height={1200}
      sizes={sizes}
      priority={priority}
      unoptimized={!isOptimizableSrc(src)}
      className={className}
    />
  );
}
