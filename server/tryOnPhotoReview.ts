import { spawn } from 'node:child_process';
import { createHmac } from 'node:crypto';
import { resolve } from 'node:path';
import { getReviewedTryOnPhotos, isShopifyGarmentImage } from '../src/data/tryOnCatalog.ts';
import type { Product } from '../src/types/store.ts';
import { findShopifyTryOnPhotoSet } from './shopifyTryOnPhotos.ts';

interface PhotoReview {
  modeled: string[];
  garmentOnly: string[];
}

const emptyReview: PhotoReview = { modeled: [], garmentOnly: [] };

export class TryOnPhotoReviewUnavailable extends Error {}

function verifiedReview(result: unknown, candidates: string[]): PhotoReview {
  if (!result || typeof result !== 'object') return emptyReview;
  const value = result as Partial<PhotoReview>;
  const approved = (urls: unknown) => Array.isArray(urls)
    ? urls.filter((url): url is string => candidates.includes(url)) : [];
  return { modeled: approved(value.modeled), garmentOnly: approved(value.garmentOnly) };
}

async function reviewOnVercel(body: string, candidates: string[], signal: AbortSignal): Promise<PhotoReview | undefined> {
  const apiKey = process.env.FASHN_API_KEY?.trim();
  // The public production alias is reachable from another function even when deployment URLs are protected.
  const host = (process.env.TRY_ON_ORIGIN || (process.env.VERCEL_ENV === 'production'
    ? process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL
    : process.env.VERCEL_URL))?.trim();
  if (!apiKey || !host) return;

  try {
    const origin = new URL(host.startsWith('https://') ? host : `https://${host}`);
    if (origin.protocol !== 'https:' || origin.username || origin.password || origin.port || origin.pathname !== '/' || origin.search || origin.hash) {
      return;
    }
    const timestamp = String(Math.floor(Date.now() / 1000));
    const signature = createHmac('sha256', apiKey).update(`${timestamp}\n${body}`).digest('hex');
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Try-On-Timestamp': timestamp,
      'X-Try-On-Signature': signature,
    };
    if (process.env.VERCEL_AUTOMATION_BYPASS_SECRET && origin.hostname === process.env.VERCEL_URL) {
      headers['X-Vercel-Protection-Bypass'] = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;
    }
    const response = await fetch(new URL('/api/try-on-photo-review', origin), {
      method: 'POST', headers, body, redirect: 'error', signal: AbortSignal.any([signal, AbortSignal.timeout(25_000)]),
    });
    if (!response.ok) {
      console.warn('Try-on catalog photo review returned status', response.status);
      return;
    }
    return verifiedReview(await response.json(), candidates);
  } catch {
    if (!signal.aborted) console.warn('Try-on catalog photo review request failed');
  }
}

function reviewCatalogPhotos(product: Product, candidates: string[], root: string, signal: AbortSignal): Promise<PhotoReview | undefined> {
  if (!candidates.length || signal.aborted) return Promise.resolve(emptyReview);

  const lengthInfo = `${product.length} ${product.title}`;
  const length = /\b(long|longline|maxi|ankle|full.length)\b/i.test(lengthInfo) ? 'long'
    : /\b(short|crop|cropped|mini)\b/i.test(lengthInfo) ? 'short' : 'regular';
  const sleeveInfo = `${product.title} ${product.description.slice(0, 320)}`;
  const sleeves = /\b(sleeveless|strapless|no sleeves)\b/i.test(sleeveInfo) ? 'none'
    : /\b(short|cap)[ -]sleeves?\b/i.test(sleeveInfo) ? 'short' : 'regular';
  const body = JSON.stringify({ category: product.category, length, sleeves, candidates: candidates.map((url) => ({ url })) });
  if (process.env.VERCEL === '1') return reviewOnVercel(body, candidates, signal);

  return new Promise((resolveReview) => {
    const processTimeout = AbortSignal.any([signal, AbortSignal.timeout(17_000)]);
    const executable = process.env.TRY_ON_PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
    const child = spawn(executable, ['-X', 'utf8', resolve(root, 'scripts', 'review-try-on-photos.py')], {
      cwd: root,
      stdio: ['pipe', 'pipe', 'ignore'],
      signal: processTimeout,
      windowsHide: true,
    });
    let output = '';
    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (chunk: string) => {
      output += chunk;
      if (output.length > 32_000) child.kill();
    });
    child.on('error', () => resolveReview(undefined));
    child.stdin.on('error', () => resolveReview(undefined));
    child.on('close', (status) => {
      if (status !== 0) return resolveReview(undefined);
      try {
        resolveReview(verifiedReview(JSON.parse(output), candidates));
      } catch {
        resolveReview(undefined);
      }
    });
    child.stdin.end(body);
  });
}

export async function selectTryOnPhoto(product: Product, colorId: string, root: string, signal: AbortSignal) {
  const reviewed = getReviewedTryOnPhotos(product.id, colorId);
  if (reviewed?.modeled) return { reference: reviewed.modeled, type: 'modeled' as const };

  const { candidates, garmentOnly } = await findShopifyTryOnPhotoSet(product, colorId, signal);
  const markedPackshots = new Set(garmentOnly);
  const modeledCandidates = candidates.filter((url) => isShopifyGarmentImage(url) && !markedPackshots.has(url)).slice(0, 12);
  const review = await reviewCatalogPhotos(product, modeledCandidates, root, signal);
  if (review?.modeled[0]) return { reference: review.modeled[0], type: 'modeled' as const };

  const packshot = reviewed?.garmentOnly || garmentOnly[0] || review?.garmentOnly[0];
  if (packshot) return { reference: packshot, type: 'garment-only' as const };
  if (!review) throw new TryOnPhotoReviewUnavailable();
  return undefined;
}
