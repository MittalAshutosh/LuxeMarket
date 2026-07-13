import type { ImageData } from "./types";

/**
 * Placeholder art paths. Real assets drop into `/public/products` and
 * `/public/brand` later; until then these keep the layout intact.
 */
export const PRODUCT_PLACEHOLDER = "/products/placeholder.jpg";

export const BRAND = {
  hero: "/brand/hero.jpg",
  makers: "/brand/makers.jpg",
  journal: "/brand/journal.jpg",
  storeBanner: "/brand/store-banner.jpg",
} as const;

/** Resolve the primary image for a product, falling back to the placeholder. */
export function primaryImage(images?: ImageData[] | null): ImageData {
  if (images && images.length > 0) {
    const sorted = [...images].sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
    return sorted[0]!;
  }
  return { url: PRODUCT_PLACEHOLDER, alt: null };
}

/** Ordered gallery images with a guaranteed non-empty result. */
export function galleryImages(images?: ImageData[] | null): ImageData[] {
  if (images && images.length > 0) {
    return [...images].sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
  }
  return [{ url: PRODUCT_PLACEHOLDER, alt: null }];
}
