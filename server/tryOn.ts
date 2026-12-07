import { createHmac, randomBytes } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { isIP } from 'node:net';
import { extname, isAbsolute, relative, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { getTryOnGarment, isShopifyGarmentImage } from '../src/data/tryOnCatalog.ts';
import type { Product } from '../src/types/store.ts';
import { selectTryOnPhoto, TryOnPhotoReviewUnavailable } from './tryOnPhotoReview.ts';

const fashnUrl = 'https://api.fashn.ai/v1';
const jpegPrefix = 'data:image/jpeg;base64,';
const maxPhotoBytes = 3 * 1024 * 1024;
const maxBodyBytes = 4_250_000;
const requestTimeoutMs = 105_000;
const attemptWindowMs = 10 * 60_000;
const maxGenerationsPerClient = 6;
const maxConcurrentGenerations = 4;
const maxTrackedClients = 4096;
const rateLimitKey = randomBytes(32);
const clientAttempts = new Map<string, { count: number; expiresAt: number }>();
let nextRateLimitSweep = 0;
let activeGenerations = 0;
const referenceMimeTypes: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

class TryOnError extends Error {
  constructor(readonly status: number, message: string, readonly code?: string, readonly retryAfterSeconds?: number) {
    super(message);
  }
}

type TryOnRequest = IncomingMessage & { body?: unknown };
type TryOnOptions = {
  apiKey: string | undefined;
  publicDir: string;
  root: string;
} & ({ runtime: 'local' } | { runtime: 'production'; trustedOrigins: ReadonlySet<string> });

function sendJson(response: ServerResponse, status: number, body: Record<string, unknown>) {
  response.writeHead(status, {
    'Cache-Control': 'no-store',
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
  });
  response.end(JSON.stringify(body));
}

function isSameOriginRequest(request: IncomingMessage, options: TryOnOptions) {
  const { host, origin, 'sec-fetch-site': fetchSite } = request.headers;
  if (!host || (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'none')) return false;

  let expectedOrigin: string;
  if (options.runtime === 'production') {
    expectedOrigin = `https://${host.toLowerCase()}`;
    if (!options.trustedOrigins.has(expectedOrigin)) return false;
  } else {
    const peer = request.socket.remoteAddress;
    if (peer !== '127.0.0.1' && peer !== '::1' && peer !== '::ffff:127.0.0.1') return false;
    if (!/^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(host)) return false;
    const url = URL.parse(`http://${host}`);
    if (!url) return false;
    expectedOrigin = url.origin;
  }
  return request.method === 'POST' || origin ? origin === expectedOrigin : true;
}

function getClientIP(request: IncomingMessage) {
  // Vercel populates these headers from the connection, with its own forwarded
  // header taking priority when a trusted proxy supplies an alternate value.
  for (const header of ['x-vercel-forwarded-for', 'x-forwarded-for', 'x-real-ip']) {
    const value = request.headers[header];
    const ip = typeof value === 'string' ? value.split(',')[0].trim() : '';
    if (isIP(ip)) return ip;
  }
  return request.socket.remoteAddress || 'unknown';
}

function reserveGeneration(request: IncomingMessage) {
  if (activeGenerations >= maxConcurrentGenerations) {
    throw new TryOnError(429, 'Virtual try-on is busy. Please try again shortly.', 'rate_limited', 30);
  }
  const now = Date.now();
  if (now >= nextRateLimitSweep) {
    for (const [key, attempts] of clientAttempts) {
      if (attempts.expiresAt <= now) clientAttempts.delete(key);
    }
    nextRateLimitSweep = now + 60_000;
  }
  const client = createHmac('sha256', rateLimitKey).update(getClientIP(request)).digest('base64url');
  let attempts = clientAttempts.get(client);
  if (!attempts || attempts.expiresAt <= now) {
    if (!attempts && clientAttempts.size >= maxTrackedClients) {
      throw new TryOnError(429, 'Virtual try-on is busy. Please try again shortly.', 'rate_limited', 60);
    }
    attempts = { count: 0, expiresAt: now + attemptWindowMs };
    clientAttempts.set(client, attempts);
  }
  if (attempts.count >= maxGenerationsPerClient) {
    const retryAfter = Math.ceil((attempts.expiresAt - now) / 1000);
    throw new TryOnError(429, 'Too many try-on attempts. Please try again later.', 'rate_limited', retryAfter);
  }
  attempts.count++;
  activeGenerations++;
}

function assertBodySize(length: number) {
  if (length > maxBodyBytes) throw new TryOnError(413, 'The photo is too large. Use a JPEG under 3 MB.');
}

function parseJson(value: string) {
  try {
    return JSON.parse(value) as unknown;
  } catch {
    throw new TryOnError(400, 'Send a valid JSON request.');
  }
}

async function readJsonBody(request: TryOnRequest, signal: AbortSignal): Promise<unknown> {
  assertBodySize(Number(request.headers['content-length']));

  // Vercel's Node runtime may expose a lazily parsed body instead of a readable stream.
  let body: unknown;
  try {
    body = request.body;
  } catch {
    throw new TryOnError(400, 'Send a valid JSON request.');
  }
  if (Buffer.isBuffer(body)) {
    assertBodySize(body.length);
    return parseJson(body.toString('utf8'));
  }
  if (typeof body === 'string') {
    assertBodySize(Buffer.byteLength(body));
    return parseJson(body);
  }
  if (body !== undefined) {
    assertBodySize(Buffer.byteLength(JSON.stringify(body)));
    return body;
  }
  if (request.readableEnded) throw new TryOnError(400, 'Send a valid JSON request.');

  return new Promise((resolveBody, reject) => {
    const chunks: Buffer[] = [];
    let byteCount = 0;

    function cleanup() {
      request.off('data', onData);
      request.off('end', onEnd);
      request.off('error', onError);
      signal.removeEventListener('abort', onAbort);
    }

    function fail(error: TryOnError) {
      request.pause();
      cleanup();
      reject(error);
    }

    function onData(chunk: Buffer) {
      byteCount += chunk.length;
      if (byteCount > maxBodyBytes) {
        fail(new TryOnError(413, 'The photo is too large. Use a JPEG under 3 MB.'));
        return;
      }
      chunks.push(chunk);
    }

    function onEnd() {
      cleanup();
      try {
        resolveBody(parseJson(Buffer.concat(chunks).toString('utf8')));
      } catch (error) {
        reject(error);
      }
    }

    function onError() {
      fail(new TryOnError(400, 'The photo upload was interrupted.'));
    }

    function onAbort() {
      fail(new TryOnError(408, 'The photo upload timed out.'));
    }

    if (signal.aborted) {
      onAbort();
      return;
    }
    request.once('end', onEnd);
    request.once('error', onError);
    signal.addEventListener('abort', onAbort, { once: true });
    request.on('data', onData);
  });
}

function readPhoto(value: unknown): string {
  if (typeof value !== 'string' || !value.startsWith(jpegPrefix)) {
    throw new TryOnError(400, 'Choose a JPEG photo.');
  }
  const encoded = value.slice(jpegPrefix.length);
  if (encoded.length > Math.ceil(maxPhotoBytes / 3) * 4) {
    throw new TryOnError(413, 'The photo is too large. Use a JPEG under 3 MB.');
  }
  const bytes = Buffer.from(encoded, 'base64');
  if (bytes.length > maxPhotoBytes) {
    throw new TryOnError(413, 'The photo is too large. Use a JPEG under 3 MB.');
  }
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff ||
      bytes[bytes.length - 2] !== 0xff || bytes[bytes.length - 1] !== 0xd9 ||
      bytes.toString('base64') !== encoded) {
    throw new TryOnError(400, 'Choose a valid JPEG photo.');
  }
  return value;
}

async function findCatalogProduct(publicDir: string, productId: string, signal: AbortSignal) {
  let catalog: unknown;
  try {
    const contents = await readFile(resolve(publicDir, 'data/mlameh-catalog.json'), { encoding: 'utf8', signal });
    catalog = JSON.parse(contents);
  } catch (error) {
    if (signal.aborted) throw error;
    throw new TryOnError(503, 'The try-on catalog is temporarily unavailable.');
  }
  if (!Array.isArray(catalog)) throw new TryOnError(503, 'The try-on catalog is temporarily unavailable.');
  return (catalog as Product[]).find(product => product?.id === productId);
}

async function readGarmentReference(publicDir: string, reference: string, signal: AbortSignal) {
  if (reference.startsWith('https://')) {
    if (isShopifyGarmentImage(reference)) return reference;
    throw new TryOnError(422, 'The reference photo for this item is unavailable.');
  }
  const file = resolve(publicDir, reference.slice(1));
  const imagePath = relative(resolve(publicDir, 'images'), file);
  const mimeType = referenceMimeTypes[extname(file).toLowerCase()];
  if (!reference.startsWith('/images/') || !imagePath || isAbsolute(imagePath) || imagePath.startsWith('..') || !mimeType) {
    throw new TryOnError(422, 'The reference photo for this item is unavailable.');
  }
  const bytes = await readFile(file, { signal });
  return `data:${mimeType};base64,${bytes.toString('base64')}`;
}

interface Prediction {
  id?: string;
  status?: string;
  output?: unknown[];
  error?: { name?: string } | null;
}

function checkProviderResponse(response: Response, errorMessage: string) {
  if (response.status === 429) {
    throw new TryOnError(429, 'Virtual try-on is busy. Please try again shortly.', 'provider_rate_limited', 30);
  }
  if (!response.ok) throw new TryOnError(502, errorMessage);
}

async function runTryOn(
  apiKey: string,
  publicDir: string,
  garment: { reference: string; prompt: string },
  photo: string,
  signal: AbortSignal,
): Promise<string> {
  const garmentImage = await readGarmentReference(publicDir, garment.reference, signal);
  const headers = { Authorization: `Bearer ${apiKey}` };
  const submit = await fetch(`${fashnUrl}/run`, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model_name: 'tryon-max',
      inputs: {
        model_image: photo,
        product_image: garmentImage,
        prompt: `${garment.prompt} Preserve the person's identity, pose, and body proportions.`,
        resolution: '1k',
        generation_mode: 'quality',
        num_images: 1,
        output_format: 'jpeg',
        return_base64: true,
      },
    }),
    redirect: 'error',
    signal,
  });
  checkProviderResponse(submit, 'The try-on service could not start a preview.');
  const prediction: Prediction = await submit.json();
  if (typeof prediction.id !== 'string' || !prediction.id || prediction.error) {
    throw new TryOnError(502, 'The try-on service could not start a preview.');
  }

  const statusUrl = `${fashnUrl}/status/${encodeURIComponent(prediction.id)}`;
  while (true) {
    await delay(1_200, undefined, { signal });
    const poll = await fetch(statusUrl, { headers, redirect: 'error', signal });
    checkProviderResponse(poll, 'The try-on service could not retrieve a preview.');
    const result: Prediction = await poll.json();
    if (result.status === 'completed') {
      const image = Array.isArray(result.output) ? result.output[0] : undefined;
      if (typeof image === 'string' && image.startsWith(jpegPrefix) && image.length <= maxBodyBytes) return image;
      throw new TryOnError(502, 'The try-on service returned an invalid preview.');
    }
    if (result.status === 'failed') {
      if (result.error?.name === 'PoseError' || result.error?.name === 'ImageLoadError') {
        throw new TryOnError(422, 'Use a clear, front-facing photo with your full body visible.');
      }
      throw new TryOnError(422, 'The try-on service could not generate a preview for this photo.');
    }
    if (!['starting', 'in_queue', 'processing'].includes(result.status ?? '')) {
      throw new TryOnError(502, 'The try-on service returned an unknown status.');
    }
  }
}

export async function handleTryOn(
  request: TryOnRequest,
  response: ServerResponse,
  options: TryOnOptions,
) {
  const { apiKey, publicDir, root } = options;
  const aborted = new AbortController();
  const signal = AbortSignal.any([aborted.signal, AbortSignal.timeout(requestTimeoutMs)]);
  response.once('close', () => aborted.abort());
  let generationReserved = false;

  try {
    if (!isSameOriginRequest(request, options)) throw new TryOnError(403, 'Try-on requires a same-origin request.');
    if (request.method === 'GET') {
      if (!apiKey && options.runtime === 'production') {
        throw new TryOnError(503, 'Virtual try-on is temporarily unavailable.', 'service_unavailable');
      }
      sendJson(response, 200, { mode: apiKey ? 'live' : 'demo' });
      return;
    }
    if (request.method !== 'POST') {
      response.setHeader('Allow', 'GET, POST');
      throw new TryOnError(405, 'This request method is unavailable.');
    }
    if (!apiKey) {
      const message = options.runtime === 'local' ? 'Live try-on is unavailable in demo mode.' : 'Virtual try-on is temporarily unavailable.';
      throw new TryOnError(503, message, 'service_unavailable');
    }
    if (request.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
      throw new TryOnError(415, 'Send the photo as JSON.');
    }
    const uploadSignal = AbortSignal.any([signal, AbortSignal.timeout(10_000)]);
    const body = await readJsonBody(request, uploadSignal);
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      throw new TryOnError(400, 'Send the product ID, color ID and photo.');
    }
    const { productId, colorId, photo } = body as Record<string, unknown>;
    if (typeof productId !== 'string' || !productId.trim() || typeof colorId !== 'string' || !colorId.trim()) {
      throw new TryOnError(400, 'Send the product ID and color ID.');
    }
    const modelPhoto = readPhoto(photo);
    const product = await findCatalogProduct(publicDir, productId, signal);
    if (!product) throw new TryOnError(404, 'This item could not be found in the try-on catalog.');
    if (!product.colors.some(color => color.id === colorId)) {
      throw new TryOnError(400, 'This color is unavailable for the selected item.');
    }
    const garment = getTryOnGarment(product, colorId);
    if (!garment) throw new TryOnError(422, 'No complete garment photo is available for this color.', 'reference_unavailable');
    if (options.runtime === 'production') {
      reserveGeneration(request);
      generationReserved = true;
    }
    const photoReference = await selectTryOnPhoto(product, colorId, root, signal);
    signal.throwIfAborted();
    if (!photoReference) {
      throw new TryOnError(422, 'No complete garment photo is available for this color.', 'reference_unavailable');
    }
    const image = await runTryOn(apiKey, publicDir, { ...photoReference, prompt: garment.prompt }, modelPhoto, signal);
    sendJson(response, 200, { image, colorMatched: true, reference: photoReference.reference, referenceType: photoReference.type });
  } catch (error) {
    if (response.destroyed) return;
    if (options.runtime === 'local' && request.method === 'POST' && !request.complete) {
      // Discard the unread body briefly so an early rejection can reach the client.
      const drainDeadline = setTimeout(() => {
        if (!request.complete) request.destroy();
      }, 1_000);
      drainDeadline.unref();
      request.once('end', () => clearTimeout(drainDeadline));
      request.resume();
    }
    if (error instanceof TryOnError) {
      if (error.retryAfterSeconds) response.setHeader('Retry-After', String(error.retryAfterSeconds));
      sendJson(response, error.status, { error: error.message, code: error.code });
    } else if (signal.aborted) {
      sendJson(response, 504, { error: 'The try-on preview timed out. Please try again.' });
    } else if (error instanceof TryOnPhotoReviewUnavailable) {
      sendJson(response, 503, { error: 'Garment photo review is temporarily unavailable.', code: 'photo_review_unavailable' });
    } else {
      sendJson(response, 502, { error: 'The try-on preview is unavailable. Please try again.' });
    }
  } finally {
    if (generationReserved) activeGenerations--;
  }
}
