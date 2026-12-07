import { isShopifyGarmentImage } from '../src/data/tryOnCatalog.ts';
import type { Product } from '../src/types/store.ts';

interface ShopifyPhoto {
  id?: number | string;
  src?: unknown;
  alt?: unknown;
  media_type?: string;
  preview_image?: { src?: unknown } | null;
  variant_ids?: (number | string)[];
}

interface ShopifyVariant {
  id?: number | string;
  option1?: string | null;
  option2?: string | null;
  option3?: string | null;
  featured_image?: ShopifyPhoto | null;
  featured_media?: ShopifyPhoto | null;
}

interface ShopifyProduct {
  id?: number | string;
  options?: { name?: string; position?: number }[];
  variants?: ShopifyVariant[];
  images?: (ShopifyPhoto | string)[];
  media?: ShopifyPhoto[];
  featured_image?: ShopifyPhoto | string | null;
}

interface Candidate {
  reference: string;
  assignedColors: Set<string>;
  labeledColors: Set<string>;
  garmentOnly: boolean;
}

const lookupDeadlineMs = 3_000;
const candidateLimit = 16;
const garmentOnlyMarker = /\b(?:garment only|product only|ghost mannequin|flat ?lay|pack ?shot)\b/i;
const colorLabel = /(?:^|[\n;|,])\s*(?:colou?r|لون)\s*:\s*([^\n;|,]+)/giu;

function colorSlug(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value.trim()) return undefined;
  return value.trim().toUpperCase().replace(/\bBURGANDY\b/g, 'BURGUNDY')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'standard';
}

function photoUrl(source: unknown): string | undefined {
  if (typeof source !== 'string') return undefined;
  const url = source.startsWith('//') ? `https:${source}` : source;
  return isShopifyGarmentImage(url) ? url : undefined;
}

function photoPath(url: URL): string {
  try {
    return decodeURI(url.pathname);
  } catch {
    return url.pathname;
  }
}

async function fetchProduct(product: Product, signal: AbortSignal): Promise<ShopifyProduct | undefined> {
  try {
    const url = `https://mlameh.com/products/${encodeURIComponent(product.slug)}.js`;
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
      redirect: 'error',
      signal: AbortSignal.any([signal, AbortSignal.timeout(lookupDeadlineMs)]),
    });
    if (!response.ok) return undefined;
    const candidate: ShopifyProduct | null = await response.json();
    return candidate && String(candidate.id) === product.id ? candidate : undefined;
  } catch {
    return undefined;
  }
}

export async function findShopifyTryOnPhotoSet(
  product: Product,
  colorId: string,
  signal: AbortSignal,
): Promise<{ candidates: string[]; garmentOnly: string[] }> {
  const color = product.colors.find(variant => variant.id === colorId);
  if (!color) return { candidates: [], garmentOnly: [] };
  const storefront = await fetchProduct(product, signal);
  const variants = Array.isArray(storefront?.variants) ? storefront.variants : [];
  const position = Array.isArray(storefront?.options) && storefront.options.find(option =>
    typeof option?.name === 'string' && /color|colour|لون/i.test(option.name),
  )?.position;
  const option = position === 1 || position === 2 || position === 3 ? `option${position}` as const : undefined;
  const variantColors = new Map<string, string>();
  const photosByPath = new Map<string, Candidate>();
  const photosById = new Map<string, Candidate>();

  for (const variant of variants) {
    const slug = option && colorSlug(variant?.[option]);
    if (slug && variant.id != null) variantColors.set(String(variant.id), slug);
  }
  const knownColorIds = new Set([...product.colors.map(variant => variant.id), ...variantColors.values()]);

  function record(asset: ShopifyPhoto | string | null | undefined, assignedColor?: string) {
    const details = typeof asset === 'string' ? { src: asset } : asset;
    if (!details || (details.media_type && details.media_type !== 'image')) return;
    const reference = photoUrl(details.src) ?? photoUrl(details.preview_image?.src);
    const path = reference ? photoPath(new URL(reference)) : undefined;
    let photo = path ? photosByPath.get(path) : undefined;
    if (!photo && reference && path) {
      const source = new URL(reference);
      source.searchParams.delete('crop');
      source.searchParams.delete('height');
      source.searchParams.set('width', '800');
      photo = { reference: source.href, assignedColors: new Set(), labeledColors: new Set(), garmentOnly: false };
      photosByPath.set(path, photo);
    }
    if (!photo && !path && details.id != null) photo = photosById.get(String(details.id));
    if (!photo) return;

    if (details.id != null) photosById.set(String(details.id), photo);
    if (assignedColor) photo.assignedColors.add(assignedColor);
    if (Array.isArray(details.variant_ids)) {
      for (const id of details.variant_ids) {
        const slug = variantColors.get(String(id));
        if (slug) photo.assignedColors.add(slug);
      }
    }
    const alt = typeof details.alt === 'string' ? details.alt : '';
    for (const label of alt.matchAll(colorLabel)) {
      const slug = colorSlug(label[1]);
      if (slug && knownColorIds.has(slug)) photo.labeledColors.add(slug);
    }
    const filename = path?.split('/').pop()?.replace(/[_-]/g, ' ') ?? '';
    photo.garmentOnly ||= garmentOnlyMarker.test(filename) || garmentOnlyMarker.test(alt.replace(/[_-]/g, ' '));
  }

  record(storefront?.featured_image);
  if (Array.isArray(storefront?.media)) for (const photo of storefront.media) record(photo);
  if (Array.isArray(storefront?.images)) for (const photo of storefront.images) record(photo);
  for (const variant of variants) {
    const slug = option && colorSlug(variant?.[option]);
    record(variant?.featured_image, slug);
    record(variant?.featured_media, slug);
  }
  record(color.tryOnImage, colorId);

  const singleColor = product.colors.length === 1;
  if (singleColor) for (const image of color.images) record(image);

  const selected = [...photosByPath.values()].filter(photo => {
    const knownColors = [...photo.assignedColors, ...photo.labeledColors];
    return knownColors.every(slug => slug === colorId) && (singleColor || knownColors.length > 0);
  }).sort((left, right) =>
    Number(right.assignedColors.has(colorId)) - Number(left.assignedColors.has(colorId)) ||
    Number(right.garmentOnly) - Number(left.garmentOnly),
  );
  return {
    candidates: selected.slice(0, candidateLimit).map(photo => photo.reference),
    garmentOnly: selected.filter(photo => photo.garmentOnly).slice(0, candidateLimit).map(photo => photo.reference),
  };
}
