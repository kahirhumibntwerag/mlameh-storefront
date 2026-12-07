import type { IncomingMessage, ServerResponse } from 'node:http';
import { resolve } from 'node:path';
import { handleTryOn } from '../server/tryOn.ts';

function getTrustedOrigins() {
  const origins = new Set<string>();
  for (const value of [process.env.TRY_ON_ORIGIN, process.env.VERCEL_PROJECT_PRODUCTION_URL, process.env.VERCEL_URL]) {
    const host = value?.trim();
    if (!host) continue;
    const url = URL.parse(host.includes('://') ? host : `https://${host}`);
    if (url?.protocol === 'https:' && url.pathname === '/' && !url.search && !url.hash && !url.username && !url.password) {
      origins.add(url.origin);
    }
  }
  return origins;
}

export default function tryOn(request: IncomingMessage, response: ServerResponse) {
  const root = process.cwd();
  return handleTryOn(request, response, {
    apiKey: process.env.FASHN_API_KEY?.trim(),
    root,
    publicDir: resolve(root, 'public'),
    runtime: 'production',
    trustedOrigins: getTrustedOrigins(),
  });
}
