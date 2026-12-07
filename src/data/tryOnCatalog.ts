import type { Product } from '../types/store';

interface TryOnGarment {
  preview: string;
  colorMatched: boolean;
  prompt: string;
}

interface ReviewedPhotos {
  modeled?: string;
  garmentOnly?: string;
  prompt?: string;
}

const shopifyPhotos = 'https://cdn.shopify.com/s/files/1/0625/8996/0280/files/';

function catalogPhoto(filename: string, version: number) {
  return `${shopifyPhotos}${filename}?v=${version}&width=800`;
}

const reviewedGarments = new Map<string, ReviewedPhotos>([
  ['15555411869784:standard', {
    modeled: catalogPhoto('80713_1_6fd02b13-98bb-4c85-bf1d-e8de21e45df7.jpg', 1795013856),
    prompt: "Preserve the reference trench as a single fully closed, double-breasted, knee-length coat. Keep the plaid fabric continuous over the front and waist through to the hem. Retain the lapels, double row of buttons, waist belt, and sleeve length, along with the person's existing underlayers and neckline coverage.",
  }],
  ['10318836170840:lightblue', {
    modeled: catalogPhoto('80630_2.jpg', 1790505563),
    garmentOnly: '/images/lux-packshot-80630.jpg',
    prompt: "Preserve the light-blue denim dress as one ankle-length garment. Retain the reference's button placket, chest pockets, sleeves and hem. Keep the shopper's existing underlayers and neckline coverage.",
  }],
  ['10318836170840:navyblue', { modeled: catalogPhoto('80630_13.jpg', 1790505563) }],
  ['15505743642712:black', {
    modeled: catalogPhoto('80724-80724-1_12.jpg', 1793594051),
    garmentOnly: '/images/packshot-80724-white.jpg',
  }],
  ['15505743642712:burgundy', { modeled: catalogPhoto('80724-80724-1_3_d31c638f-7ef7-4537-b093-7fca942a0896.jpg', 1794048587) }],
  ['15533250084952:burgundy', { modeled: catalogPhoto('80702_20.jpg', 1792514722) }],
  ['15533250084952:beige', { modeled: catalogPhoto('80702_7.jpg', 1792514669) }],
  ['15550715887704:black', { garmentOnly: '/images/lux-packshot-80725.jpg' }],
  ['15430069715032:burgundy', { modeled: catalogPhoto('80604_9.jpg', 1792411712) }],
  ['15430069715032:black', { modeled: catalogPhoto('80604_8_a61d87d9-7999-4662-80e0-8fe2c8db2f9f.jpg', 1792507116) }],
  ['15430069715032:brown', { modeled: catalogPhoto('80604_12.jpg', 1792507125) }],
]);

export function getReviewedTryOnPhotos(productId: string, colorId: string) {
  return reviewedGarments.get(`${productId}:${colorId}`);
}

export function isShopifyGarmentImage(reference: unknown): reference is string {
  if (typeof reference !== 'string') return false;
  try {
    const url = new URL(reference);
    return url.origin === 'https://cdn.shopify.com' && !url.username && !url.password &&
      url.pathname.startsWith('/s/files/1/0625/8996/0280/files/') && /\.(jpe?g|png|webp)$/i.test(url.pathname);
  } catch {
    return false;
  }
}

export function getTryOnGarment(product: Product, colorId: string): TryOnGarment | undefined {
  const color = product.colors.find((variant) => variant.id === colorId);
  if (!color) return undefined;

  const reviewed = getReviewedTryOnPhotos(product.id, colorId);
  const exactImage = isShopifyGarmentImage(color.tryOnImage) ? color.tryOnImage : undefined;
  const preview = reviewed?.modeled || reviewed?.garmentOnly || exactImage || color.images.find(isShopifyGarmentImage) ||
    product.colors.flatMap((variant) => variant.images).find(isShopifyGarmentImage);
  if (!preview) return undefined;

  return {
    preview,
    colorMatched: Boolean(reviewed || exactImage) || product.colors.length === 1,
    prompt: reviewed?.prompt || `The catalog item is ${product.title} (${product.category}). Transfer only that item from the reference, with its original color, material, pattern, cut, length and fastenings. Preserve the shopper's other clothing, any head covering, and existing coverage.`,
  };
}
