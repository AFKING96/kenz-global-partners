import type { ImgHTMLAttributes } from "react";

interface OptimizedImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  avifSrc?: string;
  webpSrc?: string;
  fallbackSrc: string;
  alt: string;
}

/**
 * Serves modern AVIF and WebP formats via <picture> with a JPEG/PNG fallback.
 */
export function OptimizedImage({
  avifSrc,
  webpSrc,
  fallbackSrc,
  alt,
  className,
  ...rest
}: OptimizedImageProps) {
  return (
    <picture>
      {avifSrc && <source srcSet={avifSrc} type="image/avif" />}
      {webpSrc && <source srcSet={webpSrc} type="image/webp" />}
      <img src={fallbackSrc} alt={alt} className={className} {...rest} />
    </picture>
  );
}

